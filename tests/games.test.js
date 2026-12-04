import test from "node:test";
import assert from "node:assert/strict";
import questions from "../src/data/games/questions.json" with {type:"json"};
import characters from "../src/data/games/characters.json" with {type:"json"};
import portrayals from "../src/data/encyclopedia/portrayals.json" with {type:"json"};
import films from "../src/data/encyclopedia/films.json" with {type:"json"};
import {DIFFICULTIES,STATS_KEY,normalizeAnswer,eligible,sampleRound,makeRound,roundReducer,quizPoints,guessPoints,matchGuess,readStats,recordRound,defaultStats,resultsText} from "../src/lib/games/rules.js";
const canonical=new Map(portrayals.map(p=>[p.id,p]));
const filmMap=new Map(films.map(f=>[f.id,f]));
const rng=()=>0.42;
const start=(mode,difficulty="recruit")=>makeRound({mode,bank:mode==="quiz"?questions:characters,year:2025,difficulty,id:"test-round",rng});
const act=(s,type,extra={})=>roundReducer(s,{type,roundId:s.id,index:s.index,...extra});
test("starter banks have valid unique IDs, source references, scope and answers",()=>{
 assert.ok(questions.length>=72);assert.ok(characters.length>=30);
 for(const bank of [questions,characters]) {
  assert.equal(new Set(bank.map(x=>x.id)).size,bank.length);
  for(const item of bank){
   const p=canonical.get(item.portrayalId);assert.ok(p&&p.status==="published",item.id);
   assert.equal(item.universe,p.universeId);
   assert.ok(item.filmIds.length&&item.sourceNotes);assert.equal(item.profile,"/character/"+p.slug);
   for(const id of item.filmIds){assert.ok(p.appearances.some(a=>a.filmId===id),item.id);assert.ok(filmMap.has(id));}
   assert.equal(item.spoilerYear,Math.max(...item.filmIds.map(id=>filmMap.get(id).releaseYear)));
  }
 }
 assert.ok(new Set(questions.map(q=>q.universe)).size>=7);
 assert.ok(new Set(characters.map(q=>q.universe)).size>=7);
 for(const q of questions){assert.ok(DIFFICULTIES[q.difficulty]);assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.id)).size,4);assert.equal(new Set(q.options.map(o=>normalizeAnswer(o.label))).size,4);assert.equal(q.options.filter(o=>o.id===q.correctOptionId).length,1);assert.ok(q.question&&q.explanation);}
 const owners=new Map();
 for(const g of characters){assert.equal(g.clues.length,5);assert.equal(new Set(g.clues).size,5);assert.ok(g.clues.every(c=>c.trim()));assert.ok(g.acceptedAnswers.length);assert.equal(g.profile,"/character/"+canonical.get(g.portrayalId).slug);for(const alias of g.acceptedAnswers){const a=normalizeAnswer(alias);assert.ok(a);assert.ok(!owners.has(a)||owners.get(a)===g.id,"Shared accepted answer: "+alias);owners.set(a,g.id);}for(const alias of g.ambiguousAnswers)assert.equal(matchGuess(g,alias),"ambiguous");}
});
test("exact round lengths, shuffled options, no duplicates and year filters",()=>{
 for(const d of Object.keys(DIFFICULTIES)){let s=start("quiz",d);assert.equal(s.items.length,DIFFICULTIES[d].count);assert.equal(new Set(s.items.map(x=>x.id)).size,s.items.length);assert.ok(s.items.every(x=>x.difficulty===d));for(const x of s.items)assert.equal(x.options.length,4);}
 const g=start("guess");assert.equal(g.items.length,10);assert.equal(new Set(g.items.map(x=>x.id)).size,10);
 assert.ok(eligible(questions,2015).every(q=>q.spoilerYear<=2015));
 assert.throws(()=>sampleRound([],10));
 const recent=characters.slice(0,10).map(x=>x.id);assert.ok(sampleRound(characters,10,recent,rng).every(x=>!recent.includes(x.id)));
});
test("quiz scoring and single submission, next and stale events",()=>{
 let s=start("quiz");for(let i=0;i<3;i++){const old=s;s=act(s,"answer",{optionId:s.items[s.index].correctOptionId});assert.equal(act(s,"answer",{optionId:"option-0"}),s);assert.equal(s.score,[100,200,325][i]);s=act(s,"next");assert.equal(roundReducer(s,{type:"next",roundId:old.id,index:old.index}),s);}
 assert.equal(quizPoints(3),125);s=act(s,"answer",{optionId:s.items[s.index].options.find(o=>o.id!==s.items[s.index].correctOptionId).id});assert.equal(s.streak,0);assert.equal(s.score,325);assert.equal(s.longest,3);
});
test("five clues, three distinct wrong guesses, ambiguity and skip",()=>{
 let s=start("guess");s=act(s,"clue");assert.equal(s.clue,2);for(let i=0;i<6;i++)s=act(s,"clue");assert.equal(s.clue,5);assert.equal(guessPoints(5),100);s=act(s,"guess",{value:s.items[s.index].acceptedAnswers[0]});assert.equal(s.score,100);assert.equal(s.status,"revealed");
 s=act(s,"next");s=act(s,"guess",{value:"invalid"});s=act(s,"guess",{value:"INVALID!"});assert.equal(s.wrong.length,1);s=act(s,"guess",{value:"another wrong"});s=act(s,"guess",{value:"third wrong"});assert.equal(s.status,"revealed");assert.equal(s.score,100);s=act(s,"next");s=act(s,"skip");assert.equal(s.review.at(-1).points,0);assert.equal(s.review.at(-1).skipped,true);
 const spider=characters.find(x=>x.id==="guess-spider-man-tobey-maguire");assert.equal(matchGuess(spider,"Spider-Man"),"ambiguous");assert.equal(matchGuess(spider,"  Raimi Spider-Man! "),"correct");assert.equal(matchGuess(spider,"MCU Spider-Man"),"wrong");assert.equal(normalizeAnswer("T’Challa"),"tchalla");
});
test("completed rounds persist once; malformed storage and share text",()=>{
 assert.equal(STATS_KEY,"waytodoomsday:games:v1");assert.deepEqual(readStats({getItem(){throw Error();}}),defaultStats());assert.deepEqual(readStats({getItem:()=>"broken"}),defaultStats());
 let s=start("quiz");while(s.status!=="done"){s=act(s,"answer",{optionId:s.items[s.index].correctOptionId});s=act(s,"next");}
 assert.equal(s.score,1200);const stats=recordRound(defaultStats(),s);assert.equal(stats.totalXP,1200);assert.equal(stats.roundsPlayed,1);assert.deepEqual(recordRound(stats,s),stats);assert.equal(stats.quizBest.recruit,1200);assert.ok(!resultsText(s).includes(s.items[0].question));
 assert.equal(recordRound(defaultStats(),start("guess")).roundsPlayed,0);
});

test("replay prioritizes older entries when every item has been seen",()=>{
 const recent=characters.map(x=>x.id);
 const round=sampleRound(characters,10,recent,rng);
 assert.ok(round.every(x=>recent.slice(-10).includes(x.id)));
 assert.deepEqual([1,2,3,4,5].map(guessPoints),[500,400,300,200,100]);
});
test("a full guessing round awards XP once and has a spoiler-free share",()=>{
 let s=start("guess");
 while(s.status!=="done"){s=act(s,"guess",{value:s.items[s.index].acceptedAnswers[0]});s=act(s,"next");}
 assert.equal(s.score,5000);assert.equal(s.correct,10);
 const stats=recordRound(defaultStats(),s);assert.equal(stats.guessBest,5000);assert.equal(stats.totalXP,5000);assert.equal(stats.roundsPlayed,1);assert.deepEqual(recordRound(stats,s),stats);
 assert.ok(!resultsText(s).includes(s.items[0].actor));
});
