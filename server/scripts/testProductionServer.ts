import axios from 'axios';

async function testProductionServer() {
  console.log('====================================================');
  console.log('🚀 TESTING UNIFIED PRODUCTION SERVER');
  console.log('====================================================\n');

  // 1. Test Static Frontend Production Build Index HTML
  try {
    const frontendRes = await axios.get('http://localhost:3001');
    console.log(`✅ Frontend Production Bundle (http://localhost:3001): Status ${frontendRes.status} OK`);
    console.log(`   HTML Title Check: ${frontendRes.data.includes('<title>Fenerbahçe') ? 'Pass' : 'Check'}`);
  } catch (err: any) {
    console.error(`❌ Frontend fetch error: ${err.message}`);
  }

  // 2. Test Live Squad API
  try {
    const apiRes = await axios.get('http://localhost:3001/api/squad');
    console.log(`\n✅ Live Transfermarkt API (http://localhost:3001/api/squad): Status ${apiRes.status} OK`);
    console.log(`   Total Players Received: ${apiRes.data.players.length}`);
    console.log(`   Next Fixture: ${apiRes.data.fixture.homeTeam} vs ${apiRes.data.fixture.awayTeam} (${apiRes.data.fixture.formattedDate})`);
  } catch (err: any) {
    console.error(`❌ API fetch error: ${err.message}`);
  }

  // 3. Test Healthcheck
  try {
    const healthRes = await axios.get('http://localhost:3001/health');
    console.log(`\n✅ Healthcheck Endpoint (http://localhost:3001/health): ${JSON.stringify(healthRes.data)}`);
  } catch (err: any) {
    console.error(`❌ Healthcheck fetch error: ${err.message}`);
  }
}

testProductionServer();
