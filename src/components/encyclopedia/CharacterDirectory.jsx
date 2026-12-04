import { useState, useEffect, useMemo, useId } from "react";
import CharacterCard from "./CharacterCard.jsx";
import {
  PORTRAYALS,
  UNIVERSES,
  TEAMS,
  DEBUT_YEARS,
  DIRECTORY_DEFAULTS,
  normalizeDirectoryFilters,
  readDirectoryFilters,
  formatDirectoryFilters,
  searchAndFilterPortrayals,
} from "../../data/encyclopedia/index.js";

const universeCounts = new Map(UNIVERSES.map(u => [u.id, PORTRAYALS.filter(p => p.universeId === u.id).length]));

export default function CharacterDirectory() {
  const searchInputId = useId();

  // Keep server and initial client markup identical; restore URL filters after mount.
  const [filters, setFilters] = useState(DIRECTORY_DEFAULTS);
  const { query, universe, team, role, debutYear, membership, sort } = filters;
  const roleId = useId();
  const teamId = useId();
  const yearId = useId();
  const membershipId = useId();
  const sortId = useId();

  useEffect(() => {
    const restore = () => setFilters(readDirectoryFilters(window.location.search));
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const updateFilters = (changes, push = true) => {
    const next = normalizeDirectoryFilters({ ...filters, ...changes });
    setFilters(next);
    const params = formatDirectoryFilters(next, window.location.search);
    const nextUrl = window.location.pathname + (params ? "?" + params : "") + window.location.hash;
    if (nextUrl === window.location.pathname + window.location.search + window.location.hash) return;
    // Preserve any unrelated history state. The URL remains the source of truth on Back/Forward.
    if (push) window.history.pushState(window.history.state, "", nextUrl);
    else window.history.replaceState(window.history.state, "", nextUrl);
  };

  const handleQueryChange = (value) => updateFilters({ query: value }, false);
  const handleUniverseChange = (value) => updateFilters({ universe: value });
  const handleRoleChange = (value) => updateFilters({ role: value });
  const handleTeamChange = (value) => updateFilters({ team: value });
  const handleSortChange = (value) => updateFilters({ sort: value });
  const handleReset = () => updateFilters(DIRECTORY_DEFAULTS);

  const filteredCharacters = useMemo(() => searchAndFilterPortrayals(filters), [filters]);
  const isFiltered = Object.keys(DIRECTORY_DEFAULTS).some(key => filters[key] !== DIRECTORY_DEFAULTS[key]);

  return (
    <div className="w-full">
      {/* Controls Container */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5 sm:p-7 shadow-xl shadow-black/40 mb-10">
        {/* Search input bar */}
        <div className="relative w-full">
          <label htmlFor={searchInputId} className="sr-only">
            Search Marvel characters
          </label>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted">
            <svg
              className="w-5 h-5 text-muted"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            id={searchInputId}
            type="search"
            maxLength={200}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search by character, real name, actor, movie, or team..."
            className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-black/60 border border-white/15 text-white placeholder-muted text-sm sm:text-base focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted hover:text-white"
            >
              <span className="w-5 h-5 flex items-center justify-center rounded-full bg-white/10 text-xs">
                ✕
              </span>
            </button>
          )}
        </div>

        {/* Universe Quick Filter Tabs */}
        <div className="mt-6">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-2.5">
            Cinematic Continuities
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => handleUniverseChange("all")}
              aria-pressed={universe === "all"}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                universe === "all"
                  ? "bg-accent text-white shadow-sm"
                  : "bg-white/5 text-muted hover:text-white hover:bg-white/10"
              }`}
            >
              All Multiverses ({PORTRAYALS.length})
            </button>
            {UNIVERSES.map((u) => {
              const count = universeCounts.get(u.id) ?? 0;
              if (count === 0) return null;
              const isActive = universe === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleUniverseChange(u.id)}
                  aria-pressed={isActive}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-accent text-white shadow-sm"
                      : "bg-white/5 text-muted hover:text-white hover:bg-white/10"
                  }`}
                >
                  {u.shortName} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filters Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-4 border-t border-white/5">
          {/* Role Filter */}
          <div>
            <label htmlFor={roleId} className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
              Character Role
            </label>
            <select
              id={roleId}
              value={role}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-accent"
            >
              <option value="all">All Roles</option>
              <option value="hero">Heroes</option>
              <option value="villain">Villains</option>
              <option value="anti-hero">Anti-Heroes</option>
              <option value="supporting">Supporting</option>
            </select>
          </div>

          {/* Team Filter */}
          <div>
            <label htmlFor={teamId} className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
              Team / Organization
            </label>
            <select
              id={teamId}
              value={team}
              onChange={(e) => handleTeamChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-accent"
            >
              <option value="all">All Groups</option>
              {TEAMS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.category})
                </option>
              ))}
            </select>
          </div>

          {/* Film debut year (not release year of every appearance) */}
          <div>
            <label htmlFor={yearId} className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
              Film Debut Year
            </label>
            <select id={yearId} value={debutYear} onChange={e => updateFilters({ debutYear: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-accent">
              <option value="all">All Years</option>
              {DEBUT_YEARS.map(year => <option key={year} value={year}>{year}</option>)}
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label htmlFor={sortId} className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
              Sort Order
            </label>
            <select
              id={sortId}
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-accent"
            >
              <option value="debut-asc">Film Debut (Oldest First)</option>
              <option value="debut-desc">Film Debut (Newest First)</option>
              <option value="name-asc">Name (A to Z)</option>
              <option value="name-desc">Name (Z to A)</option>
            </select>
          </div>
        </div>

        {team !== "all" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label htmlFor={membershipId} className="text-xs font-semibold text-muted">Affiliation type</label>
            <select id={membershipId} value={membership} onChange={e => updateFilters({ membership: e.target.value })}
              className="max-w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-accent">
              <option value="all">All recorded affiliations</option>
              <option value="members">Members / former members</option>
              <option value="allies">Allies / collaborators</option>
            </select>
          </div>
        )}

        {/* Results Bar / Reset */}
        <div className="mt-5 pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-muted" role="status" aria-live="polite">
            Showing <span className="text-white font-bold">{filteredCharacters.length}</span> of{" "}
            <span className="text-white font-semibold">{PORTRAYALS.length}</span> verified portrayals
            {universe !== "all" && (
              <span>
                {" "}
                in <span className="text-accent-bright">{UNIVERSES.find((u) => u.id === universe)?.name}</span>
              </span>
            )}
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-accent-bright hover:text-white font-medium transition-colors"
            >
              <span>✕</span> Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Grid or Empty State */}
      {filteredCharacters.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {filteredCharacters.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 rounded-3xl border border-white/10 bg-white/[0.02]">
          <div className="w-16 h-16 mx-auto rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-muted mb-4 text-2xl">
            🔍
          </div>
          <h3 className="font-display text-3xl text-white">No Characters Found</h3>
          <p className="text-sm text-muted mt-2 max-w-md mx-auto">
            We couldn't find any verified character portrayals matching your search criteria.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center text-xs font-bold uppercase tracking-wide px-5 py-2.5 rounded-full bg-accent text-white hover:bg-accent-bright transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
