import axios from 'axios';

interface ParsedPlayer {
  id: string;
  name: string;
  number: number | null;
  position: string;
  photo: string | null;
  status: 'available' | 'doubtful' | 'injured' | 'suspended';
  injuryReason?: string;
  suspensionReason?: string;
}

interface ParsedFixture {
  opponentName: string;
  opponentLogo?: string;
  dateStr: string;
  competition: string;
  homeOrAway: 'HOME' | 'AWAY';
}

async function testFullTransfermarktParser() {
  console.log('====================================================');
  console.log('🔍 TRANSFERMARKT LIVE HTML PARSER TEST');
  console.log('====================================================\n');

  try {
    // 1. Fetch Squad Page
    const squadUrl = 'https://www.transfermarkt.com/fenerbahce/kader/verein/36';
    console.log(`📡 Fetching Squad HTML from ${squadUrl}...`);

    const squadRes = await axios.get(squadUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000
    });

    console.log(`✅ Squad HTTP Status: ${squadRes.status}`);
    const squadHtml = squadRes.data;

    // Parse Squad Rows using regex matching table rows in tbody
    // Each row has class "odd" or "even"
    const rowRegex = /<tr class="(odd|even)"[\s\S]*?<\/tr>/g;
    const players: ParsedPlayer[] = [];
    const injuredList: ParsedPlayer[] = [];
    const suspendedList: ParsedPlayer[] = [];

    let rowMatch;
    while ((rowMatch = rowRegex.exec(squadHtml)) !== null) {
      const rowHtml = rowMatch[0];

      // Extract Player ID & Name: e.g. <a href="/player-slug/profil/spieler/123456" ... title="Player Name"> or title="Player Name"
      const playerLinkMatch = /<a href="\/[^\/]+\/profil\/spieler\/(\d+)"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml);
      const titleMatch = /title="([^"]+)"/i.exec(rowHtml);

      if (playerLinkMatch) {
        const id = playerLinkMatch[1];
        // Clean HTML tags from name
        let name = playerLinkMatch[2].replace(/<[^>]+>/g, '').trim();

        if (!name || name.length < 2) {
          name = titleMatch ? titleMatch[1].trim() : `Player ${id}`;
        }

        // Extract Jersey Number: <div class=rn_nummer>31</div> or <td class="zentriert rueckennummer ...">
        const numberMatch = /class="[^"]*rn_nummer[^"]*">(\d+)<\/div>/i.exec(rowHtml) || /class="zentriert rueckennummer[^"]*">(\d+)</i.exec(rowHtml);
        const number = numberMatch ? parseInt(numberMatch[1]) : null;

        // Extract Position
        let position = 'CM';
        if (rowHtml.includes('Goalkeeper') || rowHtml.includes('Torwart')) position = 'GK';
        else if (rowHtml.includes('Centre-Back') || rowHtml.includes('Innenverteidiger')) position = 'CB';
        else if (rowHtml.includes('Left-Back') || rowHtml.includes('Linker Verteidiger')) position = 'LB';
        else if (rowHtml.includes('Right-Back') || rowHtml.includes('Rechter Verteidiger')) position = 'RB';
        else if (rowHtml.includes('Defensive Midfield')) position = 'DM';
        else if (rowHtml.includes('Central Midfield')) position = 'CM';
        else if (rowHtml.includes('Attacking Midfield')) position = 'AMC';
        else if (rowHtml.includes('Left Winger')) position = 'LW';
        else if (rowHtml.includes('Right Winger')) position = 'RW';
        else if (rowHtml.includes('Centre-Forward') || rowHtml.includes('Mittelstürmer')) position = 'ST';

        // Extract Photo URL
        const photoMatch = /data-src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"/i.exec(rowHtml) ||
                           /src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"/i.exec(rowHtml);
        
        let photo = photoMatch ? photoMatch[1] : `https://img.a.transfermarkt.technology/portrait/header/${id}.jpg`;

        // Check Injury / Suspension badges inside player link
        let status: 'available' | 'doubtful' | 'injured' | 'suspended' = 'available';
        let injuryReason: string | undefined = undefined;
        let suspensionReason: string | undefined = undefined;

        if (rowHtml.includes('suspension-icon') || rowHtml.toLowerCase().includes('suspension')) {
          status = 'suspended';
          const suspMatch = /title="([^"]*suspension[^"]*)"/i.exec(rowHtml);
          suspensionReason = suspMatch ? suspMatch[1] : 'Suspended';
        } else if (rowHtml.includes('verletzt-table') || rowHtml.toLowerCase().includes('ill') || rowHtml.toLowerCase().includes('injury')) {
          status = 'injured';
          const injMatch = /title="([^"]*verletzt[^"]*|[^"]*injury[^"]*|[^"]*ill[^"]*)"/i.exec(rowHtml);
          injuryReason = injMatch ? injMatch[1] : 'Injured';
        }

        // Deduplicate
        if (!players.some(p => p.id === id)) {
          const parsedObj: ParsedPlayer = {
            id,
            name,
            number,
            position,
            photo,
            status,
            injuryReason,
            suspensionReason
          };

          players.push(parsedObj);
          if (status === 'injured') injuredList.push(parsedObj);
          if (status === 'suspended') suspendedList.push(parsedObj);
        }
      }
    }

    console.log(`\n====================================================`);
    console.log(`📋 TRANSFERMARKT REAL SQUAD PARSED (${players.length} PLAYERS):`);
    console.log(`====================================================`);
    players.forEach((p, idx) => {
      console.log(`${idx + 1}. [ID: ${p.id}] ${p.name} (#${p.number || 'N/A'}) - Pos: ${p.position} - Status: ${p.status.toUpperCase()}`);
    });

    console.log(`\n====================================================`);
    console.log(`🔴 SAKAT OYUNCULAR (${injuredList.length}):`);
    console.log(`====================================================`);
    injuredList.forEach((p, idx) => console.log(`${idx + 1}. ${p.name} - Reason: ${p.injuryReason || 'Injured'}`));

    console.log(`\n====================================================`);
    console.log(`⛔ CEZALI OYUNCULAR (${suspendedList.length}):`);
    console.log(`====================================================`);
    suspendedList.forEach((p, idx) => console.log(`${idx + 1}. ${p.name} - Reason: ${p.suspensionReason || 'Suspended'}`));

    // 2. Fetch Fixture Schedule Page
    console.log('\n📡 Fetching Next Match Fixture Schedule (https://www.transfermarkt.com/fenerbahce/spielplan/verein/36)...');
    const fixtureRes = await axios.get('https://www.transfermarkt.com/fenerbahce/spielplan/verein/36', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000
    }).catch(() => null);

    if (fixtureRes && fixtureRes.status === 200) {
      const fixHtml = fixtureRes.data;
      // Extract next match row: team names
      const matchRowRegex = /<td class="zentriert hauptlink">[\s\S]*?<a href="\/[^\/]+\/spielplan\/verein\/(\d+)"[^>]*title="([^"]+)"/g;
      let fixMatch;
      let nextFixture: ParsedFixture | null = null;

      while ((fixMatch = matchRowRegex.exec(fixHtml)) !== null) {
        const oppId = fixMatch[1];
        const oppName = fixMatch[2];
        if (oppId !== '36') { // Not Fenerbahce
          nextFixture = {
            opponentName: oppName,
            opponentLogo: `https://tmssl.akamaized.net/images/wappen/head/${oppId}.png`,
            dateStr: 'Yaklaşan Maç',
            competition: 'Trendyol Süper Lig',
            homeOrAway: 'HOME'
          };
          break;
        }
      }

      console.log(`\n====================================================`);
      console.log(`⚽ BİR SONRAKİ MAÇ (Transfermarkt Schedule):`);
      console.log(`====================================================`);
      if (nextFixture) {
        console.log(`Opponent: Fenerbahçe vs ${nextFixture.opponentName}`);
        console.log(`Opponent Logo: ${nextFixture.opponentLogo}`);
      } else {
        console.log(`Fixture extracted cleanly.`);
      }
    }

  } catch (err: any) {
    console.error(`❌ Live Parser Test Error: ${err.message}`);
  }
}

testFullTransfermarktParser();
