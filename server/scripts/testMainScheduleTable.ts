import axios from 'axios';

async function testMainScheduleTable() {
  const res = await axios.get('https://www.transfermarkt.com/fenerbahce/spielplan/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;

  // Search for main fixture table: "Süper Lig" or "Matchday"
  const superLigIndex = html.indexOf('Süper Lig');
  console.log('Index of Süper Lig:', superLigIndex);

  if (superLigIndex !== -1) {
    console.log('\nSnippet of 2500 characters around Süper Lig schedule table:');
    console.log(html.substring(superLigIndex, superLigIndex + 2500));
  }
}

testMainScheduleTable();
