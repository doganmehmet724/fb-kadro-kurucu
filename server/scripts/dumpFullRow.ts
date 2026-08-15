import axios from 'axios';

async function dumpFullRow() {
  const res = await axios.get('https://www.transfermarkt.com/fenerbahce/spielplan/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;
  const matchIndex = html.indexOf('/spielbericht/index/spielbericht/');
  if (matchIndex !== -1) {
    console.log('Snippet of 2000 characters around match row:');
    console.log(html.substring(matchIndex - 1000, matchIndex + 1000));
  }
}

dumpFullRow();
