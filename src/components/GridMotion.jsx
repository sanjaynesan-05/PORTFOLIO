import { useEffect, useRef, useState } from "react";
import "./GridMotion.css";

const GridMotion = ({
  items = [],
  gradientColor = "black",
  title = "Design Showcase",
  subtitle = "Posters • Logos • Thumbnails",
  action = null,
}) => {
  const gridRef = useRef(null);
  const rowRefs = useRef([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false); // load tile images only when near view

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile((prev) => (prev === mobile ? prev : mobile));
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Only run the moving-rows animation while the section is on screen.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const totalItems = isMobile ? 15 : 28;
  const columns = isMobile ? 5 : 7;
  const rows = Math.ceil(totalItems / columns);

  const displayItems = [
    ...items,
    ...Array(Math.max(0, totalItems - items.length)).fill(null),
  ].slice(0, totalItems);

  const isImage = (content) =>
    typeof content === "string" &&
    (content.startsWith("http") ||
      content.startsWith("data:") ||
      content.includes("/assets/"));

  return (
    <div
      className={`noscroll loading ${inView ? "" : "gridMotion-paused"}`}
      ref={gridRef}
    >
      <section
        className="intro"
        style={{
          background: `radial-gradient(circle, ${gradientColor} 0%, transparent 100%)`,
        }}
      >
        {/* Header */}
        <div className="gridMotion-header">
          <h1 className="gridMotion-title">{title}</h1>
          <p className="gridMotion-subtitle">{subtitle}</p>
        </div>

        {/* Desktop Animated Grid */}
        {!isMobile ? (
          <div className="gridMotion-container">
            {[...Array(rows)].map((_, rowIndex) => (
              <div
                key={rowIndex}
                className={`row ${
                  rowIndex % 2 === 0 ? "scroll-left" : "scroll-right"
                }`}
                ref={(el) => (rowRefs.current[rowIndex] = el)}
                style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
              >
                {[...Array(columns)].map((_, colIndex) => {
                  const index = rowIndex * columns + colIndex;
                  const content = displayItems[index];

                  return (
                    <div key={colIndex} className="row__item">
                      <div className="tile-inner">
                        {isImage(content) ? (
                          <div
                            className="tile-img"
                            style={
                              seen
                                ? { backgroundImage: `url(${content})` }
                                : undefined
                            }
                          />
                        ) : (
                          <div className="tile-content">
                            {content ?? "•"}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          // Mobile Static Grid
          <div className="mobile-static-grid">
            {displayItems.map((content, i) => (
              <div className="mobile-tile" key={i}>
                <div className="tile-inner">
                  {isImage(content) ? (
                    <div
                      className="tile-img"
                      style={
                        seen ? { backgroundImage: `url(${content})` } : undefined
                      }
                    />
                  ) : (
                    <div className="tile-content">{content ?? "•"}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {action && <div className="gridMotion-action">{action}</div>}

        <div className="fullview" />
      </section>
    </div>
  );
};

export default GridMotion;
