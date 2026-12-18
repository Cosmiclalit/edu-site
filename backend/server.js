import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;
const FRONTEND_URL =
  process.env.FRONTEND_URL || "https://edu-site-kappa-navy.vercel.app";
const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "nkshivhare@chemistry.in"
).toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Shivhare@2026";
const ADMIN_SECRET =
  process.env.ADMIN_SECRET ||
  crypto.createHash("sha256").update(`${ADMIN_EMAIL}:${ADMIN_PASSWORD}`).digest("hex");
const DATA_PATH = path.join(__dirname, "data", "curriculum.json");
const NOTES_DIR = path.join(__dirname, "notes");
const FRONTEND_DIST = path.join(__dirname, "..", "frontend", "dist");

app.use(cors());
app.use(express.json());

/**
 * Reads and parses the curriculum dataset from disk.
 */
function loadCurriculum() {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

/**
 * Persists updated curriculum data back to disk.
 */
function saveCurriculum(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
}

/**
 * Signs a short-lived admin session token with HMAC-SHA256.
 */
function signAdminToken(email) {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 12 * 60 * 60 * 1000 })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

/**
 * Verifies an admin session token and returns its payload or null.
 */
function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Express middleware requiring a valid admin bearer token.
 */
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const verified = verifyAdminToken(token);
  if (!verified) {
    return res
      .status(401)
      .json({ error: "Admin login required to update content" });
  }
  req.admin = verified;
  next();
}

app.post("/api/admin/login", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signAdminToken(email);
  res.json({ token, email });
});

app.get("/api/admin/verify", requireAdmin, (req, res) => {
  res.json({ valid: true, email: req.admin.email });
});

app.get("/api/health", (_req, res) => {
  const data = loadCurriculum();
  res.json({
    status: "ok",
    teacher: "Nand Kishore Shivhare",
    subject: "Chemistry",
    classesCount: data.classes.length,
    chaptersCount: data.chapters.length,
  });
});

/**
 * Returns all class sections (Class 9, 10, 11, 12) with chapter counts.
 */
app.get("/api/classes", (_req, res) => {
  const data = loadCurriculum();
  const classesWithCounts = data.classes.map((cls) => {
    const chapterCount = data.chapters.filter(
      (ch) => ch.classId === cls.id
    ).length;
    const practicalCount = (data.practicals || []).filter(
      (pr) => pr.classId === cls.id
    ).length;
    return { ...cls, chapterCount, practicalCount };
  });
  res.json({ classes: classesWithCounts });
});

/**
 * Returns chapters for a given class ID, optionally filtered by ?q= or ?branch=.
 */
app.get("/api/classes/:classId/chapters", (req, res) => {
  const { classId } = req.params;
  const { q = "", branch = "" } = req.query;
  const data = loadCurriculum();

  const classInfo = data.classes.find((c) => c.id === classId);
  if (!classInfo) {
    return res.status(404).json({ error: "Class not found" });
  }

  let chapters = data.chapters.filter((ch) => ch.classId === classId);

  if (branch && branch !== "All") {
    chapters = chapters.filter(
      (ch) => ch.branch.toLowerCase() === String(branch).toLowerCase()
    );
  }

  if (q) {
    const term = String(q).trim().toLowerCase();
    chapters = chapters.filter(
      (ch) =>
        ch.title.toLowerCase().includes(term) ||
        ch.summary.toLowerCase().includes(term) ||
        ch.topics.some((t) => t.toLowerCase().includes(term))
    );
  }

  const practicals = (data.practicals || []).filter(
    (pr) => pr.classId === classId
  );

  res.json({
    classInfo,
    chapters,
    practicals,
  });
});

/**
 * Returns full details for a single chapter (video, PDF notes, formulas, quiz).
 */
app.get("/api/chapters/:chapterId", (req, res) => {
  const { chapterId } = req.params;
  const data = loadCurriculum();
  const chapter = data.chapters.find((ch) => ch.id === chapterId);

  if (!chapter) {
    return res.status(404).json({ error: "Chapter not found" });
  }

  const classInfo = data.classes.find((c) => c.id === chapter.classId);
  res.json({ chapter, classInfo });
});

/**
 * Updates a chapter's YouTube URL or PDF notes metadata (Admin only).
 */
app.put("/api/chapters/:chapterId", requireAdmin, (req, res) => {
  const { chapterId } = req.params;
  const data = loadCurriculum();
  const idx = data.chapters.findIndex((ch) => ch.id === chapterId);

  if (idx === -1) {
    return res.status(404).json({ error: "Chapter not found" });
  }

  const existing = data.chapters[idx];
  const { youtubeUrl, videoTitle, videoDuration, notesTitle, pdfFile } =
    req.body ?? {};

  const updated = {
    ...existing,
    video: {
      ...existing.video,
      ...(typeof youtubeUrl === "string" && youtubeUrl.trim()
        ? { youtubeUrl: youtubeUrl.trim() }
        : {}),
      ...(typeof videoTitle === "string" && videoTitle.trim()
        ? { title: videoTitle.trim() }
        : {}),
      ...(typeof videoDuration === "string" && videoDuration.trim()
        ? { duration: videoDuration.trim() }
        : {}),
    },
    notes: {
      ...existing.notes,
      ...(typeof notesTitle === "string" && notesTitle.trim()
        ? { title: notesTitle.trim() }
        : {}),
      ...(typeof pdfFile === "string" && pdfFile.trim()
        ? {
            pdfFile: path.basename(pdfFile.trim()),
            pdfUrl: `/api/notes/${encodeURIComponent(path.basename(pdfFile.trim()))}`,
          }
        : {}),
    },
  };

  data.chapters[idx] = updated;
  saveCurriculum(data);

  res.json({ chapter: updated });
});

/**
 * Updates a Class 11/12 practical's YouTube URL or PDF notes metadata (Admin only).
 */
app.put("/api/practicals/:practicalId", requireAdmin, (req, res) => {
  const { practicalId } = req.params;
  const data = loadCurriculum();
  const practicals = data.practicals || [];
  const idx = practicals.findIndex((pr) => pr.id === practicalId);

  if (idx === -1) {
    return res.status(404).json({ error: "Practical not found" });
  }

  const existing = practicals[idx];
  const { youtubeUrl, videoTitle, videoDuration, notesTitle, pdfFile } =
    req.body ?? {};

  const updated = {
    ...existing,
    video: {
      ...existing.video,
      ...(typeof youtubeUrl === "string" && youtubeUrl.trim()
        ? { youtubeUrl: youtubeUrl.trim() }
        : {}),
      ...(typeof videoTitle === "string" && videoTitle.trim()
        ? { title: videoTitle.trim() }
        : {}),
      ...(typeof videoDuration === "string" && videoDuration.trim()
        ? { duration: videoDuration.trim() }
        : {}),
    },
    notes: {
      ...existing.notes,
      ...(typeof notesTitle === "string" && notesTitle.trim()
        ? { title: notesTitle.trim() }
        : {}),
      ...(typeof pdfFile === "string" && pdfFile.trim()
        ? {
            pdfFile: path.basename(pdfFile.trim()),
            pdfUrl: `/api/notes/${encodeURIComponent(path.basename(pdfFile.trim()))}`,
          }
        : {}),
    },
  };

  practicals[idx] = updated;
  data.practicals = practicals;
  saveCurriculum(data);

  res.json({ practical: updated });
});

/**
 * Serves chapter PDF notes inline so the browser opens them directly.
 */
app.get("/api/notes/:filename", (req, res) => {
  const safeName = path.basename(req.params.filename);
  if (!safeName.toLowerCase().endsWith(".pdf")) {
    return res.status(400).json({ error: "Only PDF files are supported" });
  }

  const filePath = path.resolve(NOTES_DIR, safeName);
  if (!filePath.startsWith(path.resolve(NOTES_DIR))) {
    return res.status(403).json({ error: "Access denied" });
  }

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Notes PDF not found" });
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
  fs.createReadStream(filePath).pipe(res);
});

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      status: "ok",
      service: "Chemistry by Nand Kishore Shivhare API",
      frontend: FRONTEND_URL,
      endpoints: {
        health: "/api/health",
        classes: "/api/classes",
        chapters: "/api/classes/10/chapters",
      },
    });
  });
}

app.listen(PORT, () => {
  console.log(
    `Chemistry by Nand Kishore Shivhare API listening on http://localhost:${PORT}`
  );
});
