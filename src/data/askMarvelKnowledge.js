// Build-time only: do not import from browser components. Only projected fields reach the static JSON endpoint.
import portrayals from "./encyclopedia/portrayals.json" with { type: "json" };
import universes from "./encyclopedia/universes.json" with { type: "json" };
import teams from "./encyclopedia/teams.json" with { type: "json" };
import films from "./encyclopedia/films.json" with { type: "json" };
import movies from "./movies.json" with { type: "json" };
import cast from "./doomsdayCast.json" with { type: "json" };
import candidates from "./doomsdayCandidates.json" with { type: "json" };
import { COLLECTION, WATCHLIST_SOURCE } from "./officialWatchlist.js";

export function buildKnowledge({portrayals,universes,teams,films,movies,cast,candidates,collection,watchlistSource}) {
  const approvedHosts=new Set(["www.marvel.com","marvel.com","www.disneyplus.com","disneyplus.com","thewaltdisneycompany.com","movies.disney.com","press.disney.co.uk","www.sonypictures.com","www.20thcenturystudios.com","d23.com","en.wikipedia.org","www.hollywoodreporter.com","variety.com","deadline.com"]);
  const safeUrl=value=>{try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&approvedHosts.has(u.hostname)?u.href:null;}catch{return null;}};
  const catalog=new Map(movies.map(m=>[m.id,{id:m.id,title:m.title,year:m.year,phase:m.phase,type:m.type}]));
  return {
    version:1,
    universes:universes.map(u=>({id:u.id,name:u.name,shortName:u.shortName,designation:u.designation})),
    portrayals:portrayals.filter(p=>p.status==="published").map(p=>({
      slug:p.slug,identityId:p.identityId,name:p.name,realName:p.realName,aliases:p.aliases??[],actor:p.actor,universeId:p.universeId,role:p.role,
      filmDebut:p.filmDebut?{title:p.filmDebut.title,year:p.filmDebut.year,filmId:p.filmDebut.filmId}:null,
      appearances:(p.appearances??[]).map(a=>({title:a.title,year:a.year,filmId:a.filmId,type:a.type})),
      memberships:(p.teamMemberships??[]).map(m=>({teamId:m.teamId,type:m.type??"member"})),
      powers:(p.powers??[]).filter(x=>typeof x==="string"),spoilerBio:typeof p.spoilerBio==="string"?p.spoilerBio:""
    })),
    teams:teams.map(t=>({id:t.id,slug:t.slug,name:t.name,universeId:t.universeId,category:t.category})),
    films:films.map(f=>({id:f.id,title:f.title,year:f.releaseYear,universeId:f.universeId,isMcu:f.isMcu})),
    movies:[...catalog.values()],
    watchlist:collection.map(c=>({id:c.id,title:c.title??catalog.get(c.id)?.title,year:c.year??catalog.get(c.id)?.year,note:c.note??null,universe:c.universe??null})).filter(c=>c.title),
    watchlistSource:safeUrl(watchlistSource),
    cast:cast.filter(c=>c.status==="officially-confirmed").map(c=>({name:c.characterName,actor:c.actorName,aliases:c.aliases??[],date:c.verifiedAt,sourceUrl:safeUrl(c.sourceUrl)})),
    evidence:candidates.map(c=>({name:c.characterName,actor:c.actorName,status:c.researchStatus,date:c.verifiedAt,sourceUrl:safeUrl(c.sourceUrl)}))
  };
}

export const getAskMarvelKnowledge = () => buildKnowledge({portrayals,universes,teams,films,movies,cast,candidates,collection:COLLECTION,watchlistSource:WATCHLIST_SOURCE});
