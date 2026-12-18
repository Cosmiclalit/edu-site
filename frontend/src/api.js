import fallbackData from "./data/curriculumFallback.json";

const DEFAULT_PROD_API = "https://edu-site-i4ed.onrender.com";
const API_ORIGIN = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? DEFAULT_PROD_API : "")
).replace(/\/+$/, "");
const API_BASE = `${API_ORIGIN}/api`;

/**
 * Resolves relative backend asset URLs (like PDF notes) against VITE_API_URL in production.
 */
export function resolveApiUrl(pathOrUrl) {
  if (!pathOrUrl) return "";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${API_ORIGIN}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/**
 * Fetches all class sections (Class 9, 10, 11, 12).
 */
export async function fetchClasses() {
  try {
    const res = await fetch(`${API_BASE}/classes`);
    if (!res.ok) throw new Error("Failed to load classes");
    return await res.json();
  } catch {
    const classesWithCounts = fallbackData.classes.map((cls) => ({
      ...cls,
      chapterCount: fallbackData.chapters.filter((ch) => ch.classId === cls.id)
        .length,
      practicalCount: (fallbackData.practicals || []).filter(
        (pr) => pr.classId === cls.id
      ).length,
    }));
    return { classes: classesWithCounts, offlineFallback: true };
  }
}

/**
 * Fetches chapters and practicals for a specific class ID.
 */
export async function fetchClassChapters(classId) {
  try {
    const res = await fetch(`${API_BASE}/classes/${classId}/chapters`);
    if (!res.ok) throw new Error("Failed to load chapters");
    return await res.json();
  } catch {
    const classInfo = fallbackData.classes.find((c) => c.id === classId);
    const chapters = fallbackData.chapters.filter((ch) => ch.classId === classId);
    const practicals = (fallbackData.practicals || []).filter(
      (pr) => pr.classId === classId
    );
    return { classInfo, chapters, practicals, offlineFallback: true };
  }
}

/**
 * Signs in the admin user (Nand Kishore Shivhare Sir) and returns a session token.
 */
export async function adminLogin(email, password) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Invalid email or password");
  }
  return data;
}

/**
 * Updates a chapter's YouTube URL or PDF notes info via the Node.js backend.
 */
export async function updateChapterResources(chapterId, payload, token) {
  const res = await fetch(`${API_BASE}/chapters/${chapterId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.error || "Could not update chapter (ensure Node backend is running)"
    );
  }
  return await res.json();
}

/**
 * Updates a practical's YouTube URL or PDF notes info via the Node.js backend.
 */
export async function updatePracticalResources(practicalId, payload, token) {
  const res = await fetch(`${API_BASE}/practicals/${practicalId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.error || "Could not update practical (ensure Node backend is running)"
    );
  }
  return await res.json();
}
