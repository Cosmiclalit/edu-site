
import { useState, useEffect, useMemo } from "react";
import { ShieldCheck } from "lucide-react";
import {
  fetchClasses,
  fetchClassChapters,
} from "./api";

import AtomWidget from "./components/AtomWidget";
import TypewriterText from "./components/TypewriterText";
import ClassGrid from "./components/ClassGrid";
import ClassSectionPanel from "./components/ClassSectionPanel";
import PdfViewerModal from "./components/PdfViewerModal";
import TeacherEditorModal from "./components/TeacherEditorModal";

export default function App() {
  const [classes, setClasses] = useState([]);
  const [chaptersByClass, setChaptersByClass] = useState({});
  const [practicalsByClass, setPracticalsByClass] = useState({});
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [activeTab, setActiveTab] = useState("courses");
  const [loading, setLoading] = useState(true);

  const [pdfPreviewItem, setPdfPreviewItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      try {
        const clsRes = await fetchClasses();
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
      } catch (error) {
        console.error("Unable to load curriculum:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const allChapters = useMemo(
    () => Object.values(chaptersByClass).flat(),
    [chaptersByClass]
  );

  const allPracticals = useMemo(
    () => Object.values(practicalsByClass).flat(),
    [practicalsByClass]
  );

  const currentClassInfo = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || null,
    [classes, selectedClassId]
  );

  const handleSelectClass = (classId, tab = "courses") => {
    setSelectedClassId(classId);

    setActiveTab(
      tab === "practical" &&
      (classId === "11" || classId === "12")
        ? "practical"
        : "courses"
    );

    setTimeout(() => {
      const el = document.getElementById("selected-class-panel");
      if (el) {
        el.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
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

  const handlePracticalSaved = (updatedPractical) => {
    setPracticalsByClass((prev) => {
      const list = prev[updatedPractical.classId] || [];

      return {
        ...prev,
        [updatedPractical.classId]: list.map((p) =>
          p.id === updatedPractical.id ? updatedPractical : p
        ),
      };
    });
  };

  return (
    <div className="app-shell">

      <div className="top-right-admin-bar">
        <AtomWidget />

        <button
          type="button"
          className="top-admin-btn"
          onClick={() => setEditorOpen(true)}
          title="Admin Portal (Teacher Login)"
        >
          <ShieldCheck size={18} />
          <span>Admin</span>
        </button>
      </div>

      <main className={`page-main ${!currentClassInfo ? "page-main-centered" : ""}`}>

        {/* CHEMISTRY TEACHER HERO BANNER */}

        <section className="nk-hero-banner" aria-label="Welcome">

          <div className="hero-content">

            <span className="hero-tag">
              YOUR CHEMISTRY LEARNING PLATFORM
            </span>

            <h1 className="hero-nk-title">
              Chemistry by
              <br />
              <span className="hero-name-blue">
                Nand Kishore
                <br />
                Shivhare Sir
              </span>
            </h1>

            <p className="hero-description">
              Understand Chemistry, Master Concepts,
              <br />
              and Achieve Your Academic Goals.
            </p>

            <div className="hero-typewriter">
              <TypewriterText />
            </div>

            <button
              className="hero-explore-btn"
              onClick={() => {
                document.getElementById("class-grid")?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }}
            >
              Explore Classes <span>→</span>
            </button>

          </div>

        </section>

        {/* EXISTING CLASS CONTENT */}

        {loading ? (
          <div className="loading-state">
            Loading classes...
          </div>
        ) : (
          <>
            <div id="class-grid">
              <ClassGrid
                classes={classes}
                selectedClassId={selectedClassId}
                onSelectClass={handleSelectClass}
              />
            </div>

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

      <PdfViewerModal
        chapter={pdfPreviewItem}
        onClose={() => setPdfPreviewItem(null)}
      />

      <TeacherEditorModal
        isOpen={editorOpen}
        chapter={null}
        allChapters={allChapters}
        allPracticals={allPracticals}
        onClose={() => setEditorOpen(false)}
        onSaved={handleChapterSaved}
        onPracticalSaved={handlePracticalSaved}
      />

    </div>
  );
}
