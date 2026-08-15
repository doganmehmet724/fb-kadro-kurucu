export interface CacheTTLConfig {
  squadTtlMs: number;
  injuriesTtlMs: number;
  fixturesTtlMs: number;
  lineupTtlMs: number;
}

export const BASE_CACHE_CONFIG: CacheTTLConfig = {
  squadTtlMs: 12 * 60 * 60 * 1000,      // 12 saat (Kadro verisi)
  injuriesTtlMs: 2 * 60 * 60 * 1000,    // 2 saat (Sakatlık/Ceza)
  fixturesTtlMs: 6 * 60 * 60 * 1000,    // 6 saat (Gelecek maç fikstürü)
  lineupTtlMs: 1 * 60 * 60 * 1000,      // 1 saat (Maç kadroları)
};

export const MATCHDAY_CACHE_CONFIG: CacheTTLConfig = {
  squadTtlMs: 4 * 60 * 60 * 1000,       // 4 saat
  injuriesTtlMs: 30 * 60 * 1000,        // 30 dakika (Sakatlık/Ceza)
  fixturesTtlMs: 1 * 60 * 60 * 1000,     // 1 saat
  lineupTtlMs: 15 * 60 * 1000,          // 15 dakika
};

export const KICKOFF_NEAR_CACHE_CONFIG: CacheTTLConfig = {
  squadTtlMs: 2 * 60 * 60 * 1000,       // 2 saat
  injuriesTtlMs: 15 * 60 * 1000,        // 15 dakika
  fixturesTtlMs: 30 * 60 * 1000,        // 30 dakika
  lineupTtlMs: 5 * 60 * 1000,           // 5 dakika
};

/**
 * Maç tarihine ne kadar yakın olunduğuna göre dinamik cache süresi döner
 */
export function getActiveCacheConfig(nextMatchDateIso?: string): CacheTTLConfig {
  if (!nextMatchDateIso) return BASE_CACHE_CONFIG;

  const matchTime = new Date(nextMatchDateIso).getTime();
  const now = Date.now();
  const diffHours = (matchTime - now) / (1000 * 60 * 60);

  if (diffHours >= 0 && diffHours <= 3) {
    return KICKOFF_NEAR_CACHE_CONFIG;
  }
  if (diffHours >= 0 && diffHours <= 24) {
    return MATCHDAY_CACHE_CONFIG;
  }

  return BASE_CACHE_CONFIG;
}
