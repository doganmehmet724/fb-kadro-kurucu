import axios from 'axios';

async function testTransfermarktUrls() {
  const urls = [
    'https://www.transfermarkt.com.tr/fenerbahce-sk/kader/verein/36',
    'https://www.transfermarkt.com.tr/fenerbahce-sk/startseite/verein/36',
    'https://www.transfermarkt.com/fenerbahce/kader/verein/36',
    'https://www.transfermarkt.com/fenerbahce/startseite/verein/36'
  ];

  for (const u of urls) {
    try {
      const res = await axios.get(u, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        validateStatus: () => true,
        timeout: 8000
      });
      console.log(`URL: ${u} -> Status: ${res.status}`);
      if (res.status === 200) {
        const hasPlayers = res.data.includes('squad') || res.data.includes('kader') || res.data.includes('spieler');
        console.log(`   HTML Length: ${res.data.length} bytes (Contains squad keyword: ${hasPlayers})`);
      }
    } catch (err: any) {
      console.log(`URL: ${u} -> Error: ${err.message}`);
    }
  }
}

testTransfermarktUrls();
