import axios from 'axios';

async function testPhotoSrcExtraction() {
  console.log('====================================================');
  console.log('📸 PARSING REAL IMAGE URLS FROM TRANSFERMARKT SQUAD HTML');
  console.log('====================================================\n');

  const url = 'https://www.transfermarkt.com/fenerbahce/kader/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;
  
  // Each player row has <img src="..." data-src="https://img.a.transfermarkt.technology/portrait/medium/329145-1737106245.jpg?lm=4711" title="Diego Carlos" ... />
  const photoRegex = /<img [^>]*data-src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"[^>]*title="([^"]+)"/gi;
  const photoRegex2 = /<img [^>]*title="([^"]+)"[^>]*data-src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"/gi;

  const results: { name: string; photoUrl: string }[] = [];
  let m;

  while ((m = photoRegex.exec(html)) !== null) {
    const photoUrl = m[1];
    const name = m[2];
    results.push({ name, photoUrl });
  }

  while ((m = photoRegex2.exec(html)) !== null) {
    const name = m[1];
    const photoUrl = m[2];
    if (!results.some(r => r.photoUrl === photoUrl)) {
      results.push({ name, photoUrl });
    }
  }

  console.log(`✅ Extracted ${results.length} Real Live Transfermarkt Image URLs:\n`);

  for (const p of results.slice(0, 10)) {
    console.log(`Player: ${p.name.padEnd(25)} -> URL: ${p.photoUrl}`);
    try {
      const imgCheck = await axios.get(p.photoUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        validateStatus: () => true,
        timeout: 5000
      });
      console.log(`   HTTP Status for ${p.name}: ${imgCheck.status} (OK: ${imgCheck.status === 200})`);
    } catch (err: any) {
      console.log(`   ❌ Error: ${err.message}`);
    }
  }
}

testPhotoSrcExtraction();
