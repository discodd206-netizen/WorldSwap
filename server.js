import express from "express";
import multer from "multer";
import AdmZip from "adm-zip";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JAR = process.env.CHUNKER_JAR || path.join(__dirname, "chunker-cli.jar");

// Run `java -jar chunker-cli.jar --help` to see the exact format names.
const MODES = {
  java2bedrock: { format: process.env.BEDROCK_FORMAT || "BEDROCK_1_21_50", outName: "world.mcworld", flat: true },
  bedrock2java: { format: process.env.JAVA_FORMAT || "JAVA_1_21_4", outName: "world-java.zip", flat: false },
};

const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 500 * 1024 * 1024 } });
const app = express();
app.use(express.static(path.join(__dirname, "public")));

function findWorldRoot(dir, depth = 0) {
  if (fs.existsSync(path.join(dir, "level.dat"))) return dir;
  if (depth > 3) return null;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      const r = findWorldRoot(path.join(dir, e.name), depth + 1);
      if (r) return r;
    }
  }
  return null;
}

app.post("/api/convert/:mode", upload.single("world"), (req, res) => {
  const mode = MODES[req.params.mode];
  if (!mode || !req.file) return res.status(400).json({ error: "طلب غير صالح" });

  const work = fs.mkdtempSync(path.join(os.tmpdir(), "ws-"));
  const inDir = path.join(work, "in");
  const outDir = path.join(work, "out");
  const cleanup = () => {
    fs.rmSync(work, { recursive: true, force: true });
    fs.rmSync(req.file.path, { force: true });
  };

  try {
    new AdmZip(req.file.path).extractAllTo(inDir, true);
  } catch {
    cleanup();
    return res.status(400).json({ error: "الملف ليس عالماً صالحاً" });
  }

  const root = findWorldRoot(inDir);
  if (!root) {
    cleanup();
    return res.status(400).json({ error: "لم يتم العثور على level.dat داخل الملف" });
  }

  execFile("java", ["-jar", JAR, "-i", root, "-f", mode.format, "-o", outDir],
    { timeout: 15 * 60 * 1000, maxBuffer: 50 * 1024 * 1024 },
    (err) => {
      if (err) {
        console.error(err);
        cleanup();
        return res.status(500).json({ error: "فشل التحويل" });
      }
      const zip = new AdmZip();
      mode.flat ? zip.addLocalFolder(outDir) : zip.addLocalFolder(outDir, "world");
      res.set({
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${mode.outName}"`,
      });
      res.send(zip.toBuffer());
      cleanup();
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`World Swap running on http://localhost:${PORT}`));
