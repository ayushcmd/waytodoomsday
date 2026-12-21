import { useEffect, useRef, useState } from "react";
import { observeActivity } from "../utils/visibleActivity.js";

// Target release date for Avengers: Secret Wars
const SECRET_WARS_TARGET = new Date("December 17, 2027 00:00:00");

function getTimeRemaining(target) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function TimerBox({ value, label, pad = 2 }) {
  const display = value === undefined ? "--" : String(value).padStart(pad, "0");
  return (
    <div className="flex flex-col items-center min-w-[3.1rem] sm:min-w-[3.85rem] px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-black/55 border border-white/15 backdrop-blur-sm">
      <span className="font-mono text-lg sm:text-2xl font-bold text-white tabular-nums leading-none drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
        {display}
      </span>
      <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-white/75 mt-1 leading-none">
        {label}
      </span>
    </div>
  );
}

export default function SecretWarsCountdown() {
  // Match static Astro HTML and first client render; compute live value in effect.
  const [time, setTime] = useState(undefined);
  const cardRef = useRef(null);
  const finished = time === null;

  useEffect(() => {
    if (finished) return;
    let timer;
    const stop = () => {
      clearInterval(timer);
      timer = undefined;
    };
    const tick = () => {
      const next = getTimeRemaining(SECRET_WARS_TARGET);
      setTime(next);
      if (!next) stop();
      return next;
    };
    const dispose = observeActivity(
      cardRef.current,
      (active) => {
        stop();
        if (active && tick()) timer = setInterval(tick, 1000);
      },
      { respectMotion: false }
    );
    return () => {
      dispose();
      stop();
    };
  }, [finished]);

  return (
    <div
      ref={cardRef}
      className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-sky-400/25 shadow-xl shadow-black/50"
      aria-label="Countdown to Avengers: Secret Wars"
    >
      {/* Background comic art scaled slightly to hide the grey panel edges */}
      <img
        src="/banner/secret-wars.jpg"
        alt="Iron Man vs Doctor Doom"
        className="absolute inset-0 w-full h-full object-cover object-center scale-110 select-none pointer-events-none"
      />

      {/* Center-weighted dark scrim so text is crisp while both heroes stay visible */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,10,16,0.7) 0%, rgba(5,10,16,0.8) 55%, rgba(5,10,16,0.88) 100%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(14,165,233,0.14) 0%, transparent 68%)",
        }}
      />

      {/* Subtle accent top edge echoing Iron Man (red/gold) → cosmos (blue) → Doom (green) */}
      <div
        className="absolute top-0 inset-x-0 h-[2px] pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, rgba(239,68,68,0.75) 0%, rgba(250,204,21,0.75) 18%, rgba(56,189,248,0.85) 50%, rgba(34,197,94,0.85) 100%)",
        }}
      />

      <div className="relative z-10 px-4 py-4 sm:px-5 sm:py-4 flex flex-col items-center lg:items-start gap-3">
        <div className="w-full flex items-center justify-between gap-2 text-[10px] sm:text-xs uppercase tracking-widest">
          <span className="text-sky-300/95 font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            Next in the MCU
          </span>
          <span className="px-2 py-0.5 rounded-full bg-black/50 border border-white/15 text-white/80 font-mono text-[10px]">
            Dec 17, 2027
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl tracking-wider text-white leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          AVENGERS: <span className="text-accent-bright">SECRET WARS</span>
        </h2>

        {finished ? (
          <p className="font-display text-xl sm:text-2xl tracking-wider text-accent-bright drop-shadow-[0_2px_8px_rgba(34,197,94,0.4)]">
            NOW IN THEATERS
          </p>
        ) : (
          <div className="flex items-center justify-center lg:justify-start gap-1.5 sm:gap-2">
            <TimerBox value={time?.days} label="Days" pad={3} />
            <span className="text-white/50 font-mono text-base sm:text-xl -mt-3 select-none">:</span>
            <TimerBox value={time?.hours} label="Hrs" />
            <span className="text-white/50 font-mono text-base sm:text-xl -mt-3 select-none">:</span>
            <TimerBox value={time?.minutes} label="Min" />
            <span className="text-white/50 font-mono text-base sm:text-xl -mt-3 select-none">:</span>
            <TimerBox value={time?.seconds} label="Sec" />
          </div>
        )}
      </div>
    </div>
  );
}
