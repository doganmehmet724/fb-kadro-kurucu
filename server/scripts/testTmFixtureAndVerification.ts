import axios from 'axios';

async function inspectTransfermarktFixtures() {
  console.log('====================================================');
  console.log('🔬 INSPECTING TRANSFERMARKT REAL FIXTURE SCHEDULE HTML');
  console.log('====================================================\n');

  try {
    const url = 'https://www.transfermarkt.com/fenerbahce/spielplan/verein/36';
    console.log(`📡 GET ${url}...`);

    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000
    });

    console.log(`✅ Status: ${res.status}`);
    const html = res.data;
    console.log(`HTML Length: ${html.length} bytes`);

    const spielIndex = html.indexOf('spielbericht');
    if (spielIndex !== -1) {
      console.log('\n📝 Sample Match HTML Snippet around spielbericht:');
      console.log(html.substring(spielIndex - 200, spielIndex + 600));
    }

  } catch (err: any) {
    console.error(`❌ Fixture Fetch Error: ${err.message}`);
  }
}

inspectTransfermarktFixtures();
