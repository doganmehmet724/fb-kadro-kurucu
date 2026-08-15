import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.FOOTBALL_API_KEY || '';
const API_HOST = process.env.FOOTBALL_API_HOST || 'v3.football.api-sports.io';
const TEAM_ID = process.env.FENERBAHCE_TEAM_ID || '611';

console.log('====================================================');
console.log('🔍 LIVE API DIAGNOSTIC VERIFICATION TEST');
console.log('====================================================');
console.log(`ENV FOOTBALL_API_KEY: "${API_KEY ? API_KEY.substring(0, 8) + '...' : 'NOT SET / EMPTY'}"`);
console.log(`API Host: ${API_HOST}`);
console.log(`Target Team ID: ${TEAM_ID} (Fenerbahçe)`);
console.log('----------------------------------------------------\n');

if (!API_KEY) {
  console.error('❌ CRITICAL ERROR: FOOTBALL_API_KEY is missing or empty in .env file!');
  console.error('   Please provide a valid API-Football / RapidAPI key in .env as FOOTBALL_API_KEY=your_key');
  process.exit(1);
}

async function testEndpoint(_endpointName: string, path: string, params: Record<string, string>) {
  console.log(`📡 GET ${path} (params: ${JSON.stringify(params)})...`);
  try {
    const res = await axios.get(`https://${API_HOST}${path}`, {
      headers: {
        'x-rapidapi-host': API_HOST,
        'x-apisports-key': API_KEY,
      },
      params,
      timeout: 10000,
    });

    console.log(`   HTTP Status: ${res.status} ${res.statusText}`);
    console.log(`   API Errors:`, res.data.errors);
    console.log(`   Results count:`, res.data.results);

    if (res.data.response && res.data.response.length > 0) {
      console.log(`   ✅ SUCCESS: Received ${res.data.response.length} items`);
      return res.data.response;
    } else {
      console.log(`   ⚠️ Empty response array returned.`);
      return [];
    }
  } catch (err: any) {
    console.error(`   ❌ HTTP ERROR: ${err.message}`);
    if (err.response) {
      console.error(`   Response status: ${err.response.status}`);
      console.error(`   Response data:`, JSON.stringify(err.response.data));
    }
    return null;
  }
}

async function runVerification() {
  // 1. Team Info
  const teamData = await testEndpoint('Team Details', '/teams', { id: TEAM_ID });
  if (teamData && teamData[0]) {
    console.log(`   Fenerbahçe Name: ${teamData[0].team.name}, Founded: ${teamData[0].team.founded}, Stadium: ${teamData[0].venue.name}`);
  }

  // 2. Active Leagues
  await testEndpoint('Active Leagues', '/leagues', { team: TEAM_ID, current: 'true' });

  // 3. Squad Roster
  const squadData = await testEndpoint('Squad Roster', '/players/squads', { team: TEAM_ID });
  if (squadData && squadData[0] && squadData[0].players) {
    console.log('\n====================================================');
    console.log('📋 GERÇEK GÜNCEL FENERBAHÇE KADROSU (API Response):');
    console.log('====================================================');
    squadData[0].players.forEach((p: any, idx: number) => {
      console.log(`${idx + 1}. [ID: ${p.id}] ${p.name} - Pos: ${p.position} (#${p.number || 'N/A'})`);
    });
  }

  // 4. Injuries
  const injuriesData = await testEndpoint('Injuries & Suspensions', '/injuries', { team: TEAM_ID });
  if (injuriesData) {
    console.log('\n====================================================');
    console.log('🔴 SAKAT VE CEZALI OYUNCULAR (API Response):');
    console.log('====================================================');
    injuriesData.forEach((inj: any, idx: number) => {
      console.log(`${idx + 1}. Player: ${inj.player.name} | Reason: ${inj.player.reason} | Type: ${inj.player.type || 'N/A'}`);
    });
  }

  // 5. Next Fixture
  const fixturesData = await testEndpoint('Next Fixtures', '/fixtures', { team: TEAM_ID, next: '5' });
  if (fixturesData && fixturesData.length > 0) {
    console.log('\n====================================================');
    console.log('⚽ BİR SONRAKİ MAÇLAR (API Response):');
    console.log('====================================================');
    fixturesData.forEach((fix: any, idx: number) => {
      console.log(`${idx + 1}. ${fix.teams.home.name} vs ${fix.teams.away.name} - Date: ${fix.fixture.date} (${fix.league.name})`);
    });
  }
}

runVerification();
