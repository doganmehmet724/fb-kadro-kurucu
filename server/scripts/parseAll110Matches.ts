import axios from 'axios';

async function testTableContainers() {
  const url = 'https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
    }
  });

  const html = res.data;
  console.log('Total length:', html.length);

  // Search for "Fikstür" or "Maçlar" table headings
  const tableIndices: number[] = [];
  let pos = html.indexOf('<table');
  while (pos !== -1) {
    tableIndices.push(pos);
    pos = html.indexOf('<table', pos + 1);
  }

  console.log(`Found ${tableIndices.length} <table> elements in HTML.`);

  tableIndices.forEach((idx, i) => {
    const tableSnippet = html.substring(idx, idx + 400);
    console.log(`\nTable ${i + 1} (Index ${idx}):`);
    console.log(tableSnippet.replace(/\s+/g, ' '));
  });
}

testTableContainers();
