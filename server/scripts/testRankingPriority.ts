import axios from 'axios';
import { rankPlayersForSlot } from '../../src/config/positionFitEngine.js';
import { PositionCategory } from '../../src/types/index.js';

async function testSlotRankings() {
  console.log('====================================================');
  console.log('🔬 TESTING SLOT RANKING PRIORITY ENGINE');
  console.log('====================================================\n');

  const res = await axios.get('http://localhost:3001/api/squad');
  const players = res.data.players;

  const testSlots: PositionCategory[] = ['ST', 'RW', 'CB', 'LB', 'AMC', 'GK'];

  for (const slot of testSlots) {
    console.log(`\n====================================================`);
    console.log(`🎯 SLOT: [${slot}] RANKED PLAYER LIST (TOP 6):`);
    console.log(`====================================================`);

    const ranked = rankPlayersForSlot(players, slot);
    ranked.slice(0, 6).forEach((item, idx) => {
      const p = item.player;
      const isPrimary = p.primaryPosition === slot ? ' [⭐ PRIMARY]' : '';
      console.log(`${idx + 1}. ${p.name.padEnd(22)} -> Primary: ${p.primaryPosition.padEnd(4)} | Fit: ${item.fitRating} Stars (${item.fitLabel})${isPrimary}`);
    });
  }
}

testSlotRankings();
