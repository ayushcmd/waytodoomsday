import React, { useEffect, useRef, useState } from "react";
import { answerMarvel } from "../data/askMarvel.js";

const STARTERS = [
  "What should I watch before Doomsday?",
  "Who plays the different versions of Spider-Man?",
  "Who are the members of Fantastic Four Earth-828?",
  "Which X-Men films feature Magneto?",
];
const MAX_TURNS = 20;
const SNAPSHOT_URL = "/api/ask-marvel/knowledge.json";

function safeHref(value) {
  if (typeof value !== "string") return null;
  if (/^\/(?:character\/[a-z0-9-]+|teams\/[a-z0-9-]+|#official-watchlist)?$/.test(value)) return value;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password && !u.port &&
      ["www.marvel.com", "marvel.com", "www.disneyplus.com", "disneyplus.com", "thewaltdisneycompany.com",
       "movies.disney.com", "press.disney.co.uk", "www.sonypictures.com", "www.20thcenturystudios.com",
       "d23.com", "en.wikipedia.org", "www.hollywoodreporter.com", "variety.com", "deadline.com"].includes(u.hostname) ? u.href : null;
  } catch { return null; }
}

export default function AskMarvelChat({ active }) {
  const [knowledge, setKnowledge] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState([]);
  const [spoilers, setSpoilers] = useState(false);
  const [answerError, setAnswerError] = useState("");
  const endRef = useRef(null);
  const composerRef = useRef(null);

  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    setLoadError(false);
    setKnowledge(null);
    // Public, read-only snapshot. No chat text, history, or credentials leave the browser.
    fetch(SNAPSHOT_URL, { signal: controller.signal, credentials: "omit", redirect: "error", headers: { Accept: "application/json" } })
      .then(response => {
        if (!response.ok) throw new Error("Knowledge unavailable");
        return response.json();
      })
      .then(data => {
        if (data.version !== 1 || !["portrayals", "universes", "teams", "films", "movies", "watchlist", "cast", "evidence"].every(key => Array.isArray(data[key]))) {
          throw new Error("Invalid knowledge snapshot");
        }
        if (!disposed) setKnowledge(data);
      })
      .catch(() => { if (!disposed) setLoadError(true); })
      .finally(() => clearTimeout(timeout));
    return () => { disposed = true; clearTimeout(timeout); controller.abort(); };
  }, [attempt]);

  useEffect(() => {
    if (active && turns.length) endRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [turns, active]);

  const send = (text) => {
    const question = text.trim();
    if (!knowledge || !question || question.length > 500 || turns.length >= MAX_TURNS) return;
    setAnswerError("");
    try {
      const answer = answerMarvel(question, knowledge, { spoilers });
      if (answer.kind === "unavailable") throw new Error("Unavailable");
      setTurns(previous => [...previous, { question, answer }].slice(0, MAX_TURNS));
      setDraft("");
    } catch {
      setDraft(question);
      setAnswerError("Unable to answer right now. Retry your question or reload the knowledge base.");
    }
  };

  const clear = () => {
    setTurns([]); setDraft(""); setAnswerError(""); setSpoilers(false);
    composerRef.current?.focus();
  };
  const ready = !!knowledge;
  const capped = turns.length >= MAX_TURNS;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-3 py-1 border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 text-[11px] leading-tight text-muted">
            <span className="font-semibold text-accent-bright">Local knowledge mode</span>
            <span className="block sm:inline"> · Live AI off</span>
          </p>
          <button type="button" onClick={clear} className="shrink-0 min-h-9 px-2 text-xs text-neutral-300 underline underline-offset-2 focus-visible:outline focus-visible:outline-accent-bright">Clear chat</button>
        </div>
        <label className="flex items-center gap-2 min-h-8 text-xs text-neutral-300 cursor-pointer">
          <input type="checkbox" checked={spoilers} onChange={e => setSpoilers(e.target.checked)} className="accent-green-400 h-4 w-4 shrink-0" />
          Allow released-film spoilers
        </label>
      </div>
      <div role="log" aria-live="polite" aria-relevant="additions" aria-label="Marvel chat conversation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain space-y-3 px-3 py-2 text-sm [scrollbar-color:#52525b_transparent] [scrollbar-width:thin]">
        {!ready && !loadError && <p role="status" className="text-muted">Loading the Marvel knowledge base…</p>}
        {loadError && (
          <div role="alert" className="rounded-lg border border-red-400/30 bg-red-950/20 p-3 text-red-200">
            Marvel answers are temporarily unavailable. Website Enquiry still works.
            <button type="button" onClick={() => setAttempt(n => n + 1)} className="block mt-2 underline text-sm">Retry loading</button>
          </div>
        )}
        {!turns.length && ready && (
          <div className="space-y-2">
            <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-neutral-200">
              Ask about characters, teams, movies or the Doomsday watchlist. Answers use the site's reviewed Marvel records, not live news.
            </p>
            {STARTERS.map(question => (
              <button key={question} type="button" onClick={() => send(question)}
                className="block min-h-10 w-full rounded-lg border border-accent-bright/25 px-3 py-2 text-left text-xs text-neutral-200 hover:bg-accent-bright/10 focus-visible:outline focus-visible:outline-accent-bright">
                {question}
              </button>
            ))}
          </div>
        )}
        {turns.map((turn, index) => (
          <div key={index} className="space-y-2">
            <div className="ml-5 rounded-xl bg-emerald-950/70 border border-emerald-500/25 p-3 break-words whitespace-pre-wrap text-white">
              <span className="block text-[10px] text-emerald-300 font-semibold mb-1">You</span>{turn.question}
            </div>
            <div className="mr-3 rounded-xl bg-white/5 border border-white/10 p-3 break-words text-neutral-200">
              <span className="block text-[10px] text-accent-bright font-semibold mb-1">Ask Marvel · Local</span>
              <p className="whitespace-pre-wrap leading-relaxed">{turn.answer.text}</p>
              {!!turn.answer.sources.length && (
                <div className="border-t border-white/10 mt-3 pt-2 space-y-1">
                  <p className="text-[10px] uppercase tracking-wide text-muted">Sources</p>
                  {turn.answer.sources.map(source => {
                    const href = safeHref(source.url);
                    return href ? <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="block text-xs text-emerald-300 underline underline-offset-2 break-words">{source.label}</a> : null;
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
        {answerError && <p role="alert" className="text-xs text-red-300">{answerError}</p>}
        <div ref={endRef} aria-hidden="true" />
      </div>
      <form onSubmit={event => { event.preventDefault(); send(draft); }}
        className="border-t border-white/10 px-3 py-2 bg-[#16161b] shrink-0">
        {capped && <p role="status" className="text-xs text-muted mb-2">Session limit reached. Clear chat to ask more questions.</p>}
        <label className="sr-only" htmlFor="ask-marvel-question">Marvel question</label>
        <div className="flex items-end gap-2">
          <textarea ref={composerRef} id="ask-marvel-question" rows={2} maxLength={500} value={draft}
            onChange={event => { setDraft(event.target.value); setAnswerError(""); }}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault(); send(draft);
              }
            }}
            disabled={!ready || capped} placeholder="Ask a Marvel question…"
            className="min-w-0 flex-1 resize-none rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-base sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-accent-bright disabled:opacity-60" />
          <button type="submit" disabled={!ready || capped || !draft.trim()}
            className="min-h-11 px-3 rounded-lg bg-accent-bright text-black text-xs font-bold disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright">{answerError ? "Retry" : "Send"}</button>
        </div>
        <p className="text-[10px] text-muted mt-1 leading-snug">Chat stays on this device. Lists may imply spoilers. <a className="underline" href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy</a></p>
      </form>
    </div>
  );
}
