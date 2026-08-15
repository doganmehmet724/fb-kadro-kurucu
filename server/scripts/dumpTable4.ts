import axios from 'axios';

async function dumpTable4() {
  const url = 'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
    }
  });

  const html = res.data;
  const table4Idx = 116136;
  console.log('Snippet of Table 4 (3000 chars):');
  console.log(html.substring(table4Idx, table4Idx + 3500));
}

dumpTable4();
