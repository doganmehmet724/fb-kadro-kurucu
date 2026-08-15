import axios from 'axios';

async function testTmSpielplanUrls() {
  const urls = [
    'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36',
    'https://www.transfermarkt.com/fenerbahce-istanbul/spielplan/verein/36',
    'https://www.transfermarkt.com/fenerbahce/spielplan/verein/36/saison_id/2026',
    'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36/saison_id/2026'
  ];

  for (const url of urls) {
    try {
      const res = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
        },
        timeout: 8000
      });
      console.log(`URL: ${url} -> Status: ${res.status}, Length: ${res.data.length}`);
      // Count occurrences of matchbericht or vs or table rows
      const matchCount = (res.data.match(/\/spielbericht\//g) || []).length;
      console.log(`   Matches/Spielbericht links found: ${matchCount}`);
    } catch (err: any) {
      console.log(`URL: ${url} -> Error: ${err.message}`);
    }
  }
}

testTmSpielplanUrls();
