/// <reference lib="webworker" />
// Runs background removal off the main thread so the page never freezes.
import { preload, removeBackground, type Config } from "@imgly/background-removal";

type InMsg = { type: "init" } | { type: "run"; id: string; file: Blob };
export type OutMsg =
  | { type: "progress"; pct: number }
  | { type: "ready"; engine: "GPU" | "CPU" }
  | { type: "init-error"; message: string }
  | { type: "result"; id: string; blob: Blob }
  | { type: "error"; id: string; message: string };

const post = (m: OutMsg) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);

// isnet_fp16 on both: isnet_quint8 leaves background patches behind and is not meaningfully faster.
const GPU: Config = { device: "gpu", model: "isnet_fp16", output: { format: "image/png" } };
const CPU: Config = { device: "cpu", model: "isnet_fp16", output: { format: "image/png" } };
let config: Config = CPU;

async function hasWebGPU() {
  try {
    const gpu = (navigator as WorkerNavigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu;
    return !!gpu && !!(await gpu.requestAdapter());
  } catch { return false; }
}

/** Fraction of pixels that are mostly opaque. */
async function opaqueFraction(blob: Blob) {
  const bm = await createImageBitmap(blob);
  const c = new OffscreenCanvas(64, 64);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bm, 0, 0, 64, 64); bm.close();
  const d = ctx.getImageData(0, 0, 64, 64).data;
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++;
  return n / 4096;
}

/** Some GPUs/drivers return an empty or full mask without throwing. Check on a tiny known image. */
async function gpuSelfTest() {
  const c = new OffscreenCanvas(320, 320);
  const x = c.getContext("2d")!;
  x.fillStyle = "#f2f2f2"; x.fillRect(0, 0, 320, 320);
  x.fillStyle = "#1e3a8a"; x.fillRect(110, 70, 100, 180);
  x.fillStyle = "#b91c1c"; x.beginPath(); x.arc(160, 80, 45, 0, Math.PI * 2); x.fill();
  const f = await opaqueFraction(await removeBackground(await c.convertToBlob({ type: "image/png" }), GPU));
  return f > 0.03 && f < 0.9;
}

const progress = (key: string, current: number, total: number) => {
  if (key.includes("fetch") && total > 0) post({ type: "progress", pct: Math.round((current / total) * 100) });
};

async function init() {
  if (await hasWebGPU()) {
    try {
      await preload({ ...GPU, progress });
      if (await gpuSelfTest()) { config = GPU; post({ type: "ready", engine: "GPU" }); return; }
    } catch (e) { console.warn("GPU unavailable, using CPU", e); }
  }
  await preload({ ...CPU, progress });
  config = CPU;
  post({ type: "ready", engine: "CPU" });
}

async function run(id: string, file: Blob) {
  try {
    let blob: Blob;
    try {
      blob = await removeBackground(file, config);
      if (config.device === "gpu" && (await opaqueFraction(blob)) < 0.002) throw new Error("Empty GPU mask");
    } catch (e) {
      if (config.device !== "gpu") throw e;
      config = CPU; post({ type: "ready", engine: "CPU" });
      blob = await removeBackground(file, CPU);
    }
    post({ type: "result", id, blob });
  } catch (e) {
    post({ type: "error", id, message: e instanceof Error ? e.message : "Failed" });
  }
}

self.onmessage = (e: MessageEvent<InMsg>) => {
  const m = e.data;
  if (m.type === "init") init().catch((err) => post({ type: "init-error", message: String(err?.message ?? err) }));
  else if (m.type === "run") run(m.id, m.file);
};
