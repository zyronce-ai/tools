import { useState, useRef, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Bot, User, Plus, Trash2, MessageCircle, ImagePlus, X, Copy, Check, Package, IndianRupee, Trophy, ImageIcon, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ChatMessage, Conversation, getConversations, saveConversation, deleteConversation } from "@/lib/content-store";
import { streamFromEdge } from "@/lib/ai-stream";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { SEO } from "@/components/SEO";

function generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function extractText(content: string | any[]): string {
  if (typeof content === "string") return content;
  const text = content.find(p => p.type === "text")?.text || "";
  return text;
}
function generateTitle(msg: string) { return msg.length > 30 ? msg.slice(0, 30) + "…" : msg; }

// In-app paths the bot is allowed to link to. Keep in sync with the tool list in supabase/functions/chat/index.ts.
const INTERNAL_PATHS = new Set([
  "/amazon-listing-generator", "/keywords", "/listing-scorer", "/product-seo", "/competitor", "/fake-review-detector",
  "/ai-model-photoshoot", "/bg-remover", "/image-upscaler", "/image-compressor", "/banner", "/logo-maker", "/images", "/image-to-url",
  "/invoice", "/pricing-calculator", "/barcode-generator", "/label-cropper",
  "/startup-guide", "/text-to-speech", "/history", "/pricing", "/profile", "/chat",
]);

function ChatLink({ href, children }: { href?: string; children?: React.ReactNode }) {
  if (!href) return <span>{children}</span>;
  let url: URL;
  try { url = new URL(href, window.location.origin); } catch { return <span>{children}</span>; }
  if (url.origin === window.location.origin) {
    if (!INTERNAL_PATHS.has(url.pathname)) return <span>{children}</span>;
    return (
      <Link
        to={url.pathname + url.search}
        className="not-prose mx-0.5 inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/5 px-2 py-0.5 text-[13px] font-medium text-primary no-underline transition-colors hover:bg-primary/10"
      >
        {children}
        <ArrowRight className="h-3 w-3" strokeWidth={2} />
      </Link>
    );
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return <span>{children}</span>;
  return <a href={url.href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>;
}

const quickActions = [
  { icon: Package, label: "Write listing" },
  { icon: IndianRupee, label: "GST help" },
  { icon: Trophy, label: "Beat competitor" },
  { icon: ImageIcon, label: "Banner copy" },
];

export default function ChatBot() {
  const [conversations, setConversations] = useState<Conversation[]>(() => getConversations());
  const [activeId, setActiveId] = useState<string | null>(conversations[0]?.id ?? null);
  const [messages, setMessages] = useState<ChatMessage[]>(conversations[0]?.messages ?? []);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const el = scrollRef.current?.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
    if (el) setTimeout(() => el.scrollTop = el.scrollHeight, 50);
  }, [messages]);

  useEffect(() => {
    if (!activeId || messages.length === 0) return;
    const conv: Conversation = {
      id: activeId,
      title: generateTitle(extractText(messages.find(m => m.role === "user")?.content ?? "New Chat")),
      messages,
      createdAt: conversations.find(c => c.id === activeId)?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveConversation(conv);
    setConversations(getConversations());
  }, [messages, activeId]);

  const startNewChat = () => { const id = generateId(); setActiveId(id); setMessages([]); setInput(""); };
  const switchTo = (conv: Conversation) => { setActiveId(conv.id); setMessages(conv.messages); setInput(""); };
  const handleDelete = (id: string) => {
    deleteConversation(id);
    const updated = getConversations();
    setConversations(updated);
    if (activeId === id) updated.length > 0 ? switchTo(updated[0]) : startNewChat();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (!file) continue;
        const reader = new FileReader();
        reader.onload = () => setAttachedImage(reader.result as string);
        reader.readAsDataURL(file);
        break;
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setAttachedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const send = async (quickText?: string) => {
    const text = quickText || input;
    if ((!text.trim() && !attachedImage) || loading) return;
    let currentId = activeId;
    if (!currentId) { currentId = generateId(); setActiveId(currentId); }
    let content: ChatMessage["content"];
    if (attachedImage) {
      const parts: { type: "text" | "image_url"; text?: string; image_url?: { url: string } }[] = [];
      if (text.trim()) parts.push({ type: "text", text });
      parts.push({ type: "image_url", image_url: { url: attachedImage } });
      content = parts;
    } else {
      content = text;
    }
    const userMsg: ChatMessage = { role: "user", content };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages); setInput(""); setAttachedImage(null); setLoading(true);

    let assistantSoFar = "";
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      const current = assistantSoFar;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: current } : m);
        return [...prev, { role: "assistant", content: current }];
      });
    };

    await streamFromEdge({
      functionName: "chat",
      body: { messages: allMessages },
      onDelta: upsertAssistant,
      onDone: () => setLoading(false),
      onError: (err) => { toast({ title: "Error", description: err, variant: "destructive" }); setLoading(false); },
    });
  };

  const copyText = (text: string, index: number) => {
    navigator.clipboard.writeText(typeof text === "string" ? text : "");
    setCopiedId(index);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderMessageContent = (content: string | any[]) => {
    if (typeof content === "string") return content;
    return content.map((part, i) => {
      if (part.type === "image_url") return <img key={i} src={part.image_url?.url} alt="User uploaded image for AI analysis" className="max-w-[300px] rounded-lg my-1 border border-border" />;
      if (part.type === "text") return <span key={i}>{part.text}</span>;
      return null;
    });
  };

  const hasMessages = messages.length > 0;

  return (
    <main>
      <SEO title="AI Chat Assistant for Ecommerce" description="Chat with AI for ecommerce product research, listing advice, and content ideas. Free AI chatbot for Amazon & Flipkart sellers." path="/chat" />
      <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      <AnimatePresence>
        {historyOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-20 md:hidden" onClick={() => setHistoryOpen(false)} />
            <motion.div initial={{ x: -280, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -280, opacity: 0 }} transition={{ duration: 0.2 }} className="fixed md:relative z-30 w-[260px] border-r border-border bg-card flex flex-col overflow-hidden flex-shrink-0 h-full">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h2 className="text-sm font-semibold text-foreground">Chat History</h2>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={startNewChat}><Plus className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-2 space-y-0.5">
                  {conversations.length === 0 && <p className="text-xs text-muted-foreground/60 text-center py-8">No history yet</p>}
                  {conversations.map((conv) => (
                    <div key={conv.id} className={cn(
                      "group flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition-colors text-sm",
                      conv.id === activeId ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )} onClick={() => { switchTo(conv); setHistoryOpen(false); }}>
                      <MessageCircle className="h-3.5 w-3.5 flex-shrink-0 opacity-50" />
                      <span className="truncate flex-1 text-xs">{conv.title}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 flex-shrink-0" onClick={(e) => { e.stopPropagation(); handleDelete(conv.id); }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 bg-background">
        <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1.5 -ml-1.5 rounded-lg hover:bg-muted text-muted-foreground" onClick={() => setHistoryOpen(true)}>
              <MessageCircle className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card">
                <Bot className="h-4 w-4 text-foreground" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="text-[15px] font-medium leading-tight text-foreground">AI Chatbot</h1>
                <p className="text-[11px] text-muted-foreground">Apka AI Business Partner</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] text-muted-foreground sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(152_46%_38%)]" />
              online
            </span>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hidden md:flex" onClick={startNewChat}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 px-4 md:px-6 py-4" ref={scrollRef}>
          {!hasMessages && !loading ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-lg mx-auto">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-card">
                <Bot className="h-5 w-5 text-foreground" strokeWidth={1.5} />
              </div>
              <h2 className="mb-2 font-heading text-lg font-medium text-foreground">Apka AI Business Partner</h2>
              <p className="text-sm text-muted-foreground mb-8 max-w-sm">
                Product listings, GST queries, competitor analysis — sab kuch ek jagah
              </p>
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
                {quickActions.map((action, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => send(action.label)}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground hover:border-primary/40 hover:bg-primary/5 transition-colors text-left"
                  >
                    <action.icon className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" strokeWidth={1.5} />
                    <span className="text-xs leading-tight">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4 pb-4">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {msg.role === "assistant" && (
                      <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-border bg-card">
                        <Bot className="h-3.5 w-3.5 text-foreground" strokeWidth={1.5} />
                      </div>
                    )}
                    <div className={cn(
                      "relative max-w-[75%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed group",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card"
                    )}>
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none prose-p:text-foreground/85 prose-p:leading-relaxed prose-headings:text-foreground prose-strong:text-foreground prose-code:rounded prose-code:bg-secondary prose-code:px-1 prose-code:py-0.5 prose-code:text-foreground prose-pre:border prose-pre:border-border prose-pre:bg-secondary prose-a:text-primary">
                          <ReactMarkdown components={{ a: ({ href, children }) => <ChatLink href={href}>{children}</ChatLink> }}>{msg.content as string}</ReactMarkdown>
                        </div>
                      ) : (
                        <div>{renderMessageContent(msg.content)}</div>
                      )}
                      <div className={cn(
                        "mt-1.5 flex items-center gap-2",
                        msg.role === "user" ? "justify-end" : "justify-between"
                      )}>
                        <span className="font-mono text-[10px] opacity-50">{
                          activeId ? new Date(conversations.find(c => c.id === activeId)?.updatedAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
                        }</span>
                        {msg.role === "assistant" && (
                          <button
                            onClick={() => copyText(msg.content as string, i)}
                            className="text-muted-foreground opacity-0 transition-opacity duration-150 hover:text-foreground group-hover:opacity-100"
                            aria-label="Copy reply"
                          >
                            {copiedId === i ? <Check className="h-3 w-3 text-primary" strokeWidth={2} /> : <Copy className="h-3 w-3" strokeWidth={1.5} />}
                          </button>
                        )}
                      </div>
                    </div>
                    {msg.role === "user" && (
                      <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-border bg-card">
                        <User className="h-3.5 w-3.5 text-foreground" strokeWidth={1.5} />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && messages[messages.length - 1]?.role !== "assistant" && (
                <div className="flex gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card">
                    <Bot className="h-3.5 w-3.5 text-foreground" strokeWidth={1.5} />
                  </div>
                  <div className="rounded-lg border border-l-2 border-border border-l-primary bg-card px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="barcode h-2 w-8 text-muted-foreground/50" aria-hidden />
                      <span className="font-mono text-[10px] text-muted-foreground">Working</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="flex-shrink-0 px-4 md:px-6 py-3 border-t border-border bg-background">
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="max-w-3xl mx-auto">
            {attachedImage && (
              <div className="relative inline-block mb-2">
                <img src={attachedImage} alt="Preview of selected product image" className="h-16 rounded-lg border border-border" />
                <button type="button" className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background" onClick={() => setAttachedImage(null)} aria-label="Remove image"><X className="h-3 w-3" strokeWidth={2} /></button>
              </div>
            )}
            <div className="flex items-center gap-2 rounded-lg border border-input bg-card px-3 py-1.5 transition-colors duration-150 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/25">
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading} className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground" aria-label="Attach image">
                <ImagePlus className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPaste={handlePaste}
                placeholder="Ask about a listing, GST or pricing"
                disabled={loading}
                className="flex-1 border-0 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:ring-0"
              />
              <button
                type="submit"
                disabled={loading || (!input.trim() && !attachedImage)}
                className={cn(
                  "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md transition-colors duration-150",
                  loading || (!input.trim() && !attachedImage)
                    ? "bg-secondary text-muted-foreground"
                    : "bg-primary text-primary-foreground active:scale-[0.985]"
                )}
                aria-label="Send message"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} /> : <Send className="h-4 w-4" strokeWidth={1.5} />}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] text-muted-foreground/60">Press Ctrl+K for quick tools</p>
          </form>
        </div>
      </div>
    </div>
    </main>
  );
}
