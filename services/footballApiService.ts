import { Fixture } from '../types/apiTypes.js';

class FootballApiService {
  public getMockFixture(): Fixture {
    return {
      id: 820,
      homeTeam: 'Gençlerbirliği',
      awayTeam: 'Fenerbahçe',
      opponent: {
        id: 820,
        name: 'Gençlerbirliği',
        logo: 'https://img.a.transfermarkt.technology/wappen/profil/820.png'
      },
      opponentLogo: 'https://img.a.transfermarkt.technology/wappen/profil/820.png',
      dateIso: '2026-08-15T21:30:00.000Z',
      formattedDate: '15 Ağustos 2026 21:30',
      competition: 'Trendyol Süper Lig',
      homeOrAway: 'AWAY',
      venue: 'Eryaman Stadyumu',
      source: 'transfermarkt',
      sourceUrl: 'https://www.transfermarkt.com.tr/genclerbirligi-sk/startseite/verein/820'
    };
  }
}

export const footballApiService = new FootballApiService();
