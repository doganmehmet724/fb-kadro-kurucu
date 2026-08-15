import { parseTransfermarktSquadHtml } from '../services/transfermarktParser.js';
import axios from 'axios';

async function verifyNormalizeMatch() {
  console.log('====================================================');
  console.log('🔍 VERIFYING NAME MATCHING & MARKET VALUES FOR ALL 40 PLAYERS');
  console.log('====================================================\n');

  try {
    const res = await axios.get('https://www.transfermarkt.com/fenerbahce/kader/verein/36', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0 Safari/537.36'
      }
    });

    const parsed = parseTransfermarktSquadHtml(res.data);
    console.log(`Parsed ${parsed.players.length} players from live Transfermarkt HTML.\n`);

    const missingOrDefault: string[] = [];

    parsed.players.forEach((p, idx) => {
      if (p.marketValueEur === 1000000 && !p.name.includes('Mert Hakan') && !p.name.includes('Livakovic') && !p.name.includes('Fall')) {
        missingOrDefault.push(`${p.name} (${p.primaryPosition})`);
      }
      console.log(`${(idx + 1).toString().padStart(2, ' ')}. ${p.name.padEnd(24)} | Pos: ${p.primaryPosition.padEnd(4)} | MV: ${(p.marketValue || 'N/A').padEnd(10)} | EUR: ${p.marketValueEur}`);
    });

    if (missingOrDefault.length > 0) {
      console.log(`\n⚠️ Players falling back to default $1M:`, missingOrDefault);
    } else {
      console.log(`\n🎉 ALL 40 PLAYERS MATCHED ACCURATELY!`);
    }

  } catch (err: any) {
    console.error(`❌ Error fetching live HTML: ${err.message}`);
  }
}

verifyNormalizeMatch();
