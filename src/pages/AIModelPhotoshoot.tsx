import { edgeJson } from "@/lib/edge";
import { useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Camera, Download, Loader2, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ToolLoadingOverlay from "@/components/ToolLoadingOverlay";
import { SEO } from "@/components/SEO";

type Option = { value: string; label: string };

const productTypes: Option[] = [
  { value: "apparel", label: "Clothing (top, dress, jeans)" },
  { value: "ethnic", label: "Ethnic wear (saree, kurti, lehenga)" },
  { value: "footwear", label: "Footwear" },
  { value: "jewellery", label: "Jewellery" },
  { value: "bag", label: "Bag / Purse" },
  { value: "accessory", label: "Watch, sunglasses, scarf, belt" },
  { value: "product", label: "Handheld product" },
];
const genders: Option[] = [
  { value: "female", label: "Woman" },
  { value: "male", label: "Man" },
];
const ages: Option[] = [
  { value: "young", label: "Early 20s" },
  { value: "adult", label: "Late 20s to 30s" },
  { value: "mature", label: "40s" },
];
const builds: Option[] = [
  { value: "slim", label: "Slim" },
  { value: "average", label: "Average" },
  { value: "plus", label: "Plus size" },
];
const poses: Option[] = [
  { value: "standing", label: "Standing (catalogue)" },
  { value: "walking", label: "Walking" },
  { value: "candid", label: "Candid lifestyle" },
  { value: "closeup", label: "Close-up on product" },
];
const settings: Option[] = [
  { value: "studio", label: "Grey studio" },
  { value: "white", label: "White background" },
  { value: "street", label: "City street" },
  { value: "home", label: "Home interior" },
  { value: "outdoor", label: "Garden / outdoor" },
  { value: "festive", label: "Festive setting" },
];

function OptionSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Option[] }) {
  return (
    <div>
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}</SelectContent>
      </Select>
    </div>
  );
}

const compressImage = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Image processing failed"));
        // JPEG has no alpha, so paint white first to keep transparent PNG cutouts clean.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Image read failed"));
    reader.readAsDataURL(file);
  });

// Final catalogue photo is delivered at this exact size (3:4 portrait).
const OUTPUT_WIDTH = 1271;
const OUTPUT_HEIGHT = 1695;

type ViewKey = "front" | "side" | "back" | "neck";

const VIEW_LABELS: Record<ViewKey, string> = {
  front: "Front",
  side: "Side",
  back: "Back",
  neck: "Neck close-up",
};

// Normalise the AI result to the exact export size using cover-fit (scale to fill, centre-crop any
// overflow) so every photo is exactly OUTPUT_WIDTH x OUTPUT_HEIGHT with no borders or distortion.
const resizeToExact = (src: string, width: number, height: number): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Image processing failed"));
      const scale = Math.max(width / img.width, height / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Result image load failed"));
    img.src = src;
  });

// Re-encode a generated photo into a lighter JPEG to use as the reference input for other angles.
const toJpegReference = (src: string, maxDim = 1200, quality = 0.85): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Image processing failed"));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Reference image load failed"));
    img.src = src;
  });

export default function AIModelPhotoshoot() {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [productImage, setProductImage] = useState("");
  const [results, setResults] = useState<{ url: string; view: ViewKey }[]>([]);
  const [frontImage, setFrontImage] = useState("");
  const [backPlain, setBackPlain] = useState(false);
  const [generatingView, setGeneratingView] = useState<ViewKey | null>(null);
  const [loading, setLoading] = useState(false);
  const [productType, setProductType] = useState("apparel");
  const [gender, setGender] = useState("female");
  const [age, setAge] = useState("adult");
  const [build, setBuild] = useState("average");
  const [pose, setPose] = useState("standing");
  const [setting, setSetting] = useState("studio");

  const resetAll = () => { setProductImage(""); setResults([]); setFrontImage(""); setBackPlain(false); };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast({ title: "Please choose an image file", variant: "destructive" }); return; }
    if (file.size > 10 * 1024 * 1024) { toast({ title: "Image must be under 10MB", variant: "destructive" }); return; }
    try {
      const compressed = await compressImage(file);
      if (compressed.length > 3_500_000) { toast({ title: "Image is too heavy, try a smaller one", variant: "destructive" }); return; }
      setProductImage(compressed);
      setResults([]);
      setFrontImage("");
    } catch {
      toast({ title: "Image processing failed", variant: "destructive" });
    }
  };

  const toastError = (err: any) => {
    const msg = String(err?.message || "Unknown error");
    const network = msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("network");
    toast({ title: "Error", description: network ? "Network issue or image too large, try a smaller image." : msg, variant: "destructive" });
  };

  const generate = async () => {
    if (!productImage) { toast({ title: "Upload a product photo first", variant: "destructive" }); return; }
    setLoading(true);
    setGeneratingView("front");
    try {
      const data = await edgeJson("ai-model-photoshoot", { imageBase64: productImage, productType, gender, age, build, pose, setting, view: "front" });
      if (data?.error) throw new Error(data.error);
      const imageUrl = data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (!imageUrl) throw new Error("No image came back, please try again");
      const sized = await resizeToExact(imageUrl, OUTPUT_WIDTH, OUTPUT_HEIGHT);
      setFrontImage(sized);
      setResults((prev) => [{ url: sized, view: "front" }, ...prev]);
      toast({ title: "Front photo ready!" });
    } catch (err: any) {
      toastError(err);
    } finally {
      setLoading(false);
      setGeneratingView(null);
    }
  };

  const generateView = async (view: ViewKey) => {
    if (!frontImage) { toast({ title: "Generate the front photo first", variant: "destructive" }); return; }
    setLoading(true);
    setGeneratingView(view);
    try {
      const reference = await toJpegReference(frontImage);
      const data = await edgeJson("ai-model-photoshoot", { imageBase64: reference, productType, gender, age, build, pose, setting, view, backPlain });
      if (data?.error) throw new Error(data.error);
      const imageUrl = data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (!imageUrl) throw new Error("No image came back, please try again");
      const sized = await resizeToExact(imageUrl, OUTPUT_WIDTH, OUTPUT_HEIGHT);
      setResults((prev) => [{ url: sized, view }, ...prev]);
      toast({ title: `${VIEW_LABELS[view]} photo ready!` });
    } catch (err: any) {
      toastError(err);
    } finally {
      setLoading(false);
      setGeneratingView(null);
    }
  };

  const download = (url: string, view: ViewKey, index: number) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-model-${view}-${results.length - index}.png`;
    link.click();
  };

  const overlayMessage = generatingView && generatingView !== "front"
    ? `Generating the ${VIEW_LABELS[generatingView].toLowerCase()} view. This can take up to a minute...`
    : "AI is setting up your model photoshoot. This can take up to a minute...";

  return (
    <main>
      <SEO title="AI Model Photoshoot" description="Put your product on an AI model. Generate catalogue photos for clothing, jewellery, footwear and more." path="/ai-model-photoshoot" />
      <div className="space-y-6 max-w-5xl mx-auto">
        <AnimatePresence>
          {loading && <ToolLoadingOverlay message={overlayMessage} />}
        </AnimatePresence>
        <div>
          <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground">AI Model Photoshoot</h1>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">Upload a product photo and see it on an AI model. Generate the front photo, then add side, back and neck close-up angles.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-lg">Product and Model</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              {productImage ? (
                <div className="relative">
                  <img src={productImage} alt="Product to place on model" className="w-full rounded-lg border max-h-64 object-contain bg-muted" />
                  <Button variant="outline" size="sm" className="absolute top-2 right-2" onClick={resetAll}>Change</Button>
                </div>
              ) : (
                <button onClick={() => fileRef.current?.click()} className="w-full h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 hover:border-primary transition-colors text-muted-foreground">
                  <Upload className="h-10 w-10" /><span>Upload product photo</span>
                  <span className="text-xs">Flat lay, mannequin or plain background works best. JPG, PNG, WebP up to 10MB</span>
                </button>
              )}

              <OptionSelect label="Product type" value={productType} onChange={setProductType} options={productTypes} />
              <div className="grid grid-cols-2 gap-3">
                <OptionSelect label="Model" value={gender} onChange={setGender} options={genders} />
                <OptionSelect label="Age" value={age} onChange={setAge} options={ages} />
                <OptionSelect label="Build" value={build} onChange={setBuild} options={builds} />
                <OptionSelect label="Pose" value={pose} onChange={setPose} options={poses} />
              </div>
              <OptionSelect label="Setting" value={setting} onChange={setSetting} options={settings} />

              <Button onClick={generate} disabled={loading || !productImage} className="w-full" size="lg">
                {loading && generatingView === "front" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Camera className="h-4 w-4 mr-2" />}
                {loading && generatingView === "front" ? "Generating..." : frontImage ? "Generate front again" : "Generate front photo"}
              </Button>
              <p className="text-xs text-muted-foreground">AI output can differ slightly from the real product. Check colour, print and fit before you use it in a listing. Every photo is saved at {OUTPUT_WIDTH} × {OUTPUT_HEIGHT} px.</p>

              {frontImage && (
                <div className="space-y-3 rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">More angles</p>
                    <p className="text-xs text-muted-foreground">Uses your generated front photo so the model and outfit stay the same.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Checkbox id="back-plain" checked={backPlain} onCheckedChange={(v) => setBackPlain(v === true)} className="mt-0.5" />
                    <Label htmlFor="back-plain" className="text-xs font-normal leading-snug text-muted-foreground">
                      Back is plain (no design). Leave unchecked to carry the front design onto the back, keeping the special neck embroidery at the front only.
                    </Label>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant="outline" size="sm" disabled={loading} onClick={() => generateView("side")}>
                      {loading && generatingView === "side" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Side"}
                    </Button>
                    <Button variant="outline" size="sm" disabled={loading} onClick={() => generateView("back")}>
                      {loading && generatingView === "back" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Back"}
                    </Button>
                    <Button variant="outline" size="sm" disabled={loading} onClick={() => generateView("neck")}>
                      {loading && generatingView === "neck" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Neck"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
            {results.length === 0 && !loading && (
              <Card className="flex items-center justify-center h-64">
                <div className="text-center text-muted-foreground space-y-2"><Camera className="h-12 w-12 mx-auto opacity-30" /><p>Your model photos will appear here</p></div>
              </Card>
            )}
            {results.map((r, i) => (
              <Card key={r.url.slice(-40) + i}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">{VIEW_LABELS[r.view]}{i === 0 ? " (latest)" : ""}</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => download(r.url, r.view, i)}><Download className="h-4 w-4 mr-1" /> Download</Button>
                </CardHeader>
                <CardContent><img src={r.url} alt={`AI model ${VIEW_LABELS[r.view]} view`} className="w-full rounded-lg border" /></CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
