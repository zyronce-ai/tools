import { useState, useRef } from "react";

import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Play, Pause, Download, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const voices = [
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", gender: "Female", accent: "American", style: "Soft & Warm" },
  { id: "CwhRBWXzGAHq8TQ4Fs17", name: "Roger", gender: "Male", accent: "American", style: "Deep & Confident" },
  { id: "FGY2WhTYpPnrIDTdsKH5", name: "Laura", gender: "Female", accent: "American", style: "Upbeat & Friendly" },
  { id: "IKne3meq5aSn9XLyUdCD", name: "Charlie", gender: "Male", accent: "Australian", style: "Casual & Natural" },
  { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", gender: "Male", accent: "British", style: "Warm & Narrative" },
  { id: "N2lVS1w4EtoT3dr4eOWO", name: "Callum", gender: "Male", accent: "Transatlantic", style: "Intense & Hoarse" },
  { id: "SAz9YHcvj6GT2YYXdXww", name: "River", gender: "Non-binary", accent: "American", style: "Confident" },
  { id: "TX3LPaxmHKxFdv7VOQHJ", name: "Liam", gender: "Male", accent: "American", style: "Articulate & Confident" },
  { id: "Xb7hH8MSUJpSbSDYk0k2", name: "Alice", gender: "Female", accent: "British", style: "Confident & Posh" },
  { id: "XrExE9yKIg1WjnnlVkGX", name: "Matilda", gender: "Female", accent: "American", style: "Warm & Friendly" },
  { id: "bIHbv24MWmeRgasZH58o", name: "Will", gender: "Male", accent: "American", style: "Friendly & Warm" },
  { id: "cgSgspJ2msm6clMCkdW9", name: "Jessica", gender: "Female", accent: "American", style: "Expressive & Cheerful" },
  { id: "cjVigY5qzO86Huf0OWal", name: "Eric", gender: "Male", accent: "American", style: "Friendly & Calm" },
  { id: "iP95p4xoKVk53GoZ742B", name: "Chris", gender: "Male", accent: "American", style: "Casual & Conversational" },
  { id: "nPczCjzI2devNBz1zQrb", name: "Brian", gender: "Male", accent: "American", style: "Deep & Smooth" },
  { id: "onwK4e9ZLuTAKqWW03F9", name: "Daniel", gender: "Male", accent: "British", style: "Deep & Authoritative" },
  { id: "pFZP5JQG7iQjIQuC4Bku", name: "Lily", gender: "Female", accent: "British", style: "Warm & Soothing" },
  { id: "pqHfZKP75CvOlQylNhV4", name: "Bill", gender: "Male", accent: "American", style: "Trustworthy & Grounded" },
];

const TextToSpeech = () => {
  const [text, setText] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(voices[0].id);
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const generateSpeech = async () => {
    if (!text.trim()) {
      toast({ title: "Enter some text first", variant: "destructive" });
      return;
    }
    setLoading(true);
    setAudioUrl(null);
    setIsPlaying(false);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text: text.trim(), voiceId: selectedVoice }),
        }
      );

      if (!response.ok) {
        throw new Error("TTS request failed");
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      toast({ title: "Speech generated successfully!" });
    } catch (err) {
      console.error(err);
      toast({ title: "Speech generation failed, try again", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const downloadAudio = () => {
    if (!audioUrl) return;
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = "speech.mp3";
    a.click();
  };

  const selectedVoiceData = voices.find((v) => v.id === selectedVoice);
  const charPercent = Math.min((text.length / 5000) * 100, 100);

  return (
    <main className="max-w-5xl mx-auto space-y-8">
      <SEO title="Text to Speech" description="Convert text to natural-sounding speech" path="/text-to-speech" />
      {/* Header */}
      <div className="flex flex-col gap-1 border-b border-border pb-5">
        <p className="font-mono text-[11px] text-muted-foreground">18 voices · 5 accents</p>
        <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground">AI Text to Speech</h1>
        <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          Paste listing copy or ad text and download a voiceover track
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Text Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card className="h-full">
            <CardContent className="p-6 space-y-4 h-full flex flex-col">
              <label className="text-[13px] font-medium text-foreground">Enter text</label>
              <Textarea
                placeholder={"Type or paste your text here... product description, ad copy, anything!"}
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={8}
                maxLength={5000}
                className="resize-none flex-1 text-base"
              />
              {/* Character count bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{text.length} characters</span>
                  <span>5000 max</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    animate={{ width: `${charPercent}%` }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              </div>

              <Button onClick={generateSpeech} disabled={loading || !text.trim()} className="w-full" size="lg">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" strokeWidth={1.75} />
                    Generating
                  </>
                ) : (
                  <>
                    <Volume2 className="mr-2 h-4 w-4" strokeWidth={1.5} />
                    Generate speech
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right: Voice Picker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full">
            <CardContent className="p-5 space-y-3">
              <label className="text-[13px] font-medium text-foreground">Choose voice</label>
              <div className="grid max-h-[420px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 custom-scrollbar">
                {voices.map((voice) => (
                  <button
                    key={voice.id}
                    onClick={() => setSelectedVoice(voice.id)}
                    className={`flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors duration-150 ${
                      selectedVoice === voice.id
                        ? "border-primary bg-secondary"
                        : "border-border hover:border-foreground/20 hover:bg-secondary/60"
                    }`}
                  >
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md border border-border bg-card font-mono text-[11px] text-foreground">
                      {voice.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium text-foreground">{voice.name}</div>
                      <div className="truncate font-mono text-[10px] text-muted-foreground">{voice.accent} · {voice.style}</div>
                    </div>
                    {selectedVoice === voice.id && (
                      <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Audio Player */}
      <AnimatePresence>
        {audioUrl && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-medium text-foreground">Generated audio</h2>
                  <span className="font-mono text-[10px] text-muted-foreground">{selectedVoiceData?.accent}</span>
                </div>

                <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />

                <div className="flex items-center gap-4 rounded-lg border border-border bg-secondary/40 p-4">
                  <Button onClick={togglePlay} size="icon" className="h-11 w-11 flex-shrink-0 rounded-full">
                    {isPlaying ? <Pause className="h-4 w-4" strokeWidth={1.75} /> : <Play className="ml-0.5 h-4 w-4" strokeWidth={1.75} />}
                  </Button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-foreground">{selectedVoiceData?.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{text.slice(0, 100)}{text.length > 100 ? "…" : ""}</p>
                  </div>
                  <Button onClick={downloadAudio} variant="outline" size="icon" className="h-9 w-9 flex-shrink-0 rounded-md" aria-label="Download audio">
                    <Download className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Try a different voice for formal, casual or narrative reads
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default TextToSpeech;
