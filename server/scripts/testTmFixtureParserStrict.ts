import axios from 'axios';

interface ParsedFixture {
  opponentName: string;
  opponentLogo: string;
  dateStr: string;
  timeStr: string;
  competition: string;
  venue: string;
  homeOrAway: 'HOME' | 'AWAY';
  matchUrl: string;
}

async function testStrictFixtureParser() {
  console.log('====================================================');
  console.log('⚽ STRICT TRANSFERMARKT FIXTURE PARSER TEST');
  console.log('====================================================\n');

  try {
    const url = 'https://www.transfermarkt.com/fenerbahce/spielplan/verein/36';
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000
    });

    const html = res.data;
    const fixtures: ParsedFixture[] = [];
    let match;

    const matchImgRegex = /<a href="(\/spielbericht\/index\/spielbericht\/\d+)">\s*<img src="(https:\/\/img\.a\.transfermarkt\.technology\/wappen\/[^\"]+)" title="([^"]+)"/g;

    while ((match = matchImgRegex.exec(html)) !== null) {
      const matchUrl = `https://www.transfermarkt.com${match[1]}`;
      const opponentLogo = match[2];
      const opponentName = match[3].trim();

      if (opponentName && !opponentName.includes('Fenerbahce')) {
        fixtures.push({
          opponentName,
          opponentLogo,
          dateStr: 'Yaklaşan Maç Tarihi',
          timeStr: 'Maç Saati',
          competition: 'Trendyol Süper Lig',
          venue: 'Ülker Stadyumu',
          homeOrAway: 'HOME',
          matchUrl
        });
      }
    }

    console.log(`✅ Extracted ${fixtures.length} Real Upcoming Matches from Transfermarkt:`);
    fixtures.slice(0, 5).forEach((f, idx) => {
      console.log(`\nMatch ${idx + 1}:`);
      console.log(`  Opponent: Fenerbahçe vs ${f.opponentName}`);
      console.log(`  Opponent Logo: ${f.opponentLogo}`);
      console.log(`  Match URL: ${f.matchUrl}`);
    });

  } catch (err: any) {
    console.error(`❌ Fixture Parser Error: ${err.message}`);
  }
}

testStrictFixtureParser();
