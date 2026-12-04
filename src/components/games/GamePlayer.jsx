import {useEffect,useReducer,useRef,useState} from "react";
import {useGameStats} from "../../hooks/useGameStats.js";
import {DIFFICULTIES,eligible,makeRound,roundReducer,guessPoints,fanRank,resultsText} from "../../lib/games/rules.js";

const button="min-h-11 inline-flex items-center justify-center rounded-xl px-4 py-2.5 font-bold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright disabled:opacity-40 disabled:cursor-not-allowed";
const primary=button+" bg-accent-bright text-black hover:bg-green-400";
const secondary=button+" border border-white/20 text-white bg-white/5 hover:bg-white/10";
const panel="rounded-2xl border border-white/10 bg-panel p-4 sm:p-6";
const eyebrow="text-[11px] uppercase tracking-widest font-bold text-accent-bright";
const number=n=>new Intl.NumberFormat("en-US").format(n);
const gameTitle=mode=>mode==="quiz"?"Marvel Knowledge Quiz":"Guess the Marvel Character";

function Stat({label,value}){return <div className="min-w-0 rounded-xl border border-white/10 bg-black/30 p-3"><p className="text-xs text-muted">{label}</p><p className="font-display text-3xl leading-none mt-1 text-white break-words">{value}</p></div>}
export function FanStats(){
 const {stats,storageAvailable}=useGameStats();
 return <section className={panel} aria-labelledby="fan-stats-title">
  <p className={eyebrow}>Your progression · Local only</p>
  <h2 id="fan-stats-title" className="font-display text-4xl mt-1">FAN STATS</h2>
  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-4">
   <Stat label="Total XP" value={number(stats.totalXP)}/><Stat label="Quiz best" value={number(Math.max(...Object.values(stats.quizBest)))}/><Stat label="Guess best" value={number(stats.guessBest)}/><Stat label="Rounds played" value={number(stats.roundsPlayed)}/><Stat label="Fan rank" value={fanRank(stats.totalXP)}/>
  </div>
  <p className="text-xs text-muted mt-3">XP is earned on every completed round. Rank is personal, not a global leaderboard. {!storageAvailable&&"Browser storage is unavailable; stats may not survive refresh."}</p>
 </section>
}

export default function GamePlayer({mode,bank}){
 const {stats,storageAvailable,complete}=useGameStats();
 const [difficulty,setDifficulty]=useState("recruit");
 const years=[...new Set(bank.map(q=>q.spoilerYear))].sort((a,b)=>b-a);
 const [year,setYear]=useState(years[0]);
 const [round,dispatch]=useReducer(roundReducer,null);
 const [guess,setGuess]=useState("");
 const [setupError,setSetupError]=useState("");
 const [copyState,setCopyState]=useState("");
 const heading=useRef(null),next=useRef(null),input=useRef(null),resultCopy=useRef(null),lastCompleted=useRef(null),hasStarted=useRef(false);
 const required=mode==="quiz"?DIFFICULTIES[difficulty].count:10;
 const available=eligible(bank,year,mode==="quiz"?difficulty:null).length;
 const start=()=>{
  try{
    const id=globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
    dispatch({type:"start",round:makeRound({mode,bank,year,difficulty,recent:mode==="quiz"?stats.recentQuiz:stats.recentGuess,id})});
    hasStarted.current=true;setSetupError("");setGuess("");setCopyState("");
  }catch{setSetupError("Not enough questions or characters for that year. Choose a later year.");}
 };
 useEffect(()=>{
  if(round?.status==="done"&&lastCompleted.current!==round.id){
    lastCompleted.current=round.id;complete(round);
  }
 },[round,complete]);
 useEffect(()=>{
  if(round?.status==="revealed")next.current?.focus();
  else if(round||hasStarted.current)heading.current?.focus();
 },[round?.id,round?.index,round?.status]);
 const action=(type,more={})=>dispatch({type,roundId:round.id,index:round.index,...more});
 const quit=()=>{if(!round||round.status==="done"||window.confirm("Leave this round? Only completed rounds earn XP.")){dispatch({type:"reset"});setGuess("");setCopyState("");}};
 const submitGuess=e=>{e.preventDefault();if(!guess.trim())return;action("guess",{value:guess});setGuess("");};
 const copy=async()=>{try{if(!navigator.clipboard?.writeText)throw new Error();await navigator.clipboard.writeText(resultsText(round));setCopyState("copied");}catch{setCopyState("fallback");}};
 useEffect(()=>{if(copyState==="fallback"){resultCopy.current?.focus();resultCopy.current?.select();}},[copyState]);
 const statsNote=!storageAvailable?<p role="status" className="text-xs text-amber-200">Storage unavailable. Scores work in this session only.</p>:null;
 if(!round)return <section className={panel}>
  <p className={eyebrow}>Mission briefing</p>
  <h2 ref={heading} tabIndex={-1} className="font-display text-4xl mt-1 outline-none">{gameTitle(mode)}</h2>
  <p className="mt-2 text-sm text-muted leading-relaxed">{mode==="quiz"?"Choose your challenge. Four choices, one answer. Earn 100 XP per correct answer and 25 extra XP from your third consecutive correct answer onward.":"Identify ten distinct film characters. Five progressive clues and three wrong attempts per character. Earlier solves earn more XP."}</p>
  <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-950/20 p-3 text-sm text-amber-100"><strong>Spoiler notice.</strong> Questions and clues may reveal details from released movies. Choose the latest release year you are comfortable with. Year filtering does not check your watched list.</div>
  {mode==="quiz"&&<fieldset className="mt-5"><legend className="font-bold text-sm mb-3">Difficulty</legend><div className="grid gap-2 sm:grid-cols-3">
   {Object.entries(DIFFICULTIES).map(([id,d])=><label key={id} className={"cursor-pointer rounded-xl border p-3 flex items-start gap-3 "+(difficulty===id?"border-accent-bright bg-accent/10":"border-white/15 bg-black/30")}><input type="radio" name="quiz-difficulty" value={id} checked={difficulty===id} onChange={()=>setDifficulty(id)} className="mt-1 accent-green-500"/><span><strong className="block text-white">{d.label}</strong><span className="text-xs text-muted">{d.description} · {d.count} questions</span></span></label>)}
  </div></fieldset>}
  <label htmlFor="game-year" className="block mt-5 mb-2 text-sm font-bold">Include films released through</label>
  <select id="game-year" value={year} onChange={e=>setYear(Number(e.target.value))} className="w-full sm:max-w-xs min-h-11 rounded-xl bg-black border border-white/20 p-2 text-white focus-visible:outline focus-visible:outline-accent-bright">
   {years.map(y=><option key={y} value={y}>{y} and earlier{y===years[0]?" (full bank)":""}</option>)}
  </select>
  <p className="mt-2 text-xs text-muted" role="status">{available} eligible {mode==="quiz"?"questions":"characters"} · {required} needed.</p>
  {available<required&&<p className="mt-2 text-sm text-amber-200">Choose a later year{mode==="quiz"?" or a different difficulty":""} to play a full round.</p>}
  {setupError&&<p role="alert" className="mt-2 text-red-300">{setupError}</p>}
  <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={start} disabled={available<required} className={primary}>Start {mode==="quiz"?"quiz":"round"}</button><span className="text-xs text-muted">Unlimited play · No timer · No login</span></div>{statsNote}
 </section>;
 if(round.status==="done"){
  const best=mode==="quiz"?stats.quizBest[round.difficulty]:stats.guessBest;
  return <section className={panel}>
   <p className={eyebrow}>Mission complete</p><h2 ref={heading} tabIndex={-1} className="font-display text-5xl mt-1 outline-none">{round.correct===round.items.length?"PERFECT ROUND":"ROUND COMPLETE"}</h2>
   <p className="text-muted text-sm mt-2">Your completed round earns {number(round.score)} XP toward your local fan rank.</p>
   <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5"><Stat label="Round XP" value={number(round.score)}/><Stat label={mode==="quiz"?"Correct":"Solved"} value={round.correct+"/"+round.items.length}/><Stat label={mode==="quiz"?"Accuracy":"Clues used"} value={mode==="quiz"?Math.round(100*round.correct/round.items.length)+"%":round.review.reduce((n,r)=>n+r.clues,0)}/><Stat label="Best score" value={number(Math.max(best,round.score))}/></div>
   {mode==="quiz"&&<p className="mt-3 text-sm text-muted">Longest streak: <strong className="text-white">{round.longest}</strong></p>}
   <div className="mt-5 flex flex-wrap gap-2"><button type="button" className={primary} onClick={start}>Play again</button><button type="button" className={secondary} onClick={quit}>Change setup</button><button type="button" className={secondary} onClick={copy}>Copy results</button></div>
   <p role="status" className="mt-2 text-xs text-muted">{copyState==="copied"?"Results copied — no answers included.":copyState==="fallback"?"Select and copy the spoiler-free text below.":""}</p>
   {copyState==="fallback"&&<textarea ref={resultCopy} aria-label="Shareable results" readOnly value={resultsText(round)} rows={4} className="mt-2 w-full rounded-lg border border-white/20 bg-black p-3 text-sm"/>}
   {statsNote}
   <details className="mt-6 border-t border-white/10 pt-4"><summary className="cursor-pointer text-sm font-bold">Review answers (contains spoilers)</summary><div className="mt-3 space-y-3">{round.items.map((item,i)=>{const answer=round.review[i];return <article key={item.id} className="rounded-xl border border-white/10 bg-black/30 p-3"><p className={answer.correct?"text-green-300 text-xs font-bold":"text-amber-200 text-xs font-bold"}>{i+1}. {answer.correct?"Correct":"Not solved"} · +{answer.points} XP</p><p className="mt-1 text-sm font-bold">{mode==="quiz"?item.question:item.displayName+" · "+item.actor}</p>{mode==="quiz"&&<p className="mt-1 text-sm text-muted">Your answer: {item.options.find(o=>o.id===answer.optionId)?.label} · Correct: {item.options.find(o=>o.id===item.correctOptionId)?.label}</p>}<p className="mt-1 text-sm text-muted">{item.explanation}</p><p className="mt-2 text-xs text-muted">{item.sourceNotes}</p><a href={item.profile} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 underline text-xs text-green-300">View referenced character profile</a></article>})}</div></details>
  </section>
 }
 const item=round.items[round.index],revealed=round.status==="revealed",latest=round.review.at(-1);
 return <section className={panel}>
  <div className="flex flex-wrap justify-between items-center gap-2"><p className={eyebrow}>{mode==="quiz"?DIFFICULTIES[round.difficulty].label:"Character challenge"} · {round.index+1}/{round.items.length}</p><button className="text-xs underline text-muted min-h-11 px-2 focus-visible:outline focus-visible:outline-accent-bright" type="button" onClick={quit}>Leave round</button></div>
  <div role="progressbar" aria-label="Round progress" aria-valuemin={0} aria-valuemax={round.items.length} aria-valuenow={round.review.length} className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-accent-bright rounded-full transition-[width]" style={{width:(round.review.length/round.items.length*100)+"%"}}/></div>
  <div className="grid grid-cols-3 gap-2 mt-3"><Stat label="XP" value={number(round.score)}/><Stat label={mode==="quiz"?"Streak":"Solved"} value={mode==="quiz"?round.streak:round.correct}/><Stat label={mode==="quiz"?"Correct":"Attempts left"} value={mode==="quiz"?round.correct:Math.max(0,3-round.wrong.length)}/></div>
  {mode==="quiz"?<>
   <h2 ref={heading} tabIndex={-1} className="text-xl sm:text-2xl font-bold mt-6 leading-snug outline-none">{item.question}</h2>
   <div className="mt-4 grid gap-2" role="group" aria-label="Answer choices">{item.options.map((option,i)=>{
    const correct=revealed&&option.id===item.correctOptionId,selected=revealed&&option.id===latest.optionId;
    return <button type="button" key={option.id} disabled={revealed} onClick={()=>action("answer",{optionId:option.id})} className={"min-h-12 flex items-center gap-3 text-left rounded-xl border p-3 text-sm sm:text-base break-words focus-visible:outline focus-visible:outline-accent-bright "+(correct?"border-green-400 bg-green-950/50":selected?"border-red-400 bg-red-950/40":"border-white/15 bg-white/5 hover:bg-white/10")}><span className="shrink-0 rounded-md border border-white/15 px-2 py-1 text-xs text-muted">{String.fromCharCode(65+i)}</span><span className="flex-1">{option.label}</span>{correct&&<span className="text-xs text-green-300">Correct</span>}{selected&&!correct&&<span className="text-xs text-red-300">Your choice</span>}</button>
   })}</div>
  </>:<>
   <h2 ref={heading} tabIndex={-1} className="font-display text-4xl mt-5 outline-none">WHO AM I?</h2>
   <p className="text-sm text-muted mt-1">Film grouping: {item.scope}. For shared names, identify the specific film version.</p>
   <div className="mt-4 flex flex-wrap justify-between items-center gap-2"><p className={eyebrow}>Clue {round.clue} / 5</p><p className="text-xs font-bold text-green-300">Worth {guessPoints(round.clue)} XP</p></div>
   <ol aria-label="Revealed clues" className="space-y-2 mt-2">{item.clues.slice(0,round.clue).map((clue,i)=><li key={i} className="rounded-xl border border-white/10 bg-black/30 p-3 text-sm flex gap-3"><span className="font-mono text-accent-bright shrink-0">{i+1}.</span><span>{clue}</span></li>)}</ol>
   {!revealed&&<><form className="mt-4" onSubmit={submitGuess}><label className="block font-bold text-sm mb-2" htmlFor="guess-answer">Character name or qualified alias</label><div className="flex flex-col sm:flex-row gap-2"><input ref={input} id="guess-answer" type="text" autoComplete="off" maxLength={120} value={guess} onChange={e=>setGuess(e.target.value)} placeholder="Type your guess" className="min-w-0 flex-1 min-h-11 rounded-xl border border-white/20 bg-black px-3 text-base focus-visible:outline focus-visible:outline-accent-bright"/><button type="submit" disabled={!guess.trim()} className={primary}>Guess</button></div></form>
   <p className="mt-2 min-h-5 text-xs text-amber-200" role="status">{round.feedback??""}</p><div className="flex flex-wrap gap-2 mt-2"><button type="button" disabled={round.clue===5} className={secondary} onClick={()=>action("clue")}>Reveal next clue</button><button type="button" className={secondary} onClick={()=>action("skip")}>Skip character</button></div></>}
  </>}
  {revealed&&<div className={"mt-5 rounded-xl border p-4 "+(latest.correct?"border-green-400/30 bg-green-950/30":"border-amber-400/30 bg-amber-950/20")}>
   <div role="status"><p className="font-bold text-sm">{latest.correct?"Correct! +"+latest.points+" XP":mode==="quiz"?"Not quite — no points":latest.skipped?"Skipped — no points":"Out of guesses — no points"}</p>
   {mode==="guess"&&<p className="font-display text-3xl mt-2">{item.displayName} · {item.actor}</p>}
   <p className="text-sm mt-2 leading-relaxed">{item.explanation}</p></div>
   <p className="mt-2 text-xs text-muted">{item.sourceNotes}</p>
   <a href={item.profile} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 underline text-sm text-green-300">View referenced character profile</a>
   <button ref={next} type="button" onClick={()=>{setGuess("");action("next");}} className={primary+" w-full mt-4"}>{round.index===round.items.length-1?"See results":mode==="quiz"?"Next question":"Next character"}</button>
  </div>}
 </section>
}
