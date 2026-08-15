import axios from 'axios';

async function testFullScheduleParser() {
  console.log('====================================================');
  console.log('⚽ TESTING TRANSFERMARKT FULL SCHEDULE PARSER (2026/27)');
  console.log('====================================================\n');

  try {
    const url = 'https://www.transfermarkt.com/fenerbahce/spielplan/verein/36';
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000
    });

    const html = res.data;
    console.log(`✅ Received HTML length: ${html.length} bytes`);

    const tableRegex = /<tr class="(odd|even)"[\s\S]*?<\/tr>/g;
    const rowMatches = html.match(tableRegex) || [];
    console.log(`Found ${rowMatches.length} total table rows in schedule page.`);

  } catch (err: any) {
    console.error(`❌ Schedule Parser Error: ${err.message}`);
  }
}

testFullScheduleParser();
