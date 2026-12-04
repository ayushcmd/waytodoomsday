import { memo, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { observeActivity } from "../utils/visibleActivity.js";

// Edit this to the real target release date/time when known.
const TARGET_DATE = new Date("December 18, 2026 11:30:00");

function getTimeParts(target) {
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

const Unit = memo(function Unit({ value, label, reducedMotion }) {
  const display = String(value ?? "--").padStart(2, "0");
  return (
    <div className="flex flex-col items-center min-w-[3.25rem] sm:min-w-[4rem]">
      <div className="relative h-8 sm:h-12 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            initial={reducedMotion ? false : { y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 1 } : { y: 20, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.25, ease: "easeOut" }}
            className="block font-mono text-2xl sm:text-4xl font-bold text-green-500 tabular-nums"
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-[10px] sm:text-xs uppercase tracking-widest text-muted mt-1">
        {label}
      </span>
    </div>
  );
});

export default function CountdownTimer() {
  // Static Astro HTML and the first client render must agree, regardless
  // of how long ago the page was built. Calculate the live value on entry.
  const [parts, setParts] = useState(undefined);
  const timerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const finished = parts === null;

  useEffect(() => {
    if (finished) return;
    let timer;
    const stop = () => { clearInterval(timer); timer = undefined; };
    const tick = () => {
      const next = getTimeParts(TARGET_DATE);
      setParts(next);
      if (!next) stop();
      return next;
    };
    const dispose = observeActivity(timerRef.current, active => {
      stop();
      if (active && tick()) timer = setInterval(tick, 1000);
    }, { respectMotion: false });
    return () => { dispose(); stop(); };
  }, [finished]);

  if (finished) {
    return (
      <div className="text-green-500 font-display text-3xl tracking-wide">
        NOW IN THEATERS
      </div>
    );
  }

  return (
    <div
      ref={timerRef}
      className="flex items-center gap-4 sm:gap-6 px-5 py-4 sm:px-8 sm:py-5 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm shadow-lg shadow-black/30"
      aria-label="Countdown to release"
    >
      <Unit value={parts?.days} label="Days" reducedMotion={reducedMotion} />
      <span className="text-green-500/40 text-2xl -mt-4">:</span>
      <Unit value={parts?.hours} label="Hrs" reducedMotion={reducedMotion} />
      <span className="text-green-500/40 text-2xl -mt-4">:</span>
      <Unit value={parts?.minutes} label="Min" reducedMotion={reducedMotion} />
      <span className="text-green-500/40 text-2xl -mt-4">:</span>
      <Unit value={parts?.seconds} label="Sec" reducedMotion={reducedMotion} />
    </div>
  );
}