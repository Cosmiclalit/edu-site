import { useState, useEffect, useMemo } from "react";
import { FlaskConical } from "lucide-react";
import {
  checkBackendHealth,
  fetchClasses,
  fetchClassChapters,
} from "./api";
import ClassGrid from "./components/ClassGrid";
import ClassSectionPanel from "./components/ClassSectionPanel";
import PdfViewerModal from "./components/PdfViewerModal";
import TeacherEditorModal from "./components/TeacherEditorModal";

export default function App() {
  const [classes, setClasses] = useState([]);
  const [chaptersByClass, setChaptersByClass] = useState({});
  const [practicalsByClass, setPracticalsByClass] = useState({});
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [activeTab, setActiveTab] = useState("courses"); // "courses" | "practical"
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);

  const [pdfPreviewItem, setPdfPreviewItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [health, clsRes] = await Promise.all([
        checkBackendHealth(),
        fetchClasses(),
      ]);
      setBackendOnline(Boolean(health.online));
      const loadedClasses = clsRes.classes || [];
      setClasses(loadedClasses);

      const chapterMap = {};
      const practicalMap = {};
      await Promise.all(
        loadedClasses.map(async (cls) => {
          const res = await fetchClassChapters(cls.id);
          chapterMap[cls.id] = res.chapters || [];
          practicalMap[cls.id] = res.practicals || [];
        })
      );
      setChaptersByClass(chapterMap);
      setPracticalsByClass(practicalMap);
      setLoading(false);
    };

    loadData();
  }, []);

  const allChapters = useMemo(
    () => Object.values(chaptersByClass).flat(),
    [chaptersByClass]
  );

  const currentClassInfo = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || null,
    [classes, selectedClassId]
  );

  const handleSelectClass = (classId, tab = "courses") => {
    setSelectedClassId(classId);
    setActiveTab(tab === "practical" && (classId === "11" || classId === "12") ? "practical" : "courses");
    setTimeout(() => {
      const el = document.getElementById("selected-class-panel");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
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
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand-wrap">
            <span className="brand-icon-box">
              <FlaskConical size={20} />
            </span>
            <div>
              <h1 className="site-title">Chemistry by Nand Kishore Shivhare</h1>
              <p className="site-subtitle">
                Class 9, 10, 11 &amp; 12 · Courses, YouTube Videos, Notes &amp; Practicals
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="page-main">
        {loading ? (
          <div className="loading-state">Loading classes...</div>
        ) : (
          <>
            <ClassGrid
              classes={classes}
              selectedClassId={selectedClassId}
              onSelectClass={handleSelectClass}
            />

            {currentClassInfo && (
              <ClassSectionPanel
                classInfo={currentClassInfo}
                chapters={chaptersByClass[currentClassInfo.id] || []}
                practicals={practicalsByClass[currentClassInfo.id] || []}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onClose={() => setSelectedClassId(null)}
                onOpenPdfPreview={(item) => setPdfPreviewItem(item)}
              />
            )}
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            Chemistry by <strong>Nand Kishore Shivhare</strong>
          </span>
          <div className="footer-right">
            <button
              type="button"
              className="footer-edit-link"
              onClick={() => setEditorOpen(true)}
            >
              Teacher Edit
            </button>
            <span className={`api-badge ${backendOnline ? "online" : "offline"}`}>
              <span className="api-dot" />
              {backendOnline ? "Live Server" : "Offline Preview"}
            </span>
          </div>
        </div>
      </footer>

      <PdfViewerModal
        chapter={pdfPreviewItem}
        onClose={() => setPdfPreviewItem(null)}
      />

      <TeacherEditorModal
        isOpen={editorOpen}
        chapter={null}
        allChapters={allChapters}
        onClose={() => setEditorOpen(false)}
        onSaved={handleChapterSaved}
      />
    </div>
  );
}
