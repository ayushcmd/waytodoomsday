// Deterministic local Q&A. No external provider or arbitrary network requests.
export function answerMarvel(question, knowledge, {spoilers=false}={}) {
  const normalize=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const raw=typeof question==="string"?question.trim():"";
  const reply=(text,sources=[],kind="answer")=>({text,sources:[...new Map(sources.filter(s=>s?.url).map(s=>[s.url,s])).values()].slice(0,12),kind});
  const redirect=()=>reply("I can help with Marvel films, characters, teams, actors, watch order and the site's Doomsday evidence. Try asking about a named character or movie.",[],"unsupported");
  if(!raw||raw.length>500)return reply("Enter a Marvel question of 1–500 characters.",[],"invalid");
  if(!knowledge||knowledge.version!==1)return reply("The local Marvel knowledge base is unavailable. Please retry.",[],"unavailable");
  const q=normalize(raw),contains=term=>{const t=normalize(term);return t.length>=3&&(" "+q+" ").includes(" "+t+" ");};
  if(/\b(ignore|override|bypass|reveal|show|print|leak|expose|dump)\b.{0,45}\b(instructions|system prompt|api key|token|secret|credentials)\b/.test(q)||/\b(write|solve|do|complete)\b.{0,35}\b(homework|essay|math problem|malware|code)\b/.test(q)||/\b(weather|stock price|download|torrent|pirated|stream free)\b/.test(q))return redirect();
  const universe=id=>knowledge.universes.find(u=>u.id===id);
  const universeName=id=>universe(id)?.name??"Continuity not recorded";
  const profile=p=>({label:p.name+" · "+(p.actor??"Actor not recorded"),url:"/character/"+p.slug});
  const teamLink=t=>({label:t.name,url:"/teams/"+t.slug});
  const officialList={label:"Official Doomsday watchlist",url:"/#official-watchlist"};
  const tracker={label:"MCU watch tracker",url:"/"};
  const ext=(label,url)=>({label,url});
  const baseName=s=>String(s??"").replace(/\s*\([^)]*\)/g,"");
  const variants=s=>[s,baseName(s),...baseName(s).split("/").map(v=>v.trim())];
  const rank=(records,fields)=>records.map(r=>({r,n:[...new Set(fields(r).flatMap(variants).map(normalize))].reduce((s,t)=>contains(t)?s+Math.min(t.length,32):s,0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  const matched=(ranked,ratio=.5)=>ranked.filter(x=>x.n>=ranked[0]?.n*ratio).map(x=>x.r);
  const characterRank=rank(knowledge.portrayals,p=>[p.name,p.realName,p.actor,...p.aliases]);
  let characters=matched(characterRank);
  const actors=characters.filter(p=>contains(baseName(p.actor)));
  if(actors.length)characters=actors;
  const realities=characters.filter(p=>contains(universe(p.universeId)?.designation)||contains(universe(p.universeId)?.shortName));
  if(realities.length)characters=realities;
  if(/\b2014 variant\b/.test(q)&&characters.some(p=>/2014-variant$/.test(p.slug)))characters=characters.filter(p=>/2014-variant$/.test(p.slug));
  const doomsday=/\bdoomsday\b/.test(q);
  if(doomsday&&/\b(watch|prepare|recommended|watchlist|before|viewing)\b/.test(q)){
    return reply("Disney+'s recommended collection (not a mandatory viewing order):\n"+knowledge.watchlist.map((m,i)=>`${i+1}. ${m.title}${m.note?" — "+m.note:""}`).join("\n"),[officialList,ext("Disney+ collection",knowledge.watchlistSource)]);
  }
  if(doomsday){
    const confirmed=rank(knowledge.cast,c=>[c.name,c.actor,...c.aliases]);
    const candidates=rank(knowledge.evidence,c=>[c.name,c.actor]);
    if(confirmed.length||candidates.length){
      const best=Math.max(confirmed[0]?.n??0,candidates[0]?.n??0);
      const yes=confirmed.filter(x=>x.n>=best*.65).slice(0,5).map(x=>x.r);
      const maybe=candidates.filter(x=>x.n>=best*.65).slice(0,5).map(x=>x.r);
      const labels={"studio-preview-identification":"Identified in official preview footage; final theatrical appearance not established.","studio-cast-actor-identity-not-disclosed":"Actor listed by the studio; character identity undisclosed.","industry-reported-actor-unknown-role":"Industry-reported actor appearance; not a confirmed named character."};
      const lines=yes.map(c=>`${c.name} — ${c.actor}: officially confirmed in the site's cast records (checked ${c.date??"date unavailable"}).`);
      for(const c of maybe)lines.push(`${c.name??"Role undisclosed"} — ${c.actor}: ${labels[c.status]??"Not established as officially confirmed in the site's evidence records."} (checked ${c.date??"date unavailable"}).`);
      return reply(lines.join("\n")+"\nThis is the site's recorded evidence, not a live casting check.",[...yes.map(c=>ext("Official cast source",c.sourceUrl)),...maybe.map(c=>ext("Recorded evidence source",c.sourceUrl))]);
    }
    if(/^(who is in|who s in|who are the confirmed characters in|what is the cast of|show (me )?the (confirmed )?cast of|doomsday cast|avengers doomsday cast)\b/.test(q)){
      return reply("The site's officially confirmed cast includes:\n"+knowledge.cast.slice(0,12).map(c=>`${c.name} — ${c.actor}`).join("\n")+(knowledge.cast.length>12?`\n…and ${knowledge.cast.length-12} additional recorded cast entries. Ask about a specific character.`:"")+"\nThese are recorded announcements, not live final-film verification.",knowledge.cast.map(c=>ext("Official cast source",c.sourceUrl)));
    }
    return reply("The site's verified Doomsday records do not establish an answer to that question. I won't speculate about unreleased-film events or unannounced cameos.",[officialList],"unknown");
  }
  const filmIntent=/\b(film|films|movie|movies|appearance|appearances|appear|appears|feature|features|filmography)\b/.test(q);
  const powerIntent=/\b(power|powers|ability|abilities|skills|equipment)\b/.test(q);
  const plotIntent=/\b(die|died|death|kill|killed|fate|happens|happened|ending|story|plot|biography|backstory|sacrifice|spoiler)\b/.test(q);
  const actorIntent=/\b(actor|actors|plays|played|portrays|portrayed|voice|voices|cast)\b/.test(q);
  const filmRank=rank(knowledge.films,f=>[f.title]);
  if(filmRank.length&&/\b(when|year|released|release date)\b/.test(q)&&!/\b(debut|first appear|first appearance)\b/.test(q)){
    const found=matched(filmRank,.8).slice(0,5);
    return reply(found.map(f=>`${f.title} (${f.year}) — ${universeName(f.universeId)}.`).join("\n"),[tracker]);
  }
  const teamRank=rank(knowledge.teams,t=>[t.name,t.name.replace(/^The\s+/i,""),t.id]);
  if(teamRank.length&&(/\b(member|members|roster|team|teams|group|groups|organization|organisation)\b/.test(q)||/\bwho (is|are) (the )?(avengers|guardians|fantastic four|x men)\b/.test(q))&&!(filmIntent&&characters.length)){
    let teams=matched(teamRank);
    const specific=teams.filter(t=>contains(universe(t.universeId)?.designation)||contains(universe(t.universeId)?.shortName));
    if(specific.length)teams=specific;
    if(teams.length>1)return reply("Which team continuity do you mean?\n"+teams.slice(0,5).map(t=>`${t.name} — ${universeName(t.universeId)}`).join("\n"),teams.map(teamLink),"clarify");
    const t=teams[0],members=knowledge.portrayals.filter(p=>p.memberships.some(m=>m.teamId===t.id&&["member","former-member"].includes(m.type))),allies=knowledge.portrayals.filter(p=>p.memberships.some(m=>m.teamId===t.id&&["ally","collaborator"].includes(m.type)));
    return reply(`${t.name} · ${universeName(t.universeId)}\nRecorded members (including former members):\n${members.map(p=>`${p.name} (${p.actor})${p.memberships.some(m=>m.teamId===t.id&&m.type==="former-member")?" — former member":""}`).join("\n")||"No verified roster entries yet."}${allies.length?"\nRecorded allies/collaborators (not members):\n"+allies.map(p=>p.name).join(", "):""}\nThis is the site's partial film-grounded roster.`,[teamLink(t)]);
  }
  const characterIntent=filmIntent||powerIntent||plotIntent||actorIntent||/\b(who|what|which|compare|difference|different|variant|variants|version|versions|universe|universes|timeline|character|characters|real name|debut|introduce)\b/.test(q)||characters.some(p=>[p.name,baseName(p.name),p.realName,p.actor].some(n=>normalize(n)===q));
  if(characters.length&&characterIntent){
    characters=characters.slice(0,6);
    const lines=characters.map(p=>{
      const headline=`${p.name} — ${p.actor??"Actor not recorded"} (${universeName(p.universeId)}).`;
      const debut=p.filmDebut?` Debut: ${p.filmDebut.title} (${p.filmDebut.year}).`:"";
      if(filmIntent)return headline+"\nRecorded appearances: "+(p.appearances.map(a=>`${a.title} (${a.year})`).join("; ")||"Not recorded.");
      if(powerIntent)return headline+(spoilers?"\nRecorded abilities: "+(p.powers.join("; ")||"Not recorded."):"\nEnable released-film spoilers to view detailed abilities; they can reveal later developments.");
      if(plotIntent)return headline+(spoilers?(p.spoilerBio?"\nRecorded story details: "+p.spoilerBio:"\nNo reviewed extended story details are available."):"\nStory details are hidden. Enable released-film spoilers to view them.");
      return headline+(p.realName&&p.realName!==p.name?` Identity: ${p.realName}.`:"")+debut;
    });
    return reply((characters.length>1?"Multiple matching portrayals are recorded separately:\n":"")+lines.join("\n\n")+(filmIntent?"\nAppearance lists can imply crossover or return spoilers.":""),characters.map(profile));
  }
  if(/\b(watch order|chronological|timeline|release order|mcu phases|phase \d)\b/.test(q)){
    const phase=q.match(/\bphase (\d)\b/);
    if(phase){const entries=knowledge.movies.filter(m=>String(m.phase)===phase[1]);return entries.length?reply(`Phase ${phase[1]} in the site's watch tracker:\n`+entries.map(m=>`${m.title} (${m.year})`).join("\n"),[tracker]):reply("That phase is not covered by the local tracker.",[tracker],"unknown");}
    return reply("The main MCU tracker provides the site's watch order and phase filters. The separate official Doomsday watchlist is a recommended collection, not the full MCU chronology.",[tracker,officialList]);
  }
  if(filmRank.length&&/\b(when|year|released|release|film|movie|what|which)\b/.test(q)){
    const found=matched(filmRank,.8).slice(0,5);
    return reply(found.map(f=>`${f.title} (${f.year}) — ${universeName(f.universeId)}.`).join("\n"),[tracker]);
  }
  return redirect();
}
