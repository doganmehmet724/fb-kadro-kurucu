import axios from 'axios';

async function testTransfermarktParser() {
  console.log('====================================================');
  console.log('🔍 TESTING TRANSFERMARKT HTML SQUAD PARSER FOR FENERBAHÇE');
  console.log('====================================================\n');

  try {
    const url = 'https://www.transfermarkt.com.tr/fenerbahce-istanbul/kader/verein/36/saison_id/2024';
    console.log(`📡 Fetching GET ${url}...`);

    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept-Language': 'tr-TR,tr;q=0.9',
      },
      timeout: 10000
    });

    console.log(`✅ Transfermarkt HTTP Status: ${res.status}`);
    const html = res.data;

    // Simple regex parser for player names and photos
    const playerRegex = /<td class="hauptlink">[\s\S]*?<a href="[^"]*" title="([^"]+)">/g;
    const photoRegex = /<img src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"/g;

    const names: string[] = [];
    let match;
    while ((match = playerRegex.exec(html)) !== null) {
      if (match[1] && !names.includes(match[1])) {
        names.push(match[1]);
      }
    }

    const photos: string[] = [];
    while ((match = photoRegex.exec(html)) !== null) {
      if (match[1] && !photos.includes(match[1])) {
        photos.push(match[1]);
      }
    }

    console.log(`\n📋 Extracted Player Names (${names.length}):`);
    names.slice(0, 15).forEach((n, idx) => console.log(`   ${idx + 1}. ${n}`));

    console.log(`\n📸 Extracted Photo URLs (${photos.length}):`);
    photos.slice(0, 5).forEach((p, idx) => console.log(`   ${idx + 1}. ${p}`));

    // Test Injury Page
    console.log('\n📡 Fetching Transfermarkt Injury Page (https://www.transfermarkt.com.tr/fenerbahce-istanbul/ausfaelle/verein/36)...');
    const injRes = await axios.get('https://www.transfermarkt.com.tr/fenerbahce-istanbul/ausfaelle/verein/36', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept-Language': 'tr-TR,tr;q=0.9',
      },
      timeout: 10000
    });
    console.log(`✅ Injury Page HTTP Status: ${injRes.status}`);

  } catch (err: any) {
    console.error(`❌ Transfermarkt Parser Error: ${err.message}`);
  }
}

testTransfermarktParser();
