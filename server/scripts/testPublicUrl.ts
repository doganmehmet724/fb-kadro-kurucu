import axios from 'axios';

async function testPublicUrl() {
  console.log('====================================================');
  console.log('🌐 TESTING REAL PUBLIC INTERNET DEPLOYMENT URL');
  console.log('====================================================\n');

  const publicBaseUrl = 'https://07c439406a3b6e1d-188-119-39-10.serveousercontent.com';

  // 1. Test Public Frontend URL
  try {
    const frontendRes = await axios.get(publicBaseUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0 Safari/537.36'
      }
    });
    console.log(`✅ Public Frontend URL (${publicBaseUrl}): Status ${frontendRes.status} OK`);
  } catch (err: any) {
    console.error(`❌ Public Frontend fetch error: ${err.message}`);
  }

  // 2. Test Public API /api/squad Endpoint
  try {
    const apiRes = await axios.get(`${publicBaseUrl}/api/squad`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0 Safari/537.36'
      }
    });

    console.log(`\n✅ Public API Endpoint (${publicBaseUrl}/api/squad): Status ${apiRes.status} OK`);
    console.log(`   Total Players Received: ${apiRes.data.players.length}`);
    console.log(`   Next Fixture: ${apiRes.data.fixture.homeTeam} vs ${apiRes.data.fixture.awayTeam} (${apiRes.data.fixture.formattedDate})`);

    const sample = apiRes.data.players.find((p: any) => p.name.includes('Çağrı Fedai'));
    if (sample) {
      console.log(`   Sample Player: ${sample.name} (${sample.primaryPosition}) - Photo: ${sample.photo}`);
    }

  } catch (err: any) {
    console.error(`❌ Public API fetch error: ${err.message}`);
  }

  // 3. Test Public Healthcheck Endpoint
  try {
    const healthRes = await axios.get(`${publicBaseUrl}/health`, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });
    console.log(`\n✅ Public Healthcheck Endpoint (${publicBaseUrl}/health): ${JSON.stringify(healthRes.data)}`);
  } catch (err: any) {
    console.error(`❌ Public Healthcheck fetch error: ${err.message}`);
  }
}

testPublicUrl();
