import axios from 'axios';

async function testLocaltunnel() {
  console.log('====================================================');
  console.log('🌐 TESTING LOCALTUNNEL PUBLIC INTERNET HTTPS URL');
  console.log('====================================================\n');

  const publicUrl = 'https://seven-moles-tell.loca.lt';

  try {
    const res = await axios.get(`${publicUrl}/api/squad`, {
      headers: {
        'bypass-tunnel-reminder': 'true',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    console.log(`✅ Public API Endpoint (${publicUrl}/api/squad): Status ${res.status} OK`);
    console.log(`   Total Players Received: ${res.data.players.length}`);
    console.log(`   Next Fixture: ${res.data.fixture.homeTeam} vs ${res.data.fixture.awayTeam} (${res.data.fixture.formattedDate})`);

    const sample = res.data.players.find((p: any) => p.name.includes('Çağrı Fedai'));
    if (sample) {
      console.log(`   Sample Player: ${sample.name} (${sample.primaryPosition}) - Photo: ${sample.photo}`);
    }

  } catch (err: any) {
    console.error(`❌ Localtunnel fetch error: ${err.message}`);
  }
}

testLocaltunnel();
