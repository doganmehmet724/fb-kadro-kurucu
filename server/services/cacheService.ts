import { Player, Fixture, CacheMetadata, SquadApiResponse } from '../types/apiTypes.js';

interface CacheStore {
  players: Player[];
  fixture: Fixture | null;
  next5Fixtures: Fixture[];
  metadata: CacheMetadata;
}

class CacheService {
  private store: CacheStore = {
    players: [],
    fixture: null,
    next5Fixtures: [],
    metadata: {
      status: 'NO_DATA',
      lastUpdated: new Date().toISOString(),
      lastUpdatedFormatted: new Date().toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      isStale: true,
      message: 'Veriler henüz yüklenmedi.'
    }
  };

  private ttlMs = 15 * 60 * 1000; // 15 Minutes Cache TTL

  public isCacheFresh(): boolean {
    if (this.store.metadata.status === 'NO_DATA') return false;
    const now = Date.now();
    const last = new Date(this.store.metadata.lastUpdated).getTime();
    return (now - last) < this.ttlMs;
  }

  public setLiveCache(players: Player[], fixture: Fixture | null, next5Fixtures: Fixture[] = []): void {
    const now = new Date();
    this.store = {
      players,
      fixture,
      next5Fixtures,
      metadata: {
        status: 'LIVE_API',
        lastUpdated: now.toISOString(),
        lastUpdatedFormatted: now.toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        isStale: false,
        nextMatchDateIso: fixture?.dateIso,
      }
    };
  }

  public invalidateCache(): void {
    this.store = {
      players: [],
      fixture: null,
      next5Fixtures: [],
      metadata: {
        status: 'NO_DATA',
        lastUpdated: new Date().toISOString(),
        lastUpdatedFormatted: new Date().toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        isStale: true,
        message: 'RAM önbelleği temizlendi.'
      }
    };
  }

  public getSquadData(customMessage?: string): SquadApiResponse {
    const metadata = { ...this.store.metadata };
    if (customMessage) {
      metadata.message = customMessage;
    }

    const available = this.store.players.filter(p => p.availability === 'AVAILABLE').length;
    const doubtful = this.store.players.filter(p => p.availability === 'DOUBTFUL').length;
    const injured = this.store.players.filter(p => p.availability === 'INJURED').length;
    const suspended = this.store.players.filter(p => p.availability === 'SUSPENDED').length;

    return {
      metadata,
      fixture: this.store.fixture,
      next5Fixtures: this.store.next5Fixtures,
      players: this.store.players,
      summary: {
        total: this.store.players.length,
        available,
        doubtful,
        injured,
        suspended
      }
    };
  }
}

export const cacheService = new CacheService();
