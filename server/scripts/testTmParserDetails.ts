import axios from 'axios';

async function parseTransfermarktFenerbahce() {
  console.log('📡 Parsing Transfermarkt (https://www.transfermarkt.com/fenerbahce/kader/verein/36)...');
  const res = await axios.get('https://www.transfermarkt.com/fenerbahce/kader/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;

  // Extract inline JSON or player links
  // Transfermarkt renders player links like: <a href="/player-slug/profil/spieler/12345" title="Player Name">
  const playerLinkRegex = /<a href="\/[^\/]+\/profil\/spieler\/(\d+)"[^>]*title="([^"]+)"/g;
  const players = new Map<string, { id: string; name: string }>();

  let match;
  while ((match = playerLinkRegex.exec(html)) !== null) {
    const id = match[1];
    const name = match[2];
    if (name && !players.has(id)) {
      players.set(id, { id, name });
    }
  }

  console.log(`\n✅ Extracted ${players.size} Real Players from Transfermarkt HTML:`);
  Array.from(players.values()).forEach((p, i) => {
    console.log(`${i + 1}. [ID: ${p.id}] ${p.name} - Photo: https://img.a.transfermarkt.technology/portrait/header/${p.id}.jpg`);
  });
}

parseTransfermarktFenerbahce();
