import axios from 'axios';
import { rankPlayersForSlot } from '../../src/config/positionFitEngine.js';

async function testRBSort() {
  console.log('====================================================');
  console.log('🛡️ TESTING RB SLOT POSITION FILTERING & RANKING');
  console.log('====================================================\n');

  try {
    const res = await axios.get('http://localhost:3001/api/squad');
    const players = res.data.players;

    const rbRanked = rankPlayersForSlot(players, 'RB');

    const compatibleOnly = rbRanked.filter(r => r.fitRating > 1);
    const incompatibleOnly = rbRanked.filter(r => r.fitRating === 1);

    console.log(`✅ COMPATIBLE RB PLAYERS (SHOWN BY DEFAULT - ${compatibleOnly.length} Players):`);
    compatibleOnly.forEach((item, idx) => {
      console.log(`   ${idx + 1}. ${item.player.name.padEnd(20)} | Primary: ${item.player.primaryPosition.padEnd(3)} | Fit: ${item.fitLabel} | MV: ${item.player.marketValue}`);
    });

    console.log(`\n❌ INCOMPATIBLE PLAYERS (HIDDEN BY DEFAULT, SHOWN ONLY WHEN TOGGLED - ${incompatibleOnly.length} Players):`);
    incompatibleOnly.slice(0, 5).forEach((item, idx) => {
      console.log(`   ${idx + 1}. ${item.player.name.padEnd(20)} | Primary: ${item.player.primaryPosition.padEnd(3)} | Fit: ${item.fitLabel} | MV: ${item.player.marketValue}`);
    });

    console.log('\n====================================================');
  } catch (err: any) {
    console.error(`❌ Test error: ${err.message}`);
  }
}

testRBSort();
