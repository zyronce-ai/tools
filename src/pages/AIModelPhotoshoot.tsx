import { useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Camera, Download, Loader2, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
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

export default function AIModelPhotoshoot() {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [productImage, setProductImage] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [productType, setProductType] = useState("apparel");
  const [gender, setGender] = useState("female");
  const [age, setAge] = useState("adult");
  const [build, setBuild] = useState("average");
  const [pose, setPose] = useState("standing");
  const [setting, setSetting] = useState("studio");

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
    } catch {
      toast({ title: "Image processing failed", variant: "destructive" });
    }
  };

  const generate = async () => {
    if (!productImage) { toast({ title: "Upload a product photo first", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-model-photoshoot", {
        body: { imageBase64: productImage, productType, gender, age, build, pose, setting },
      });
      if (error) throw new Error(error.message || "Photoshoot failed");
      if (data?.error) throw new Error(data.error);
      const imageUrl = data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (!imageUrl) throw new Error("No image came back, please try again");
      setResults((prev) => [imageUrl, ...prev]);
      toast({ title: "Model photo ready!" });
    } catch (err: any) {
      const msg = String(err?.message || "Unknown error");
      const network = msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("network");
      toast({ title: "Error", description: network ? "Network issue or image too large, try a smaller image." : msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const download = (url: string, index: number) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-model-photo-${results.length - index}.png`;
    link.click();
  };

  return (
    <main>
      <SEO title="AI Model Photoshoot" description="Put your product on an AI model. Generate catalogue photos for clothing, jewellery, footwear and more." path="/ai-model-photoshoot" />
      <div className="space-y-6 max-w-5xl mx-auto">
        <AnimatePresence>
          {loading && <ToolLoadingOverlay message="AI is setting up your model photoshoot. This can take up to a minute..." />}
        </AnimatePresence>
        <div>
          <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-foreground">AI Model Photoshoot</h1>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">Upload a product photo and see it on an AI model. Pick the model, pose and setting.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-lg">Product and Model</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleUpload} />
              {productImage ? (
                <div className="relative">
                  <img src={productImage} alt="Product to place on model" className="w-full rounded-lg border max-h-64 object-contain bg-muted" />
                  <Button variant="outline" size="sm" className="absolute top-2 right-2" onClick={() => { setProductImage(""); setResults([]); }}>Change</Button>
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
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Camera className="h-4 w-4 mr-2" />}
                {loading ? "Generating..." : results.length ? "Generate another" : "Generate model photo"}
              </Button>
              <p className="text-xs text-muted-foreground">AI output can differ slightly from the real product. Check colour, print and fit before you use it in a listing.</p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {results.length === 0 && !loading && (
              <Card className="flex items-center justify-center h-64">
                <div className="text-center text-muted-foreground space-y-2"><Camera className="h-12 w-12 mx-auto opacity-30" /><p>Your model photos will appear here</p></div>
              </Card>
            )}
            {results.map((url, i) => (
              <Card key={url.slice(-40) + i}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">{i === 0 ? "Latest result" : `Earlier result ${results.length - i}`}</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => download(url, i)}><Download className="h-4 w-4 mr-1" /> Download</Button>
                </CardHeader>
                <CardContent><img src={url} alt="AI model wearing the product" className="w-full rounded-lg border" /></CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
