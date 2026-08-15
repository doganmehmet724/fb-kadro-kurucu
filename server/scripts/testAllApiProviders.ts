import axios from 'axios';

async function checkFreeProviders() {
  console.log('====================================================');
  console.log('🔍 TESTING FREE & OPEN API ENDPOINTS FOR FENERBAHÇE');
  console.log('====================================================\n');

  // Test API-Football free demo key or direct endpoint
  const apiFootballKeysToTest = [
    process.env.FOOTBALL_API_KEY,
    'demo',
    'free'
  ].filter(Boolean);

  for (const key of apiFootballKeysToTest) {
    console.log(`📡 Testing API-Football (v3.football.api-sports.io) with key: "${key}"...`);
    try {
      const res = await axios.get('https://v3.football.api-sports.io/players/squads?team=611', {
        headers: {
          'x-apisports-key': key,
          'x-rapidapi-host': 'v3.football.api-sports.io',
        },
        timeout: 5000,
      });
      console.log(`   Status: ${res.status}`);
      console.log(`   Errors:`, res.data.errors);
      console.log(`   Results count: ${res.data.results}`);
      if (res.data.response && res.data.response[0]?.players) {
        console.log(`   ✅ SQUAD FETCHED SUCCESSFULLY! Count: ${res.data.response[0].players.length}`);
        console.log(`   Sample Players:`, res.data.response[0].players.slice(0, 5).map((p: any) => `${p.name} (${p.position})`));
      }
    } catch (err: any) {
      console.log(`   ❌ Error: ${err.message}`);
    }
  }

  // Test Football-Data.org free public endpoints
  console.log('\n📡 Testing Football-Data.org endpoints...');
  try {
    const fdRes = await axios.get('https://api.football-data.org/v4/teams/611', {
      headers: { 'X-Auth-Token': 'ec3c162cf05d4b53b8417c88b7764d85' }, // public test token if available
      validateStatus: () => true
    });
    console.log(`   Status: ${fdRes.status}`);
    if (fdRes.status === 200 && fdRes.data?.squad) {
      console.log(`   ✅ Football-Data Squad Count: ${fdRes.data.squad.length}`);
      console.log(`   Sample Players:`, fdRes.data.squad.slice(0, 5).map((p: any) => `${p.name} (${p.position})`));
    } else {
      console.log(`   Response details:`, JSON.stringify(fdRes.data).substring(0, 200));
    }
  } catch (err: any) {
    console.log(`   ❌ Error: ${err.message}`);
  }
}

checkFreeProviders();
