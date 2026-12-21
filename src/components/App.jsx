import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import movies from "../data/movies.json";
import MovieCard from "./MovieCard.jsx";
import ProgressBar from "./ProgressBar.jsx";
import PhaseTabs from "./PhaseTabs.jsx";
import { useWatched } from "../hooks/useWatched.js";

const VIEW_STORAGE_KEY = "waytodoomsday:view";
const SORT_STORAGE_KEY = "waytodoomsday:sortMode";
const movieSearchIndex = new Map(movies.map(item => [
  item.id, `${item.title} ${item.desc} ${item.cast} ${item.year}`.toLowerCase()
]));
const BRAVE_DOWNLOAD_URL = "https://brave.com/download/";
const BRAVE_DOWNLOAD_MOBILE_URL = "https://play.google.com/store/apps/details?id=com.brave.browser&hl=en_US&pli=1";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "movie", label: "Movies" },
  { key: "series", label: "Series" },
];

function loadView() {
  if (typeof window === "undefined") return "timeline";
  let saved;
  try { saved = window.localStorage.getItem(VIEW_STORAGE_KEY); } catch { /* storage unavailable */ }
  return saved === "grid" || saved === "timeline" ? saved : "timeline";
}

function loadSortMode() {
  if (typeof window === "undefined") return "story";
  let saved;
  try { saved = window.localStorage.getItem(SORT_STORAGE_KEY); } catch { /* storage unavailable */ }
  return saved === "story" || saved === "release" ? saved : "story";
}

function BraveBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="max-w-6xl mx-auto px-4 sm:px-6 mb-10"
    >
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/10 via-white/5 to-orange-500/10 backdrop-blur-xl shadow-lg shadow-black/40 px-5 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-center gap-5 sm:gap-8">
        <div className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400" />

        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/5 border border-amber-400/30 flex items-center justify-center shadow-lg shadow-amber-400/10 overflow-hidden p-2">
            <img
              src="/banner/brave.png"
              alt="Brave Browser"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-sm sm:text-base tracking-wide text-amber-300 uppercase">
              ⚠ Warning: Ads &amp; Cookie Popups Ahead
            </h3>
          
            <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed">
              If you don't want ads and cookies, use Brave Browser — no ads, no cookie trackers,
              buffering-free clip playback. Highly recommended for this site.
            </p>
            <p className="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
              अगर आपको विज्ञापन और कुकीज़ बिल्कुल नहीं चाहिए, तो Brave Browser इस्तेमाल करें — कोई
              विज्ञापन नहीं, कोई कुकी ट्रैकर नहीं, बिना बफरिंग के क्लिप प्लेबैक। इस साइट के लिए अत्यधिक अनुशंसित।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
          <a
            href={BRAVE_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none text-center text-xs font-bold uppercase tracking-wide px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-lg shadow-amber-400/30 hover:brightness-110 active:scale-95 transition"
          >
            Download for PC
          </a>
          <a
            href={BRAVE_DOWNLOAD_MOBILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none text-center text-xs font-bold uppercase tracking-wide px-4 py-2.5 rounded-xl border border-amber-400/40 text-amber-300 hover:bg-amber-400/10 active:scale-95 transition"
          >
            Download for Mobile
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [activePhase, setActivePhase] = useState(null); // null = all phases
  const [view, setView] = useState("timeline");
  const [sortMode, setSortMode] = useState("story");
  const [showDock, setShowDock] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const controlsRef = useRef(null);
  const mainSearchRef = useRef(null);
  const dockSearchRef = useRef(null);
  // Match static HTML on hydration; restore preferences after mounting.
  useEffect(() => { setView(loadView()); setSortMode(loadSortMode()); }, []);

  // Show the floating bottom dock once the main controls bar scrolls above the viewport.
  useEffect(() => {
    const el = controlsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setShowDock(scrolledPast);
        if (!scrolledPast) setMobileFiltersOpen(false);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keyboard shortcut: "/" or Ctrl/Cmd+K focuses the active search input.
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !isTyping)) {
        e.preventDefault();
        if (showDock && dockSearchRef.current) {
          dockSearchRef.current.focus();
        } else {
          mainSearchRef.current?.focus();
        }
      } else if (e.key === "Escape" && mobileFiltersOpen) {
        setMobileFiltersOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showDock, mobileFiltersOpen]);

  const { watchedMap, toggleWatched } = useWatched();

  const activeFilterCount = (typeFilter !== "all" ? 1 : 0) + (sortMode !== "story" ? 1 : 0) + (view !== "timeline" ? 1 : 0);

  const scrollToControls = () => {
    controlsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const setViewPersisted = (v) => {
    setView(v);
    try { window.localStorage.setItem(VIEW_STORAGE_KEY, v); } catch { /* still usable */ }
  };

  const setSortModePersisted = (s) => {
    setSortMode(s);
    try { window.localStorage.setItem(SORT_STORAGE_KEY, s); } catch { /* still usable */ }
  };

  const sorted = useMemo(() => {
    const key = sortMode === "story" ? "chronologicalYear" : "year";
    return [...movies].sort((a, b) => a[key] - b[key]);
  }, [sortMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (activePhase !== null && item.phase !== activePhase) return false;
      if (!q) return true;
      return movieSearchIndex.get(item.id).includes(q);
    });
  }, [sorted, query, typeFilter, activePhase]);

  const watchedCount = useMemo(
    () => sorted.filter((item) => watchedMap[item.id]).length,
    [sorted, watchedMap]
  );

  return (
    <div id="timeline" className="w-full scroll-mt-24">
      {/* Controls row — glass panel (un-stuck so it never clips under SiteNav) */}
      <div ref={controlsRef} className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 mb-4 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-3 justify-between rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-lg shadow-black/40 px-3 py-3">
          <div className="flex items-center gap-3 flex-wrap flex-1 min-w-[260px]">
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 min-w-[260px] flex-1 max-w-sm shadow-inner shadow-black/40">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted shrink-0">
                <path d="M21 21l-4.35-4.35" />
                <circle cx="11" cy="11" r="6" />
              </svg>
              <input
                ref={mainSearchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, year, cast..."
                aria-label="Search timeline"
                className="bg-transparent outline-none text-sm w-full placeholder:text-muted/70"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-muted hover:text-white transition-colors px-1 text-base leading-none"
                >
                  ×
                </button>
              )}
            </div>

            <div className="relative flex items-center gap-1 flex-wrap" role="list" aria-label="Type filters">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setTypeFilter(f.key)}
                  className={`relative text-xs font-bold uppercase tracking-wide px-3 py-2 rounded-full transition-colors ${
                    typeFilter === f.key ? "text-white" : "text-muted hover:text-white"
                  }`}
                >
                  {typeFilter === f.key && (
                    <motion.span
                      layoutId="filter-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent shadow shadow-accent/30"
                    />
                  )}
                  <span className="relative">{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex items-center gap-1 bg-white/10 rounded-xl p-1">
            {["story", "release"].map((s) => (
              <button
                key={s}
                onClick={() => setSortModePersisted(s)}
                aria-pressed={sortMode === s}
                title={
                  s === "story"
                    ? "Sort by MCU in-universe chronology"
                    : "Sort by real-world theatrical release date"
                }
                className={`relative px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors ${
                  sortMode === s ? "text-white" : "text-muted hover:text-white"
                }`}
              >
                {sortMode === s && (
                  <motion.span
                    layoutId="sort-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-accent"
                  />
                )}
                <span className="relative">{s === "story" ? "Story Order" : "Release Order"}</span>
              </button>
            ))}
          </div>

          <div className="relative flex items-center gap-1 bg-white/10 rounded-xl p-1">
            {["timeline", "grid"].map((v) => (
              <button
                key={v}
                onClick={() => setViewPersisted(v)}
                aria-pressed={view === v}
                className={`relative px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors ${
                  view === v ? "text-white" : "text-muted hover:text-white"
                }`}
              >
                {view === v && (
                  <motion.span
                    layoutId="view-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-accent"
                  />
                )}
                <span className="relative">{v === "timeline" ? "Timeline" : "Grid"}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phase tabs */}
      <PhaseTabs activePhase={activePhase} onSelect={setActivePhase} />

      {/* Progress */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-10">
        <ProgressBar watchedCount={watchedCount} total={sorted.length} />
      </div>

      {/* Brave browser banner */}
      <BraveBanner />

      {/* Section heading */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-8">
        <div className="flex items-center gap-4">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/15 to-white/15" />
          <h2 className="font-display text-lg tracking-[0.3em] text-muted uppercase whitespace-nowrap">
            Timeline
          </h2>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/15 to-white/15" />
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <p className="text-center text-muted py-16">
          Nothing matches "{query}". Try a different title, year, or cast member.
        </p>
      )}

      {/* Timeline view */}
      {view === "timeline" && filtered.length > 0 && (
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pb-16">
          <div
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-gradient-to-b from-accent-bright to-accent rounded-full shadow-[0_0_20px_rgba(237,29,36,0.25)]"
          />

          <div className="flex flex-col gap-10 md:gap-14">
            {filtered.map((item, i) => (
              <div key={item.id} className="relative grid md:grid-cols-2 gap-6 md:gap-10 items-center">
                <div className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-4 border-accent z-10" />

                {i % 2 === 0 ? (
                  <>
                    <MovieCard item={item} watched={!!watchedMap[item.id]} onToggleWatched={toggleWatched} sortMode={sortMode} />
                    <div className="hidden md:block" />
                  </>
                ) : (
                  <>
                    <div className="hidden md:block" />
                    <MovieCard item={item} watched={!!watchedMap[item.id]} onToggleWatched={toggleWatched} sortMode={sortMode} />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid view */}
      {view === "grid" && filtered.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <MovieCard
              key={item.id}
              item={item}
              watched={!!watchedMap[item.id]}
              onToggleWatched={toggleWatched}
              layout="grid"
              sortMode={sortMode}
            />
          ))}
        </div>
      )}

      {/* Floating bottom dock (appears after scrolling past the main controls bar) */}
      <AnimatePresence>
        {showDock && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="fixed bottom-4 inset-x-0 z-30 pointer-events-none flex justify-center pl-3 pr-20 sm:px-6"
          >
            <div className="relative pointer-events-auto w-full max-w-4xl">
              {/* Mobile filter popover */}
              <AnimatePresence>
                {mobileFiltersOpen && (
                  <motion.div
                    initial={{ y: 12, opacity: 0, scale: 0.98 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 12, opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="md:hidden mb-2 rounded-2xl border border-white/15 bg-[#0e1012]/95 backdrop-blur-xl shadow-2xl shadow-black/60 p-3 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by type">
                      {FILTERS.map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setTypeFilter(f.key)}
                          className={`text-[11px] font-bold uppercase tracking-wide px-3 py-1.5 rounded-full transition-colors ${
                            typeFilter === f.key
                              ? "bg-accent text-white"
                              : "bg-white/10 text-muted hover:text-white"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1 flex-1 min-w-[160px]">
                        {["story", "release"].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setSortModePersisted(s)}
                            aria-pressed={sortMode === s}
                            className={`flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors ${
                              sortMode === s ? "bg-accent text-white" : "text-muted hover:text-white"
                            }`}
                          >
                            {s === "story" ? "Story" : "Release"}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1 flex-1 min-w-[140px]">
                        {["timeline", "grid"].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setViewPersisted(v)}
                            aria-pressed={view === v}
                            className={`flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors ${
                              view === v ? "bg-accent text-white" : "text-muted hover:text-white"
                            }`}
                          >
                            {v === "timeline" ? "Timeline" : "Grid"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Main floating dock bar */}
              <div
                role="region"
                aria-label="Quick search and filter dock"
                className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0e1012]/90 backdrop-blur-xl shadow-2xl shadow-black/70 px-2.5 py-2"
              >
                {/* Synced search input */}
                <div className="flex items-center gap-2 bg-white/10 rounded-xl px-2.5 py-1.5 flex-1 min-w-[120px] shadow-inner shadow-black/40">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted shrink-0">
                    <path d="M21 21l-4.35-4.35" />
                    <circle cx="11" cy="11" r="6" />
                  </svg>
                  <input
                    ref={dockSearchRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search... (/)"
                    aria-label="Quick search timeline"
                    className="bg-transparent outline-none text-xs sm:text-sm w-full placeholder:text-muted/70"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="text-muted hover:text-white transition-colors px-1 text-base leading-none"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Desktop inline controls */}
                <div className="hidden md:flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1" role="group" aria-label="Quick type filters">
                    {FILTERS.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setTypeFilter(f.key)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors ${
                          typeFilter === f.key ? "bg-accent text-white" : "text-muted hover:text-white"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1" role="group" aria-label="Quick sort order">
                    {["story", "release"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSortModePersisted(s)}
                        aria-pressed={sortMode === s}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors ${
                          sortMode === s ? "bg-accent text-white" : "text-muted hover:text-white"
                        }`}
                      >
                        {s === "story" ? "Story" : "Release"}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1" role="group" aria-label="Quick layout view">
                    {["timeline", "grid"].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setViewPersisted(v)}
                        aria-pressed={view === v}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors ${
                          view === v ? "bg-accent text-white" : "text-muted hover:text-white"
                        }`}
                      >
                        {v === "timeline" ? "Timeline" : "Grid"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Filters toggle */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  aria-expanded={mobileFiltersOpen}
                  className={`md:hidden shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide border transition-colors ${
                    mobileFiltersOpen || activeFilterCount > 0
                      ? "bg-accent/20 border-accent/60 text-accent-bright"
                      : "bg-white/10 border-white/10 text-white"
                  }`}
                >
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-accent text-white text-[10px]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* Scroll back to top of controls */}
                <button
                  type="button"
                  onClick={scrollToControls}
                  title="Back to top"
                  aria-label="Scroll back to top controls"
                  className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  ↑
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}