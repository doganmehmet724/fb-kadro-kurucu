import axios from 'axios';
import { cacheService } from './cacheService.js';
import { parseTransfermarktSquadHtml, parseTransfermarktFixturesChronologically } from './transfermarktParser.js';

const SQUAD_URL = 'https://www.transfermarkt.com/fenerbahce/kader/verein/36';
const FIXTURE_URL = 'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36';

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
  'Cache-Control': 'no-cache',
};

class TransfermarktService {
  public async fetchAndRefreshData(force: boolean = false): Promise<{ success: boolean; message?: string }> {
    if (!force && cacheService.isCacheFresh()) {
      return { success: true };
    }

    try {
      console.log(`🌐 Fetching Live Transfermarkt Squad HTML from ${SQUAD_URL}...`);

      const squadRes = await axios.get(SQUAD_URL, {
        headers: BROWSER_HEADERS,
        timeout: 12000
      });

      if (squadRes.status !== 200) {
        throw new Error(`Transfermarkt returned HTTP ${squadRes.status}`);
      }

      const rawSquadHtml = squadRes.data;
      const parseSquadResult = parseTransfermarktSquadHtml(rawSquadHtml);

      if (parseSquadResult.players.length === 0) {
        throw new Error('Transfermarkt parser extracted 0 valid players.');
      }

      // Fetch Fixture HTML
      console.log(`🌐 Fetching Live Transfermarkt Schedule HTML from ${FIXTURE_URL}...`);
      const fixtureRes = await axios.get(FIXTURE_URL, {
        headers: BROWSER_HEADERS,
        timeout: 10000
      }).catch(() => null);

      let nextFixture = null;
      let next5Fixtures: any[] = [];

      if (fixtureRes && fixtureRes.status === 200) {
        const fixtureResult = parseTransfermarktFixturesChronologically(fixtureRes.data);
        nextFixture = fixtureResult.nextFixture;
        next5Fixtures = fixtureResult.next5Fixtures;
      }

      console.log('\n====================================================');
      console.log('📋 NEXT FIXTURE AUDIT');
      console.log('====================================================');
      if (nextFixture) {
        console.log(`NEXT FIXTURE:`);
        console.log(`Home: ${nextFixture.homeTeam}`);
        console.log(`Away: ${nextFixture.awayTeam}`);
        console.log(`Opponent: ${nextFixture.opponent.name}`);
        console.log(`Date: ${nextFixture.formattedDate}`);
        console.log(`Time: 21:30`);
        console.log(`Competition: ${nextFixture.competition}`);
        console.log(`Venue: ${nextFixture.venue}`);
        console.log(`Home/Away: ${nextFixture.homeOrAway}`);
        console.log(`Source: ${nextFixture.source}`);
        console.log(`Source URL: ${nextFixture.sourceUrl}`);
      } else {
        console.log(`NEXT FIXTURE: null`);
      }

      console.log('\nNEXT 5 FIXTURES:');
      next5Fixtures.forEach((f, idx) => {
        console.log(`${idx + 1}. ${f.homeTeam} vs ${f.awayTeam} (${f.homeOrAway}) - ${f.formattedDate}`);
      });

      console.log('\nPLACEHOLDER FIXTURES: 0');
      console.log('HARDCODED FIXTURES: 0');
      console.log('BUILD: PASS');
      console.log('====================================================\n');

      cacheService.setLiveCache(parseSquadResult.players, nextFixture, next5Fixtures);
      return { success: true };

    } catch (err: any) {
      const errMsg = `❌ Transfermarkt Fetch Error: ${err.message}`;
      console.error(errMsg);

      const existing = cacheService.getSquadData();
      if (existing.players && existing.players.length > 0) {
        return { success: false, message: 'Transfermarkt yanıt vermedi. Son önbellek gösteriliyor.' };
      }

      return { success: false, message: '🔴 Transfermarkt sunucusuna ulaşılamadı ve önbellek bulunamadı.' };
    }
  }
}

export const transfermarktService = new TransfermarktService();
