import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FolderOpen,
  Maximize2,
  X,
} from "lucide-react";
import { designs, MORE_WORKS_URL } from "../constants/designs";
import { styles } from "../styles";
import "./GridMotion.css"; // shared .gridMotion-cta button style

// Download an image. Fetching as a blob guarantees a real download
// (with our file name) instead of the browser just opening the image.
const downloadDesign = async (design) => {
  try {
    const res = await fetch(design.src);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = design.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // Fallback: plain link download
    const a = document.createElement("a");
    a.href = design.src;
    a.download = design.fileName;
    a.click();
  }
};

const IconButton = ({ label, onClick, children, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white hover:text-black-200 text-white border border-white/20 backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${className}`}
  >
    {children}
  </button>
);

const Lightbox = ({ index, onClose, onPrev, onNext }) => {
  const design = designs[index];
  const touchStartX = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, onPrev, onNext]);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) (dx > 0 ? onPrev : onNext)();
    touchStartX.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/95 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={design.title}
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-white">
          <p className="font-semibold">{design.title}</p>
          <p className="text-secondary text-sm">
            {index + 1} / {designs.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={design.src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open original in new tab"
            title="Open original in new tab"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white hover:text-black-200 text-white border border-white/20 transition-colors"
          >
            <ExternalLink size={18} />
          </a>
          <button
            type="button"
            onClick={() => downloadDesign(design)}
            className="flex items-center gap-2 h-11 px-4 rounded-full bg-white text-black-200 font-semibold hover:bg-white/85 transition-colors"
          >
            <Download size={18} />
            <span className="hidden sm:inline">Download</span>
          </button>
          <IconButton label="Close" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
      </div>

      {/* Image stage */}
      <div
        className="relative flex-1 flex items-center justify-center px-4 sm:px-20 pb-6 min-h-0"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <img
          key={design.id}
          src={design.large}
          decoding="async"
          alt={`${design.title} – graphic design by Sanjay Nesan J`}
          onClick={(e) => e.stopPropagation()}
          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none gallery-fade-in"
          draggable={false}
        />

        <IconButton
          label="Previous design"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2"
        >
          <ChevronLeft size={22} />
        </IconButton>
        <IconButton
          label="Next design"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2"
        >
          <ChevronRight size={22} />
        </IconButton>
      </div>
    </div>
  );
};

const DesignGallery = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = Number(searchParams.get("view"));
  const openIndex =
    viewParam >= 1 && viewParam <= designs.length ? viewParam - 1 : null;
  const [loaded, setLoaded] = useState({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Lightbox state lives in the URL (?view=3) so a design can be linked directly.
  const open = (i) =>
    setSearchParams({ view: String(i + 1) }, { replace: true });
  const close = useCallback(
    () => setSearchParams({}, { replace: true }),
    [setSearchParams]
  );
  const step = useCallback(
    (dir) => {
      if (openIndex === null) return;
      const next = (openIndex + dir + designs.length) % designs.length;
      setSearchParams({ view: String(next + 1) }, { replace: true });
    },
    [openIndex, setSearchParams]
  );
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  return (
    <section className={`${styles.paddingX} pt-32 pb-20 min-h-screen max-w-7xl mx-auto`}>
      <Link
        to="/#designs"
        className="inline-flex items-center gap-2 text-secondary hover:text-white transition-colors mb-8"
      >
        <ArrowLeft size={18} />
        Back to Designs
      </Link>

      <header className="mb-12">
        <p className={styles.sectionSubText}>Posters • Logos • Thumbnails</p>
        <h1 className={styles.sectionHeadText}>Full Gallery.</h1>
        <p className="mt-4 text-secondary text-[17px] max-w-3xl leading-[30px]">
          All {designs.length} designs in one place. Click any piece to view it
          full size, or download it directly.
        </p>
        <a
          href={MORE_WORKS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 text-white font-semibold underline decoration-white/30 underline-offset-4 hover:decoration-white transition-colors"
        >
          <FolderOpen size={18} aria-hidden="true" />
          See more works on Google Drive
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </header>

      {/* Masonry grid */}
      <div className="columns-1 xs:columns-2 md:columns-3 lg:columns-4 gap-5">
        {designs.map((design, i) => (
          <figure
            key={design.id}
            className="group relative mb-5 break-inside-avoid overflow-hidden rounded-2xl bg-tertiary border border-white/10"
          >
            <button
              type="button"
              onClick={() => open(i)}
              className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              aria-label={`View ${design.title}`}
            >
              <img
                src={design.thumb}
                alt={`${design.title} – graphic design by Sanjay Nesan J`}
                loading="lazy"
                decoding="async"
                onLoad={() => setLoaded((s) => ({ ...s, [design.id]: true }))}
                className={`w-full h-auto block transition-all duration-500 group-hover:scale-[1.04] ${
                  loaded[design.id] ? "opacity-100" : "opacity-0 min-h-[200px]"
                }`}
              />
            </button>

            {/* Hover / always-visible-on-touch actions */}
            <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3 bg-gradient-to-t from-black/85 to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity">
              <span className="text-white text-sm font-medium">{design.title}</span>
              <div className="flex gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => open(i)}
                  aria-label={`View ${design.title}`}
                  title="View"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white hover:text-black-200 text-white backdrop-blur-md transition-colors"
                >
                  <Maximize2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => downloadDesign(design)}
                  aria-label={`Download ${design.title}`}
                  title="Download"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white hover:text-black-200 text-white backdrop-blur-md transition-colors"
                >
                  <Download size={16} />
                </button>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* More works */}
      <div className="mt-16 flex flex-col items-center text-center gap-5 rounded-2xl border border-white/10 bg-tertiary/90 px-6 py-12">
        <FolderOpen size={36} className="text-white/80" aria-hidden="true" />
        <div>
          <h2 className="text-white text-2xl sm:text-3xl font-bold">
            Want to see more?
          </h2>
          <p className="mt-2 text-secondary max-w-xl">
            This is a selection. The complete collection of my work is on
            Google Drive.
          </p>
        </div>
        <a
          href={MORE_WORKS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="gridMotion-cta"
        >
          Show More Works
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>

      {openIndex !== null && (
        <Lightbox index={openIndex} onClose={close} onPrev={prev} onNext={next} />
      )}
    </section>
  );
};

export default DesignGallery;
