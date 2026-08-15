import axios from 'axios';

async function testCleanRegex() {
  const url = 'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
    }
  });

  const html = res.data;
  
  // Look for opponent links like:
  // href="/genclerbirligi-ankara/startseite/verein/820/saison_id/2026">Gençlerbirliği</a>
  const regex = /href="\/[^\/]+\/startseite\/verein\/(\d+)[^"]*">([^<]+)<\/a>/g;

  let m;
  const opponents: { id: string; name: string }[] = [];
  while ((m = regex.exec(html)) !== null) {
    const id = m[1];
    const name = m[2].trim();
    if (name && !name.includes('Fenerbahçe') && !opponents.some(o => o.id === id)) {
      opponents.push({ id, name });
    }
  }

  console.log(`✅ Extracted ${opponents.length} Opponents in Schedule Order:`);
  opponents.slice(0, 10).forEach((o, i) => {
    console.log(`${i + 1}. [ID: ${o.id}] ${o.name} (Logo: https://img.a.transfermarkt.technology/wappen/profil/${o.id}.png)`);
  });
}

testCleanRegex();
