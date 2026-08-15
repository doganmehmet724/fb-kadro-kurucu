import axios from 'axios';

async function testPublicApis() {
  console.log('====================================================');
  console.log('🔍 TESTING PUBLIC FOOTBALL APIS FOR FENERBAHÇE');
  console.log('====================================================\n');

  // 1. TheSportsDB
  try {
    console.log('1️⃣ Testing TheSportsDB (Free Public Endpoint)...');
    const tsdbRes = await axios.get('https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=Fenerbahce');
    if (tsdbRes.data?.teams?.[0]) {
      const team = tsdbRes.data.teams[0];
      console.log(`   ✅ Team Found: ${team.strTeam} (ID: ${team.idTeam}) - Stadium: ${team.strStadium}`);
      
      // Players in TheSportsDB
      const playersRes = await axios.get(`https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=${team.idTeam}`);
      if (playersRes.data?.player) {
        console.log(`   ✅ Roster Players Found: ${playersRes.data.player.length} players`);
        console.log(`   📝 Sample Player: ${playersRes.data.player[0].strPlayer} (${playersRes.data.player[0].strPosition})`);
      } else {
        console.log(`   ℹ️ Players lookup returned no array.`);
      }
    }
  } catch (err: any) {
    console.log(`   ❌ TheSportsDB error: ${err.message}`);
  }

  // 2. Football-Data.org (Free Tier)
  try {
    console.log('\n2️⃣ Testing Football-Data.org...');
    const fdRes = await axios.get('https://api.football-data.org/v4/teams/611', {
      headers: { 'X-Auth-Token': '' }, // checking free public access
      validateStatus: () => true
    });
    console.log(`   Status: ${fdRes.status}`);
    if (fdRes.status === 200) {
      console.log(`   ✅ Team Name: ${fdRes.data.name}, Squad count: ${fdRes.data.squad?.length || 0}`);
    } else {
      console.log(`   ℹ️ Requires X-Auth-Token (HTTP ${fdRes.status})`);
    }
  } catch (err: any) {
    console.log(`   ❌ Football-Data error: ${err.message}`);
  }

  console.log('\n====================================================\n');
}

testPublicApis();
