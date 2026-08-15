import axios from 'axios';

async function inspectTransfermarktPositions() {
  console.log('====================================================');
  console.log('🔬 INSPECTING TRANSFERMARKT PLAYER POSITIONS HTML');
  console.log('====================================================\n');

  try {
    const url = 'https://www.transfermarkt.com/fenerbahce/kader/verein/36';
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000
    });

    const html = res.data;
    
    // In Transfermarkt squad HTML, each player row <tr> has two sub-rows inside <table class="inline-table">:
    // Row 1: Player image + Player Name
    // Row 2: Position string (e.g. <td>Goalkeeper</td>, <td>Centre-Back</td>, <td>Left-Back</td>, <td>Defensive Midfield</td>, <td>Attacking Midfield</td>, <td>Right Winger</td>, <td>Centre-Forward</td>)

    const rowRegex = /<tr class="(odd|even)"[\s\S]*?<\/tr>/g;
    let match;

    const parsedResults: { name: string; id: string; rawPosition: string }[] = [];

    while ((match = rowRegex.exec(html)) !== null) {
      const rowHtml = match[0];

      // Extract ID and Name
      const playerLinkMatch = /<a href="\/[^\/]+\/profil\/spieler\/(\d+)"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml);
      if (!playerLinkMatch) continue;

      const id = playerLinkMatch[1];
      let name = playerLinkMatch[2].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();

      // Extract Position string from second <tr> inside inline-table
      // Pattern: <table class="inline-table">[\s\S]*?<tr>[\s\S]*?<\/tr>\s*<tr>\s*<td>\s*([^<]+)\s*<\/td>
      const inlineTableMatch = /<table class="inline-table">[\s\S]*?<\/tr>\s*<tr>\s*<td>\s*([^<]+)\s*<\/td>/i.exec(rowHtml);
      let rawPosition = inlineTableMatch ? inlineTableMatch[1].trim() : 'UNKNOWN';

      if (!rawPosition || rawPosition === 'UNKNOWN') {
        // Fallback search inside rowHtml for position keywords
        const posCellMatch = /<td>\s*(Goalkeeper|Centre-Back|Left-Back|Right-Back|Defensive Midfield|Central Midfield|Attacking Midfield|Left Winger|Right Winger|Second Striker|Centre-Forward)\s*<\/td>/i.exec(rowHtml);
        if (posCellMatch) {
          rawPosition = posCellMatch[1].trim();
        }
      }

      if (name && !parsedResults.some(p => p.id === id)) {
        parsedResults.push({ name, id, rawPosition });
      }
    }

    console.log(`✅ Parsed Positions for ${parsedResults.length} Real Transfermarkt Players:\n`);
    parsedResults.forEach((p, idx) => {
      console.log(`${idx + 1}. [ID: ${p.id}] ${p.name.padEnd(25)} -> Raw Position: "${p.rawPosition}"`);
    });

  } catch (err: any) {
    console.error(`❌ Inspection Error: ${err.message}`);
  }
}

inspectTransfermarktPositions();
