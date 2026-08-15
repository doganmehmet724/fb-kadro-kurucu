import axios from 'axios';

async function dumpTmTable() {
  const res = await axios.get('https://www.transfermarkt.com/fenerbahce/kader/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;
  const tableIdx = html.indexOf('class="items"');
  console.log('Index of table class="items":', tableIdx);
  if (tableIdx !== -1) {
    console.log('Snippet of table:');
    console.log(html.substring(tableIdx, tableIdx + 2000));
  }
}

dumpTmTable();
