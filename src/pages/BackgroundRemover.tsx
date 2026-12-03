import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Download, Eye, ImagePlus, Loader2, Trash2, Upload, X, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { SEO } from "@/components/SEO";
import type { OutMsg } from "@/workers/bg-remover.worker";

// Everything runs in the browser (in a Web Worker). No image is sent to a server.

type BgType = "transparent" | "color" | "gradient" | "blur" | "image";
type SizeMode = "original" | "square" | "portrait";
type Status = "queued" | "processing" | "done" | "error";

type Item = {
  id: string;
  name: string;
  file: File;
  originalUrl: string;
  original?: HTMLImageElement;
  cutout?: HTMLImageElement;
  bbox?: { x: number; y: number; w: number; h: number };
  status: Status;
  error?: string;
  ms?: number;
};

type Settings = {
  bg: BgType;
  color: string;
  gradient: [string, string];
  bgImage?: HTMLImageElement;
  size: SizeMode;
  padding: number; // percent of canvas on each side
  shadow: boolean;
};

const MAX_FILES = 20;
const MAX_FILE_MB = 15;

const COLOR_PRESETS = ["#ffffff", "#f3f4f6", "#000000", "#fde68a", "#fecaca", "#bfdbfe", "#bbf7d0", "#e9d5ff"];
const GRADIENT_PRESETS: [string, string][] = [
  ["#e5e7eb", "#ffffff"],
  ["#fde68a", "#fca5a5"],
  ["#bfdbfe", "#e9d5ff"],
  ["#bbf7d0", "#a5f3fc"],
  ["#1f2937", "#4b5563"],
];
const SIZE_OPTIONS: { value: SizeMode; label: string; hint: string; w?: number; h?: number }[] = [
  { value: "original", label: "Original", hint: "Same size as upload" },
  { value: "square", label: "1:1 Marketplace", hint: "2000×2000, Amazon/Flipkart/Meesho", w: 2000, h: 2000 },
  { value: "portrait", label: "4:5 Portrait", hint: "1600×2000, Myntra/Instagram", w: 1600, h: 2000 },
];
const BG_OPTIONS: { value: BgType; label: string }[] = [
  { value: "transparent", label: "Transparent" },
  { value: "color", label: "Color" },
  { value: "gradient", label: "Gradient" },
  { value: "blur", label: "Blur original" },
  { value: "image", label: "Your image" },
];

const CHECKER =
  "bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZjBmMGYwIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmMGYwZjAiLz48L3N2Zz4=')]";

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
}

/** Bounding box of non-transparent pixels, measured on a small copy for speed. */
function alphaBBox(img: HTMLImageElement) {
  const scale = Math.min(1, 512 / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { x: 0, y: 0, w: img.width, h: img.height };
  const inv = 1 / scale;
  const x = Math.max(0, Math.floor(minX * inv)), y = Math.max(0, Math.floor(minY * inv));
  return { x, y, w: Math.min(img.width - x, Math.ceil((maxX - minX + 1) * inv)), h: Math.min(img.height - y, Math.ceil((maxY - minY + 1) * inv)) };
}

/** Draw `img` so it covers the whole w×h area (like CSS object-fit: cover). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s, dh = img.height * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/** Cheap blur that works in every browser: shrink then stretch back. */
function drawBlurredCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const small = document.createElement("canvas");
  small.width = Math.max(8, Math.round(w / 24)); small.height = Math.max(8, Math.round(h / 24));
  const sctx = small.getContext("2d")!;
  drawCover(sctx, img, small.width, small.height);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, w, h);
}

/** Compose the final image. `maxDim` limits size for fast previews. */
function compose(item: Item, s: Settings, opts: { maxDim?: number; jpeg?: boolean } = {}): HTMLCanvasElement | null {
  const { cutout, original, bbox } = item;
  if (!cutout || !original || !bbox) return null;
  const sizeOpt = SIZE_OPTIONS.find((o) => o.value === s.size)!;
  let W = sizeOpt.w ?? cutout.width;
  let H = sizeOpt.h ?? cutout.height;
  const scale = opts.maxDim ? Math.min(1, opts.maxDim / Math.max(W, H)) : 1;
  W = Math.round(W * scale); H = Math.round(H * scale);

  const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";

  // Background
  if (s.bg === "color") { ctx.fillStyle = s.color; ctx.fillRect(0, 0, W, H); }
  else if (s.bg === "gradient") {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, s.gradient[0]); g.addColorStop(1, s.gradient[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else if (s.bg === "blur") drawBlurredCover(ctx, original, W, H);
  else if (s.bg === "image" && s.bgImage) drawCover(ctx, s.bgImage, W, H);
  else if (opts.jpeg) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H); }

  // Product placement
  let sx = 0, sy = 0, sw = cutout.width, sh = cutout.height, dx = 0, dy = 0, dw = W, dh = H;
  if (s.size !== "original") {
    sx = bbox.x; sy = bbox.y; sw = bbox.w; sh = bbox.h;
    const pad = s.padding / 100;
    const boxW = W * (1 - 2 * pad), boxH = H * (1 - 2 * pad);
    const fit = Math.min(boxW / sw, boxH / sh);
    dw = sw * fit; dh = sh * fit; dx = (W - dw) / 2; dy = (H - dh) / 2;
  }

  if (s.shadow) {
    const size = Math.max(W, H);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = size * 0.03;
    ctx.shadowOffsetY = size * 0.012;
    ctx.drawImage(cutout, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.restore();
  }
  ctx.drawImage(cutout, sx, sy, sw, sh, dx, dy, dw, dh);
  return canvas;
}

function canvasToBlob(c: HTMLCanvasElement, type: string, q?: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Export failed"))), type, q));
}

export default function BackgroundRemover() {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const itemsRef = useRef<Item[]>([]);

  const [items, setItems] = useState<Item[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modelState, setModelState] = useState<"loading" | "ready" | "error">("loading");
  const [modelProgress, setModelProgress] = useState(0);
  const [engine, setEngine] = useState<"GPU" | "CPU" | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [preview, setPreview] = useState<string>("");
  const [settings, setSettings] = useState<Settings>({
    bg: "transparent", color: "#ffffff", gradient: GRADIENT_PRESETS[0], size: "original", padding: 8, shadow: false,
  });

  itemsRef.current = items;
  const selected = items.find((i) => i.id === selectedId) ?? null;
  const update = (id: string, patch: Partial<Item>) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));

  // Load the model in a Web Worker as soon as the page opens, so the page never freezes.
  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef(new Map<string, { resolve: (b: Blob) => void; reject: (e: Error) => void }>());
  useEffect(() => {
    const w = new Worker(new URL("../workers/bg-remover.worker.ts", import.meta.url), { type: "module" });
    workerRef.current = w;
    w.onmessage = (e: MessageEvent<OutMsg>) => {
      const m = e.data;
      if (m.type === "progress") setModelProgress(m.pct);
      else if (m.type === "ready") { setEngine(m.engine); setModelState("ready"); }
      else if (m.type === "init-error") { console.error("bg model load failed", m.message); setModelState("error"); }
      else if (m.type === "result" || m.type === "error") {
        const p = pendingRef.current.get(m.id); if (!p) return;
        pendingRef.current.delete(m.id);
        if (m.type === "result") p.resolve(m.blob); else p.reject(new Error(m.message));
      }
    };
    w.onerror = (e) => { console.error("bg worker crashed", e.message); setModelState("error"); };
    w.postMessage({ type: "init" });
    const pending = pendingRef.current;
    return () => { w.terminate(); pending.forEach((p) => p.reject(new Error("Cancelled"))); pending.clear(); };
  }, []);

  // Free object URLs on unmount.
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.originalUrl)), []);

  const processOne = useCallback(async (item: Item) => {
    update(item.id, { status: "processing", error: undefined });
    const t = performance.now();
    try {
      const original = await loadImage(item.originalUrl);
      const blob = await new Promise<Blob>((resolve, reject) => {
        const w = workerRef.current; if (!w) return reject(new Error("Worker not ready"));
        pendingRef.current.set(item.id, { resolve, reject });
        w.postMessage({ type: "run", id: item.id, file: item.file });
      });
      const cutout = await loadImage(URL.createObjectURL(blob));
      update(item.id, { status: "done", original, cutout, bbox: alphaBBox(cutout), ms: Math.round(performance.now() - t) });
    } catch (e) {
      console.error("bg remove failed", e);
      update(item.id, { status: "error", error: e instanceof Error ? e.message : "Failed" });
    }
  }, []);

  // Process the queue one image at a time once the model is ready.
  useEffect(() => {
    if (modelState !== "ready" || busyRef.current) return;
    const next = items.find((i) => i.status === "queued");
    if (!next) return;
    busyRef.current = true;
    processOne(next).finally(() => { busyRef.current = false; setItems((p) => [...p]); });
  }, [items, modelState, processOne]);

  // Live preview of the selected image. Re-composes instantly; the model does not run again.
  useEffect(() => {
    if (!selected || selected.status !== "done") { setPreview(""); return; }
    const c = compose(selected, settings, { maxDim: 1200 });
    setPreview(c ? c.toDataURL("image/png") : "");
  }, [selected, settings]);

  const addFiles = (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) { toast({ title: "Please choose JPG, PNG or WebP images", variant: "destructive" }); return; }
    const room = MAX_FILES - items.length;
    if (room <= 0) { toast({ title: `Max ${MAX_FILES} images at a time`, variant: "destructive" }); return; }
    const tooBig = list.filter((f) => f.size > MAX_FILE_MB * 1024 * 1024);
    if (tooBig.length) toast({ title: `${tooBig.length} image(s) skipped`, description: `Each image must be under ${MAX_FILE_MB}MB.`, variant: "destructive" });
    const accepted = list.filter((f) => f.size <= MAX_FILE_MB * 1024 * 1024).slice(0, room);
    const newItems: Item[] = accepted.map((file) => ({ id: uid(), name: file.name, file, originalUrl: URL.createObjectURL(file), status: "queued" }));
    if (!newItems.length) return;
    setItems((p) => [...p, ...newItems]);
    if (!selectedId) setSelectedId(newItems[0].id);
  };

  // Paste images from clipboard anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.items ?? []).filter((i) => i.type.startsWith("image/")).map((i) => i.getAsFile()).filter(Boolean) as File[];
      if (files.length) { e.preventDefault(); addFiles(files); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  const removeItem = (id: string) => {
    const it = items.find((i) => i.id === id); if (it) URL.revokeObjectURL(it.originalUrl);
    const rest = items.filter((i) => i.id !== id);
    setItems(rest);
    if (selectedId === id) setSelectedId(rest[0]?.id ?? null);
  };

  const exportItem = async (item: Item, format: "png" | "jpg") => {
    const c = compose(item, settings, { jpeg: format === "jpg" });
    if (!c) return;
    const blob = await canvasToBlob(c, format === "png" ? "image/png" : "image/jpeg", 0.92);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${item.name.replace(/\.[^.]+$/, "")}-nobg.${format}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  const downloadAll = async (format: "png" | "jpg") => {
    for (const it of items.filter((i) => i.status === "done")) {
      await exportItem(it, format);
      await new Promise((r) => setTimeout(r, 300)); // browsers block rapid multiple downloads
    }
  };

  const onBgImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f || !f.type.startsWith("image/")) return;
    try { set("bgImage", await loadImage(URL.createObjectURL(f))); set("bg", "image"); }
    catch { toast({ title: "Could not load background image", variant: "destructive" }); }
  };

  const doneCount = items.filter((i) => i.status === "done").length;
  const pending = items.filter((i) => i.status === "queued" || i.status === "processing").length;

  return (
    <main>
      <SEO title="Free Background Remover for Product Photos" description="Remove product photo backgrounds in your browser. White, color, gradient, blur or custom backgrounds, marketplace sizes, shadow and batch download." path="/bg-remover" />
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground">Background Remover</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
              Runs in your browser. Photos are not uploaded anywhere. Drop, paste or pick up to {MAX_FILES} images.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] text-muted-foreground">
            {modelState === "loading" && (<><Loader2 className="h-3 w-3 animate-spin" /> Loading AI model {modelProgress > 0 ? `${modelProgress}%` : ""}</>)}
            {modelState === "ready" && (<><Zap className="h-3 w-3 text-primary" /> Ready · {engine}</>)}
            {modelState === "error" && <span className="text-destructive">Model failed to load. Refresh the page.</span>}
          </div>
        </div>

        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={onBgImage} />

        {items.length === 0 ? (
          <button
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
            className={cn("flex h-72 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground transition-colors",
              dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/60")}
          >
            <Upload className="h-10 w-10" strokeWidth={1.5} />
            <span className="text-sm font-medium text-foreground">Upload images or drop them here</span>
            <span className="text-xs">JPG, PNG, WebP · up to {MAX_FILE_MB}MB each · Ctrl+V to paste</span>
          </button>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            {/* Preview */}
            <div className="space-y-3">
              <Card
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
                className={cn("overflow-hidden", dragOver && "ring-2 ring-primary")}
              >
                <CardContent className="p-3">
                  <div className={cn("relative flex min-h-[360px] items-center justify-center rounded-lg", CHECKER)}>
                    {selected && (selected.status === "queued" || selected.status === "processing") && (
                      <>
                        <img src={selected.originalUrl} alt="Original" className="max-h-[520px] w-auto rounded-md object-contain opacity-50" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-medium text-foreground">
                          <Loader2 className="h-7 w-7 animate-spin text-primary" />
                          {modelState === "loading" ? `Loading AI model ${modelProgress}%` : selected.status === "queued" ? "Waiting…" : "Removing background…"}
                        </div>
                      </>
                    )}
                    {selected?.status === "error" && (
                      <div className="space-y-3 text-center">
                        <p className="text-sm text-destructive">Could not process this image.</p>
                        <Button size="sm" variant="outline" onClick={() => update(selected.id, { status: "queued" })}>Try again</Button>
                      </div>
                    )}
                    {selected?.status === "done" && preview && (
                      <img src={showOriginal ? selected.originalUrl : preview} alt="Result" className="max-h-[520px] w-auto rounded-md object-contain" />
                    )}
                  </div>
                  {selected?.status === "done" && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <Button
                        variant="outline" size="sm" className="select-none"
                        onPointerDown={() => setShowOriginal(true)} onPointerUp={() => setShowOriginal(false)} onPointerLeave={() => setShowOriginal(false)}
                      >
                        <Eye className="mr-1.5 h-4 w-4" /> Hold to compare
                      </Button>
                      <span className="font-mono text-[11px] text-muted-foreground">{selected.ms ? `${(selected.ms / 1000).toFixed(1)}s` : ""}</span>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => exportItem(selected, "png")}><Download className="mr-1.5 h-4 w-4" /> PNG</Button>
                        <Button size="sm" variant="outline" onClick={() => exportItem(selected, "jpg")}><Download className="mr-1.5 h-4 w-4" /> JPG</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Thumbnails */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {items.map((it) => (
                  <div key={it.id} className="group relative flex-shrink-0">
                    <button
                      onClick={() => setSelectedId(it.id)}
                      className={cn("relative h-20 w-20 overflow-hidden rounded-md border-2", CHECKER, it.id === selectedId ? "border-primary" : "border-border")}
                    >
                      <img src={it.cutout?.src ?? it.originalUrl} alt={it.name} className={cn("h-full w-full object-contain", it.status !== "done" && "opacity-50")} />
                      {(it.status === "queued" || it.status === "processing") && <Loader2 className="absolute inset-0 m-auto h-5 w-5 animate-spin text-primary" />}
                      {it.status === "error" && <span className="absolute inset-x-0 bottom-0 bg-destructive py-0.5 text-[10px] text-white">Failed</span>}
                    </button>
                    <button onClick={() => removeItem(it.id)} aria-label="Remove image"
                      className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-foreground text-background group-hover:flex">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {items.length < MAX_FILES && (
                  <button onClick={() => fileRef.current?.click()} className="flex h-20 w-20 flex-shrink-0 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-border text-muted-foreground hover:border-primary/60">
                    <ImagePlus className="h-5 w-5" /><span className="text-[10px]">Add</span>
                  </button>
                )}
              </div>
            </div>

            {/* Controls */}
            <Card>
              <CardContent className="space-y-5 p-4">
                <div className="space-y-2">
                  <Label>Background</Label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {BG_OPTIONS.map((o) => (
                      <button key={o.value}
                        onClick={() => (o.value === "image" && !settings.bgImage ? bgFileRef.current?.click() : set("bg", o.value))}
                        className={cn("rounded-md border px-2 py-1.5 text-xs transition-colors", settings.bg === o.value ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground")}
                      >{o.label}</button>
                    ))}
                  </div>
                  {settings.bg === "color" && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {COLOR_PRESETS.map((c) => (
                        <button key={c} onClick={() => set("color", c)} aria-label={c} style={{ background: c }}
                          className={cn("h-7 w-7 rounded-full border", settings.color === c ? "ring-2 ring-primary ring-offset-1" : "border-border")} />
                      ))}
                      <input type="color" value={settings.color} onChange={(e) => set("color", e.target.value)} className="h-7 w-9 cursor-pointer rounded border border-border bg-transparent" aria-label="Custom color" />
                    </div>
                  )}
                  {settings.bg === "gradient" && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {GRADIENT_PRESETS.map((g) => (
                        <button key={g.join()} onClick={() => set("gradient", g)} style={{ background: `linear-gradient(${g[0]}, ${g[1]})` }}
                          className={cn("h-7 w-7 rounded-full border", settings.gradient === g ? "ring-2 ring-primary ring-offset-1" : "border-border")} aria-label="Gradient" />
                      ))}
                    </div>
                  )}
                  {settings.bg === "image" && (
                    <Button variant="outline" size="sm" className="w-full" onClick={() => bgFileRef.current?.click()}>
                      <ImagePlus className="mr-1.5 h-4 w-4" /> Change background image
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Size</Label>
                  <div className="space-y-1.5">
                    {SIZE_OPTIONS.map((o) => (
                      <button key={o.value} onClick={() => set("size", o.value)}
                        className={cn("flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors", settings.size === o.value ? "border-primary bg-primary/10" : "border-border hover:bg-accent")}
                      >
                        <span className="font-medium text-foreground">{o.label}</span>
                        <span className="text-muted-foreground">{o.hint}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {settings.size !== "original" && (
                  <div className="space-y-2">
                    <div className="flex justify-between"><Label>Padding</Label><span className="font-mono text-xs text-muted-foreground">{settings.padding}%</span></div>
                    <Slider min={0} max={25} step={1} value={[settings.padding]} onValueChange={([v]) => set("padding", v)} />
                    <p className="text-[11px] text-muted-foreground">Product is auto-centred. Amazon recommends the product fill about 85% of the image (≈8% padding).</p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Label htmlFor="shadow">Soft shadow</Label>
                  <Switch id="shadow" checked={settings.shadow} onCheckedChange={(v) => set("shadow", v)} />
                </div>

                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground">
                    {doneCount}/{items.length} done{pending ? ` · ${pending} in progress` : ""}. Settings apply to all images.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" disabled={!doneCount} onClick={() => downloadAll("png")}><Download className="mr-1.5 h-4 w-4" /> All PNG</Button>
                    <Button size="sm" variant="outline" disabled={!doneCount} onClick={() => downloadAll("jpg")}><Download className="mr-1.5 h-4 w-4" /> All JPG</Button>
                  </div>
                  <Button size="sm" variant="ghost" className="w-full text-muted-foreground"
                    onClick={() => { items.forEach((i) => URL.revokeObjectURL(i.originalUrl)); setItems([]); setSelectedId(null); }}>
                    <Trash2 className="mr-1.5 h-4 w-4" /> Clear all
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
