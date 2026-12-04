import { memo, useEffect, useRef, useState } from "react";
import movies from "../data/movies.json";
import { observeActivity } from "../utils/visibleActivity.js";
import { useWatched } from "../hooks/useWatched.js";

function isUpcoming(item) {
  if (!item.releaseDate) return false;
  return new Date(item.releaseDate).getTime() > Date.now();
}

// Keep the complete list and duplicate it only for seamless looping.
const track = [...movies, ...movies];

const MarqueeCard = memo(function MarqueeCard({ item, hidden, watched }) {
  const upcoming = isUpcoming(item);
  return (
              <div
                aria-hidden={hidden}
                className={`marquee-card group relative rounded-2xl overflow-hidden border transition-colors ${
                  watched ? "border-accent/60" : "border-white/10 hover:border-accent/50"
                }`}
              >
                <img
                  src={item.poster}
                  alt={hidden ? "" : item.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                {upcoming && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">Coming Soon</span>
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <span
                    className={`inline-block ${
                      item.type === "series" ? "bg-steel" : "bg-accent"
                    } text-white text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full`}
                  >
                    {item.type === "series" ? "Series" : "Movie"}
                  </span>
                  <h3 className="font-display text-lg text-white leading-none mt-1.5">{item.title}</h3>
                </div>
              </div>
  );
});

export default function RoadToDoomsday() {
  const { watchedMap } = useWatched();
  const viewportRef = useRef(null);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => observeActivity(viewportRef.current, setActive), []);

  return (
    <section id="road-to-doomsday" className="scroll-mt-24 py-16 border-t border-white/5 overflow-hidden">
      <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-center mb-8 px-4">
        ROAD TO <span className="text-accent">DOOMSDAY</span>
      </h2>

      <div className="flex justify-center mb-4 motion-reduce:hidden">
        <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}
          className="text-xs font-bold uppercase tracking-wide px-3 py-2 rounded-full border border-white/15 text-muted hover:text-white">
          {paused ? "Resume animation" : "Pause animation"}
        </button>
      </div>
      <div ref={viewportRef} className="marquee-viewport" data-active={active && !paused}
        tabIndex={0} role="region" aria-label="Road to Doomsday poster carousel">
        <div className="marquee-track">
          {track.map((item, i) => (
            <MarqueeCard key={item.id + "-" + i} item={item}
              hidden={i >= movies.length} watched={!!watchedMap[item.id]} />
          ))}
        </div>
      </div>

      <style>{`
        .marquee-viewport {
          width: 100%;
          overflow: hidden;
          -webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
          mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
        }
        .marquee-track {
          display: flex;
          gap: 1.5rem;
          width: max-content;
          padding: 0 1.5rem;
          animation: marquee-scroll 150s linear infinite;
          animation-play-state: paused;
        }
        .marquee-viewport[data-active="true"]:not(:hover):not(:focus-within) .marquee-track {
          animation-play-state: running;
        }
        .marquee-card {
          flex: 0 0 auto;
          width: 220px;
          aspect-ratio: 3 / 4;
          content-visibility: auto;
          contain: paint;
        }
        @media (min-width: 640px) {
          .marquee-card {
            width: 260px;
          }
        }
        @keyframes marquee-scroll {
          from { transform: translateX(-50%); }
          to { transform: translateX(0%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-viewport { overflow-x: auto; mask-image: none; -webkit-mask-image: none; }
          .marquee-track { animation: none; }
          .marquee-card[aria-hidden="true"] { display: none; }
        }
      `}</style>
    </section>
  );
}