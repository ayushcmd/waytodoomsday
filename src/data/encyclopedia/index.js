import universesData from "./universes.json" with { type: "json" };
import filmsData from "./films.json" with { type: "json" };
import identitiesData from "./identities.json" with { type: "json" };
import teamsData from "./teams.json" with { type: "json" };
import portrayalsData from "./portrayals.json" with { type: "json" };
import portraitsData from "./portraits.json" with { type: "json" };
import { getActorPortraitUrl, TMDB_PROFILE_SIZE } from "../tmdb.js";

export const UNIVERSES = universesData;
export const FILMS = filmsData;
export const IDENTITIES = identitiesData;
export const TEAMS = teamsData;
export const PORTRAYALS = portrayalsData.filter((p) => p.status === "published");
export const ACTOR_PORTRAITS = portraitsData;

const portraitByPortrayalSlug = new Map();
for (const entry of ACTOR_PORTRAITS) {
  for (const slug of entry.portrayalSlugs ?? []) {
    portraitByPortrayalSlug.set(slug, entry);
  }
}

export function getPortrayalPortraitEntry(portrayalOrSlug) {
  const slug = typeof portrayalOrSlug === "string" ? portrayalOrSlug : portrayalOrSlug?.slug;
  return slug ? portraitByPortrayalSlug.get(slug) || null : null;
}

export function getPortrayalPortraitUrl(portrayalOrSlug, size = TMDB_PROFILE_SIZE, now = new Date()) {
  const entry = getPortrayalPortraitEntry(portrayalOrSlug);
  return entry ? getActorPortraitUrl(entry, now, size) : null;
}

const universesById = new Map(UNIVERSES.map((u) => [u.id, u]));
const filmsById = new Map(FILMS.map((f) => [f.id, f]));
const identitiesById = new Map(IDENTITIES.map((i) => [i.id, i]));
const teamsById = new Map(TEAMS.map((t) => [t.id, t]));
const teamsBySlug = new Map(TEAMS.map((t) => [t.slug, t]));
const portrayalsBySlug = new Map(PORTRAYALS.map((p) => [p.slug, p]));
const portrayalsById = new Map(PORTRAYALS.map((p) => [p.id, p]));

export function getUniverseById(id) {
  return universesById.get(id) || null;
}

export function getFilmById(id) {
  return filmsById.get(id) || null;
}

export function getIdentityById(id) {
  return identitiesById.get(id) || null;
}

export function getTeamById(id) {
  return teamsById.get(id) || null;
}

export function getTeamBySlug(slug) {
  return teamsBySlug.get(slug) || teamsById.get(slug) || null;
}

export function getPortrayalBySlug(slug) {
  return portrayalsBySlug.get(slug) || null;
}

export function getPortrayalById(id) {
  return portrayalsById.get(id) || null;
}

export function getPortrayalsByIdentity(identityId) {
  return PORTRAYALS.filter((p) => p.identityId === identityId);
}

export function getAlternatePortrayals(slug) {
  const current = getPortrayalBySlug(slug);
  if (!current || !current.identityId) return [];
  return PORTRAYALS.filter((p) => p.identityId === current.identityId && p.slug !== slug);
}

export function isTeamMember(membership) {
  if (!membership) return false;
  return membership.type === "member" || membership.type === "former-member" || !membership.type;
}

export function isTeamAlly(membership) {
  if (!membership) return false;
  return membership.type === "ally" || membership.type === "collaborator";
}

export function getTeamMembers(teamId) {
  return PORTRAYALS.filter((p) =>
    Array.isArray(p.teamMemberships) &&
    p.teamMemberships.some((m) => m.teamId === teamId && isTeamMember(m))
  );
}

export function getTeamAllies(teamId) {
  return PORTRAYALS.filter((p) =>
    Array.isArray(p.teamMemberships) &&
    p.teamMemberships.some((m) => m.teamId === teamId && isTeamAlly(m))
  );
}

// Use the same validated filter contract for the directory, links and regression tests.
export const DEBUT_YEARS = [...new Set(PORTRAYALS.map(p => p.filmDebut?.year).filter(Number.isInteger))].sort((a, b) => b - a);
export const DIRECTORY_DEFAULTS = Object.freeze({
  query: "", universe: "all", team: "all", role: "all",
  debutYear: "all", membership: "all", sort: "debut-asc",
});

export function normalizeDirectoryFilters(input = {}) {
  const oneOf = (value, allowed, fallback) => allowed.includes(value) ? value : fallback;
  const team = oneOf(input.team, ["all", ...TEAMS.map(t => t.id)], "all");
  return {
    query: typeof input.query === "string" ? input.query.slice(0, 200) : "",
    universe: oneOf(input.universe, ["all", ...UNIVERSES.map(u => u.id)], "all"),
    team,
    role: oneOf(input.role, ["all", "hero", "villain", "anti-hero", "supporting"], "all"),
    debutYear: oneOf(String(input.debutYear ?? "all"), ["all", ...DEBUT_YEARS.map(String)], "all"),
    membership: team === "all" ? "all" : oneOf(input.membership, ["all", "members", "allies"], "all"),
    sort: oneOf(input.sort, ["debut-asc", "debut-desc", "name-asc", "name-desc"], "debut-asc"),
  };
}

const FILTER_PARAMS = {
  query: "q", universe: "universe", team: "team", role: "role",
  debutYear: "debut", membership: "membership", sort: "sort",
};

export function readDirectoryFilters(search = "") {
  const params = new URLSearchParams(search);
  return normalizeDirectoryFilters(Object.fromEntries(
    Object.entries(FILTER_PARAMS).map(([key, param]) => [key, params.get(param)])
  ));
}

export function formatDirectoryFilters(input = {}, existingSearch = "") {
  const filters = normalizeDirectoryFilters(input);
  const params = new URLSearchParams(existingSearch);
  for (const [key, param] of Object.entries(FILTER_PARAMS)) {
    params.delete(param);
    const value = key === "query" ? filters[key].trim() : filters[key];
    if (value !== DIRECTORY_DEFAULTS[key]) params.set(param, value);
  }
  return params.toString();
}

const normalizeSearchText = (value) => String(value ?? "")
  .normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const searchIndex = new Map(PORTRAYALS.map(p => [p.id, [
  p.name, p.realName, p.actor, ...(p.aliases ?? []),
  ...(p.appearances ?? []).map(a => a.title),
  ...(p.teamMemberships ?? []).map(m => getTeamById(m.teamId)?.name),
  getUniverseById(p.universeId)?.name, getUniverseById(p.universeId)?.shortName,
].filter(Boolean).map(normalizeSearchText)]));

export function searchAndFilterPortrayals(input = {}) {
  const { query, universe, team, role, debutYear, membership, sort } = normalizeDirectoryFilters(input);
  const cleanQuery = normalizeSearchText(query);
  const words = cleanQuery.split(" ").filter(Boolean);
  const filtered = PORTRAYALS.filter(item => {
    if (universe !== "all" && item.universeId !== universe) return false;
    if (role !== "all" && item.role !== role) return false;
    if (debutYear !== "all" && String(item.filmDebut?.year) !== debutYear) return false;
    if (team !== "all" && !(item.teamMemberships ?? []).some(m =>
      m.teamId === team && (membership === "members" ? isTeamMember(m) :
        membership === "allies" ? isTeamAlly(m) : isTeamMember(m) || isTeamAlly(m))
    )) return false;
    if (words.length) {
      const fields = searchIndex.get(item.id) ?? [];
      if (!words.every(word => fields.some(field => field.includes(word)))) return false;
    }
    return true;
  });
  const nameOrder = (a, b) => a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug);
  return filtered.sort((a, b) => {
    if (sort === "name-asc") return nameOrder(a, b);
    if (sort === "name-desc") return nameOrder(b, a);
    const delta = (a.filmDebut?.year || 0) - (b.filmDebut?.year || 0);
    return (sort === "debut-desc" ? -delta : delta) || nameOrder(a, b);
  });
}
