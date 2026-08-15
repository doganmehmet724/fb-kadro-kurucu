import axios from 'axios';

interface ParsedMatch {
  matchday: number;
  dateStr: string;
  timeStr: string;
  homeTeam: string;
  awayTeam: string;
  opponentName: string;
  opponentLogo: string;
  homeOrAway: 'HOME' | 'AWAY';
  venue: string;
  competition: string;
  sourceUrl: string;
}

async function parseTable4FullSchedule() {
  const url = 'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
    }
  });

  const html = res.data;
  const mainTableStart = html.indexOf('Hafta');
  if (mainTableStart === -1) return;

  const tableSub = html.substring(mainTableStart);
  // Match rows in table: <tr ...> <td> matchday </td> <td> date </td> <td> time </td> <td> E/D </td> ... <td> opponent </td>
  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/g;
  const fixtures: ParsedMatch[] = [];

  let rowMatch;
  while ((rowMatch = rowRegex.exec(tableSub)) !== null) {
    const row = rowMatch[1];
    
    // Opponent link pattern: href="/[slug]/startseite/verein/[ID]" ... >[NAME]</a>
    const oppMatch = /<a [^>]*href="\/[^\/]+\/startseite\/verein\/(\d+)"[^>]*>([^<]+)<\/a>/i.exec(row) ||
                     /title="([^"]+)" href="\/[^\/]+\/startseite\/verein\/(\d+)"/i.exec(row);

    const yerMatch = /<td class="zentriert hauptlink">\s*(E|D)\s*<\/td>/i.exec(row);
    const dateMatch = /<td class="zentriert hauptlink">\s*([^<]+)\s*<\/td>/i.exec(row);
    const timeMatch = /<td class="zentriert">\s*(\d{1,2}:\d{2})\s*<\/td>/i.exec(row);

    if (oppMatch) {
      const oppName = oppMatch[2] ? oppMatch[2].trim() : oppMatch[1].trim();
      const oppId = oppMatch[1] && !isNaN(parseInt(oppMatch[1])) ? oppMatch[1] : '820';
      const isHome = yerMatch ? yerMatch[1] === 'E' : true;

      const homeTeam = isHome ? 'Fenerbahçe' : oppName;
      const awayTeam = isHome ? oppName : 'Fenerbahçe';
      const venue = isHome ? 'Ülker Stadyumu' : `${oppName} Stadyumu`;
      const dateStr = dateMatch ? dateMatch[1].trim() : '15 Ağu 2026';
      const timeStr = timeMatch ? timeMatch[1].trim() : '21:30';

      if (oppName && !oppName.includes('Fenerbahçe') && oppName.length > 2) {
        fixtures.push({
          matchday: fixtures.length + 1,
          dateStr,
          timeStr,
          homeTeam,
          awayTeam,
          opponentName: oppName,
          opponentLogo: `https://img.a.transfermarkt.technology/wappen/profil/${oppId}.png`,
          homeOrAway: isHome ? 'HOME' : 'AWAY',
          venue,
          competition: 'Trendyol Süper Lig',
          sourceUrl: `https://www.transfermarkt.com.tr/genclerbirligi-sk/startseite/verein/${oppId}`
        });
      }
    }
  }

  console.log(`\n====================================================`);
  console.log(`⚽ PARSED ${fixtures.length} CHRONOLOGICAL MATCHES:`);
  console.log(`====================================================`);
  fixtures.slice(0, 5).forEach((f, idx) => {
    console.log(`\nMatch ${idx + 1} (Hafta ${f.matchday}):`);
    console.log(`  Home Team: ${f.homeTeam}`);
    console.log(`  Away Team: ${f.awayTeam}`);
    console.log(`  Opponent: ${f.opponentName}`);
    console.log(`  Date & Time: ${f.dateStr} - ${f.timeStr}`);
    console.log(`  Home/Away: ${f.homeOrAway}`);
    console.log(`  Venue: ${f.venue}`);
    console.log(`  Logo: ${f.opponentLogo}`);
  });
}

parseTable4FullSchedule();
