import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.FOOTBALL_API_KEY || '';
const API_HOST = process.env.FOOTBALL_API_HOST || 'v3.football.api-sports.io';
const TEAM_ID = process.env.FENERBAHCE_TEAM_ID || '611';
const SEASON = process.env.SEASON || '2024';

console.log('====================================================');
console.log('⚽ FENERBAHÇE FOOTBALL API TEST RIG');
console.log('====================================================');
console.log(`API Host: ${API_HOST}`);
console.log(`API Key configured: ${API_KEY ? 'YES (' + API_KEY.substring(0, 5) + '...)' : 'NO'}`);
console.log(`Team ID: ${TEAM_ID} (Fenerbahçe)`);
console.log(`Season: ${SEASON}`);
console.log('----------------------------------------------------');

async function testEndpoint(name: string, path: string, params: Record<string, string>) {
  console.log(`\n🔍 Testing ${name} [GET ${path}]...`);
  if (!API_KEY) {
    console.log(`⚠️ No API key set in .env (FOOTBALL_API_KEY). Skipping live HTTP request for ${name}.`);
    return { success: false, reason: 'NO_API_KEY' };
  }

  try {
    const response = await axios.get(`https://${API_HOST}${path}`, {
      headers: {
        'x-rapidapi-host': API_HOST,
        'x-apisports-key': API_KEY,
      },
      params,
      timeout: 10000,
    });

    console.log(`✅ Status: ${response.status} ${response.statusText}`);
    console.log(`📊 Errors reported by API: ${JSON.stringify(response.data.errors)}`);
    console.log(`🔢 Results count: ${response.data.results}`);
    
    if (response.data.response && response.data.response.length > 0) {
      console.log(`📄 Sample Item JSON Schema Keys:`, Object.keys(response.data.response[0]));
      console.log(`📝 Sample snippet:`, JSON.stringify(response.data.response[0], null, 2).substring(0, 400) + '...');
      return { success: true, count: response.data.results, data: response.data.response };
    } else {
      console.log(`ℹ️ Empty response array returned from API.`);
      return { success: true, count: 0, data: [] };
    }
  } catch (error: any) {
    console.error(`❌ Request Failed for ${name}:`, error.message);
    if (error.response) {
      console.error(`  HTTP Status: ${error.response.status}`);
      console.error(`  Details:`, JSON.stringify(error.response.data));
    }
    return { success: false, reason: error.message };
  }
}

async function runTests() {
  const teamResult = await testEndpoint('Team Details', '/teams', { id: TEAM_ID });
  const squadResult = await testEndpoint('Squad Roster', '/players/squads', { team: TEAM_ID });
  const playersResult = await testEndpoint('Detailed Players & Positions', '/players', { team: TEAM_ID, season: SEASON });
  const injuriesResult = await testEndpoint('Injuries & Suspensions', '/injuries', { team: TEAM_ID, season: SEASON });
  const fixturesResult = await testEndpoint('Next Fixtures', '/fixtures', { team: TEAM_ID, next: '5' });

  console.log('\n====================================================');
  console.log('📋 SUMMARY OF LIVE API AVAILABILITY:');
  console.log('====================================================');
  console.log(`1. Team Endpoint: ${teamResult.success ? 'AVAILABLE ✅' : 'NOT AVAILABLE ❌'}`);
  console.log(`2. Squad Roster: ${squadResult.success ? 'AVAILABLE ✅' : 'NOT AVAILABLE ❌'}`);
  console.log(`3. Players & Positions: ${playersResult.success ? 'AVAILABLE ✅' : 'NOT AVAILABLE ❌'}`);
  console.log(`4. Injuries & Suspensions: ${injuriesResult.success ? 'AVAILABLE ✅' : 'NOT AVAILABLE ❌'}`);
  console.log(`5. Next Fixtures: ${fixturesResult.success ? 'AVAILABLE ✅' : 'NOT AVAILABLE ❌'}`);
  console.log('====================================================\n');
}

runTests();
