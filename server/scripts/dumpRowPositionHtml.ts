import axios from 'axios';

async function dumpRowPositionHtml() {
  const url = 'https://www.transfermarkt.com/fenerbahce/kader/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;
  
  // Find "Diego Carlos" or "Skriniar" in html
  const idx = html.indexOf('Diego Carlos');
  if (idx !== -1) {
    console.log('Snippet of 1200 chars around Diego Carlos:');
    console.log(html.substring(idx - 200, idx + 1000));
  }
}

dumpRowPositionHtml();
