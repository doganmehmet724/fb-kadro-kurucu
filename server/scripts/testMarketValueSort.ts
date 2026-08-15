import axios from 'axios';
import { rankPlayersForSlot } from '../../src/config/positionFitEngine.js';

async function testMarketValueSort() {
  console.log('====================================================');
  console.log('🔄 TESTING LIVE MARKET VALUE SORTING API & RANKING');
  console.log('====================================================\n');

  try {
    const res = await axios.get('http://localhost:3001/api/squad');
    const players = res.data.players;

    console.log(`✅ Received ${players.length} players from live API.`);

    const sampleLukaku = players.find((p: any) => p.name.includes('Lukaku'));
    const sampleFedai = players.find((p: any) => p.name.includes('Fedai'));

    if (sampleLukaku) console.log(`   Romelu Lukaku: Market Value = ${sampleLukaku.marketValue} (${sampleLukaku.marketValueEur} EUR)`);
    if (sampleFedai) console.log(`   Çağrı Fedai: Market Value = ${sampleFedai.marketValue} (${sampleFedai.marketValueEur} EUR)`);

    // Test ST position ranking
    const stRanked = rankPlayersForSlot(players, 'ST');

    console.log('\n----------------------------------------------------');
    console.log('⚽ ST POSITION RANKING RESULTS (HIGHEST MARKET VALUE FIRST):');
    console.log('----------------------------------------------------');

    stRanked.slice(0, 5).forEach((item, index) => {
      console.log(`${index + 1}. ${item.player.name.padEnd(20)} | Pos: ${item.player.primaryPosition.padEnd(3)} | MV: ${(item.player.marketValue || 'N/A').padEnd(10)} | EUR: ${item.player.marketValueEur || 0}`);
    });

    console.log('====================================================');
  } catch (err: any) {
    console.error(`❌ Test error: ${err.message}`);
  }
}

testMarketValueSort();
