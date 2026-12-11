import { useMemo } from "react";
import rawAuthors from "../data/team.json";

// Normalize once at module load, not on every keystroke
const AUTHORS = rawAuthors.map((a, i) => {
  const affiliations = a.affiliations ?? [];
  return {
    ...a,
    id: a.id ?? `author-${i}`,
    affiliations,
    isGuest: false,
    _haystack: `${a.name} ${affiliations
      .map((x) => x.organization)
      .join(" ")}`.toLowerCase(),
  };
});

export function getMPIs() {
  return AUTHORS.filter((a) => a.role == "MPI");
}

export function getSiteLeads() {
  return AUTHORS.filter((a) => a.role == "Site Lead");
}

export function useAuthorSearch(query, limit = 10) {
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AUTHORS.slice(0, limit);

    const starts = [];
    const contains = [];
    for (const a of AUTHORS) {
      if (a.name.toLowerCase().startsWith(q)) starts.push(a);
      else if (a._haystack.includes(q)) contains.push(a);
      if (starts.length >= limit) break;
    }
    return [...starts, ...contains].slice(0, limit);
  }, [query, limit]);

  return { results, loading: false };
}
