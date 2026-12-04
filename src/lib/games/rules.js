export const DIFFICULTIES = Object.freeze({recruit:{label:"Recruit",count:10,description:"Easy"},avenger:{label:"Avenger",count:15,description:"Medium"},legend:{label:"Legend",count:20,description:"Hard"}});
export const GUESS_COUNT = 10;
export const MAX_GUESSES = 3;
export const MAX_CLUES = 5;
export const STATS_KEY = "waytodoomsday:games:v1";

export function normalizeAnswer(value) {
  return String(value ?? "").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/['’]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
}
export function shuffled(values, rng = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export const eligible = (bank, year, difficulty) => bank.filter(item => item.spoilerYear <= Number(year) && (!difficulty || item.difficulty === difficulty));
export function sampleRound(bank, count, recent = [], rng = Math.random) {
  const unique = [...new Map(bank.map(item => [item.id, item])).values()];
  if (unique.length < count) throw new RangeError("Not enough eligible entries");
  // Recent IDs are newest-first. Prefer unseen entries, then the oldest
  // previously seen ones, and randomize the selected round's order.
  const previous = new Map(recent.map((id,index)=>[id,index]));
  const unseen = shuffled(unique.filter(x=>!previous.has(x.id)),rng);
  const oldest = unique.filter(x=>previous.has(x.id)).sort((a,b)=>previous.get(b.id)-previous.get(a.id));
  return shuffled([...unseen,...oldest].slice(0,count),rng);
}
export function makeRound({mode,bank,year,difficulty="recruit",recent=[],id,rng=Math.random}) {
  if (!["quiz","guess"].includes(mode) || (mode === "quiz" && !DIFFICULTIES[difficulty])) throw new Error("Invalid mode");
  const count = mode === "quiz" ? DIFFICULTIES[difficulty].count : GUESS_COUNT;
  const items = sampleRound(eligible(bank,year,mode==="quiz"?difficulty:null),count,recent,rng)
    .map(item=> mode==="quiz" ? {...item,options:shuffled(item.options,rng)} : item);
  return {id,mode,difficulty,year,items,index:0,score:0,correct:0,streak:0,longest:0,clue:1,wrong:[],review:[],feedback:null,status:"playing"};
}
export function quizPoints(streak) { return 100 + (streak >= 3 ? 25 : 0); }
export function guessPoints(clue) { return clue >= 1 && clue <= MAX_CLUES ? (6-clue)*100 : 0; }
export function matchGuess(item, input) {
  const answer=normalizeAnswer(input);
  if(!answer) return "empty";
  if(item.acceptedAnswers.some(a=>normalizeAnswer(a)===answer)) return "correct";
  if((item.ambiguousAnswers??[]).some(a=>normalizeAnswer(a)===answer)) return "ambiguous";
  return "wrong";
}
function resolve(state,item,correct,points,extra) {
  const streak=correct?state.streak+1:0;
  return {...state,score:state.score+points,correct:state.correct+(correct?1:0),streak,longest:Math.max(state.longest,streak),feedback:null,status:"revealed",
    review:[...state.review,{id:item.id,correct,points,...extra}]};
}
// Every action carries the round and question index. Old events and duplicate submissions are harmless.
export function roundReducer(state, action) {
  if(action.type==="start") return action.round;
  if(action.type==="reset") return null;
  if(!state || action.roundId!==state.id || action.index!==state.index || state.status==="done") return state;
  const item=state.items[state.index];
  if(action.type==="next" && state.status==="revealed") {
    if(state.index+1===state.items.length) return {...state,status:"done"};
    return {...state,index:state.index+1,clue:1,wrong:[],feedback:null,status:"playing"};
  }
  if(state.status!=="playing") return state;
  if(state.mode==="quiz" && action.type==="answer") {
    if(!item.options.some(o=>o.id===action.optionId)) return state;
    const correct=action.optionId===item.correctOptionId;
    return resolve(state,item,correct,correct?quizPoints(state.streak+1):0,{optionId:action.optionId});
  }
  if(state.mode==="guess") {
    if(action.type==="clue") return state.clue<MAX_CLUES?{...state,clue:state.clue+1,feedback:null}:state;
    if(action.type==="skip") return resolve(state,item,false,0,{clues:state.clue,attempts:state.wrong.length,skipped:true});
    if(action.type==="guess") {
      const raw=typeof action.value==="string"?action.value.trim().slice(0,120):"";
      const match=matchGuess(item,raw),normalized=normalizeAnswer(raw);
      if(match==="empty")return state;
      if(match==="ambiguous")return {...state,feedback:"Several film versions share that name. Add the actor, film year or continuity. No attempt used."};
      if(match==="correct")return resolve(state,item,true,guessPoints(state.clue),{clues:state.clue,attempts:state.wrong.length+1});
      if(state.wrong.includes(normalized))return {...state,feedback:"You already tried that name. No additional attempt used."};
      const wrong=[...state.wrong,normalized];
      if(wrong.length>=MAX_GUESSES)return resolve({...state,wrong},item,false,0,{clues:state.clue,attempts:wrong.length,skipped:false});
      return {...state,wrong,feedback:"Not quite. Try another name or reveal another clue."};
    }
  }
  return state;
}

export function defaultStats(){return {version:1,totalXP:0,roundsPlayed:0,quizBest:{recruit:0,avenger:0,legend:0},guessBest:0,completedIds:[],recentQuiz:[],recentGuess:[]};}
const safeNumber=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
const safeIds=(values,limit)=>Array.isArray(values)?[...new Set(values.filter(x=>typeof x==="string"&&x.length>0&&x.length<=160))].slice(0,limit):[];
export function sanitizeStats(raw) {
  if(!raw || raw.version!==1)return defaultStats();
  return {version:1,totalXP:safeNumber(raw.totalXP),roundsPlayed:safeNumber(raw.roundsPlayed),
    quizBest:Object.fromEntries(Object.keys(DIFFICULTIES).map(d=>[d,safeNumber(raw.quizBest?.[d],DIFFICULTIES[d].count*125)])),
    guessBest:safeNumber(raw.guessBest,5000),completedIds:safeIds(raw.completedIds,128),
    recentQuiz:safeIds(raw.recentQuiz,60),recentGuess:safeIds(raw.recentGuess,30)};
}
export function readStats(storage) {
  try {return sanitizeStats(JSON.parse(storage?.getItem(STATS_KEY)??"null"));} catch{return defaultStats();}
}
export function recordRound(stats, round) {
  const current=sanitizeStats(stats);
  if(!round || round.status!=="done" || typeof round.id!=="string" || current.completedIds.includes(round.id))return current;
  const ids=round.items.map(x=>x.id),score=safeNumber(round.score,round.mode==="guess"?5000:2500);
  const next={...current,totalXP:Math.min(Number.MAX_SAFE_INTEGER,current.totalXP+score),roundsPlayed:Math.min(Number.MAX_SAFE_INTEGER,current.roundsPlayed+1),
    completedIds:[round.id,...current.completedIds].slice(0,128)};
  if(round.mode==="quiz"&&DIFFICULTIES[round.difficulty]) {
    next.quizBest={...current.quizBest,[round.difficulty]:Math.max(current.quizBest[round.difficulty],score)};
    next.recentQuiz=safeIds([...ids,...current.recentQuiz],60);
  } else if(round.mode==="guess") {
    next.guessBest=Math.max(current.guessBest,score);
    next.recentGuess=safeIds([...ids,...current.recentGuess],30);
  } else return current;
  return next;
}
export function fanRank(xp){return xp>=20000?"Legend":xp>=8000?"Avenger":xp>=2000?"Hero":"Recruit";}
export function resultsText(round) {
  const title=round.mode==="quiz"?"Marvel Knowledge Quiz ("+DIFFICULTIES[round.difficulty].label+")":"Guess the Marvel Character";
  return "Way to Doomsday — "+title+"\n"+round.correct+"/"+round.items.length+" "+(round.mode==="quiz"?"correct":"solved")+" · "+round.score+" XP\nPlay: https://waytodoomsdays.space/games";
}
