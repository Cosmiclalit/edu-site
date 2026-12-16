import { useState, useEffect, useMemo } from "react";
import { FlaskConical, Atom, Settings2, ChevronRight, Home } from "lucide-react";
import {
  checkBackendHealth,
  fetchClasses,
  fetchClassChapters,
  fetchChapterDetail,
} from "./api";
import LandingPage from "./components/LandingPage";
import ClassGrid from "./components/ClassGrid";
import ChapterList from "./components/ChapterList";
import ChapterDetail from "./components/ChapterDetail";
import PeriodicModal from "./components/PeriodicModal";
import PdfViewerModal from "./components/PdfViewerModal";
import TeacherEditorModal from "./components/TeacherEditorModal";

const COMPLETED_KEY = "chem_nks_completed_chapters_v1";

export default function App() {
  const [view, setView] = useState("landing"); // "landing" | "classes" | "chapters" | "detail"
  const [classes, setClasses] = useState([]);
  const [chaptersByClass, setChaptersByClass] = useState({});
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeBranch, setActiveBranch] = useState("All");
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);

  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [periodicOpen, setPeriodicOpen] = useState(false);
  const [pdfPreviewChapter, setPdfPreviewChapter] = useState(null);
  const [editorState, setEditorState] = useState({ open: false, chapter: null });

  const loadInitialData = async () => {
    setLoading(true);
    const [health, clsRes] = await Promise.all([
      checkBackendHealth(),
      fetchClasses(),
    ]);
    setBackendOnline(Boolean(health.online));
    const loadedClasses = clsRes.classes || [];
    setClasses(loadedClasses);

    const chapterMap = {};
    await Promise.all(
      loadedClasses.map(async (cls) => {
        const res = await fetchClassChapters(cls.id);
        chapterMap[cls.id] = res.chapters || [];
      })
    );
    setChaptersByClass(chapterMap);
    setLoading(false);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  const allChapters = useMemo(
    () => Object.values(chaptersByClass).flat(),
    [chaptersByClass]
  );

  const currentClassInfo = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || null,
    [classes, selectedClassId]
  );

  const filteredChapters = useMemo(() => {
    const base = chaptersByClass[selectedClassId] || [];
    return base.filter((ch) => {
      const branchOk =
        activeBranch === "All" ||
        ch.branch.toLowerCase() === activeBranch.toLowerCase();
      if (!branchOk) return false;
      if (!searchTerm.trim()) return true;
      const term = searchTerm.trim().toLowerCase();
      return (
        ch.title.toLowerCase().includes(term) ||
        ch.summary.toLowerCase().includes(term) ||
        ch.topics.some((t) => t.toLowerCase().includes(term))
      );
    });
  }, [chaptersByClass, selectedClassId, activeBranch, searchTerm]);

  const handleOpenClasses = () => {
    setView("classes");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectClass = (classId) => {
    setSelectedClassId(classId);
    setSelectedChapter(null);
    setSearchTerm("");
    setActiveBranch("All");
    setView("chapters");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectChapter = async (chapter) => {
    setSelectedChapter(chapter);
    setView("detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
    const fresh = await fetchChapterDetail(chapter.id);
    if (fresh?.chapter) {
      setSelectedChapter(fresh.chapter);
    }
  };

  const handleToggleComplete = (chapterId) => {
    setCompletedIds((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const handleChapterSaved = (updatedChapter) => {
    setChaptersByClass((prev) => {
      const list = prev[updatedChapter.classId] || [];
      return {
        ...prev,
        [updatedChapter.classId]: list.map((c) =>
          c.id === updatedChapter.id ? updatedChapter : c
        ),
      };
    });
    if (selectedChapter?.id === updatedChapter.id) {
      setSelectedChapter(updatedChapter);
    }
  };

  return (
    <div className="app-shell">
      <header className="top-navbar glass-nav">
        <div className="nav-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              setView("landing");
              setSelectedClassId(null);
              setSelectedChapter(null);
            }}
          >
            <span className="brand-icon-wrap">
              <FlaskConical size={20} />
            </span>
            <span className="brand-text">
              <strong>Chemistry</strong>
              <small>by Nand Kishore Shivhare</small>
            </span>
          </button>

          {view !== "landing" && (
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <button
                type="button"
                className="crumb-btn"
                onClick={() => setView("landing")}
              >
                <Home size={14} />
              </button>
              <ChevronRight size={14} className="crumb-sep" />
              <button
                type="button"
                className={`crumb-btn ${view === "classes" ? "current" : ""}`}
                onClick={handleOpenClasses}
              >
                Classes
              </button>
              {currentClassInfo && (view === "chapters" || view === "detail") && (
                <>
                  <ChevronRight size={14} className="crumb-sep" />
                  <button
                    type="button"
                    className={`crumb-btn ${view === "chapters" ? "current" : ""}`}
                    onClick={() => {
                      setSelectedChapter(null);
                      setView("chapters");
                    }}
                  >
                    {currentClassInfo.name}
                  </button>
                </>
              )}
              {selectedChapter && view === "detail" && (
                <>
                  <ChevronRight size={14} className="crumb-sep" />
                  <span className="crumb-current">
                    Ch {selectedChapter.chapterNumber}
                  </span>
                </>
              )}
            </nav>
          )}

          <div className="nav-tools">
            <button
              type="button"
              className="btn-nav-tool"
              onClick={() => setPeriodicOpen(true)}
            >
              <Atom size={16} />
              <span>Periodic Lab</span>
            </button>
            <button
              type="button"
              className="btn-nav-tool"
              onClick={() =>
                setEditorState({ open: true, chapter: selectedChapter })
              }
            >
              <Settings2 size={16} />
              <span>Teacher Edit</span>
            </button>
          </div>
        </div>
      </header>

      <div className="main-content">
        {loading && view !== "landing" ? (
          <div className="loading-box glass-panel">
            <Atom size={32} className="spin-slow" />
            <p>Loading Chemistry curriculum...</p>
          </div>
        ) : null}

        {view === "landing" && (
          <LandingPage
            onViewContent={handleOpenClasses}
            totalChapters={allChapters.length || 27}
          />
        )}

        {view === "classes" && !loading && (
          <ClassGrid
            classes={classes}
            chaptersByClass={chaptersByClass}
            completedIds={completedIds}
            onSelectClass={handleSelectClass}
          />
        )}

        {view === "chapters" && !loading && (
          <ChapterList
            classInfo={currentClassInfo}
            chapters={filteredChapters}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            activeBranch={activeBranch}
            onBranchChange={setActiveBranch}
            completedIds={completedIds}
            onSelectChapter={handleSelectChapter}
            onBackToClasses={handleOpenClasses}
          />
        )}

        {view === "detail" && selectedChapter && (
          <ChapterDetail
            chapter={selectedChapter}
            classInfo={currentClassInfo}
            isCompleted={completedIds.includes(selectedChapter.id)}
            onToggleComplete={handleToggleComplete}
            onBackToChapters={() => setView("chapters")}
            onOpenPdfPreview={(ch) => setPdfPreviewChapter(ch)}
            onOpenTeacherEdit={(ch) => setEditorState({ open: true, chapter: ch })}
          />
        )}
      </div>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            Chemistry by <strong>Nand Kishore Shivhare</strong> · Classes 9, 10,
            11 & 12
          </span>
          <span className={`api-status ${backendOnline ? "online" : "offline"}`}>
            <span className="status-dot" />
            {backendOnline
              ? "Node.js API Connected"
              : "Preview Mode (Start Node.js server for live PDFs & edits)"}
          </span>
        </div>
      </footer>

      <PeriodicModal
        isOpen={periodicOpen}
        onClose={() => setPeriodicOpen(false)}
      />

      <PdfViewerModal
        chapter={pdfPreviewChapter}
        onClose={() => setPdfPreviewChapter(null)}
      />

      <TeacherEditorModal
        isOpen={editorState.open}
        chapter={editorState.chapter}
        allChapters={allChapters}
        onClose={() => setEditorState({ open: false, chapter: null })}
        onSaved={handleChapterSaved}
      />
    </div>
  );
}
