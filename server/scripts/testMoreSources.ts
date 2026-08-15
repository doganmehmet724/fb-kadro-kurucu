import axios from 'axios';

async function testMoreSources() {
  console.log('====================================================');
  console.log('🔍 TESTING ADDITIONAL PUBLIC FREE SOURCES');
  console.log('====================================================\n');

  // 1. ESPN Soccer Scoreboard & Teams
  console.log('1️⃣ Testing ESPN Soccer Public Scoreboard...');
  try {
    const res = await axios.get('https://site.api.espn.com/apis/site/v2/sports/soccer/score', {
      params: { league: 'tur.1' },
      timeout: 5000
    });
    console.log(`   HTTP Status: ${res.status}`);
    if (res.data?.events) {
      console.log(`   ✅ ESPN Events Count: ${res.data.events.length}`);
      if (res.data.events.length > 0) {
        console.log(`   Sample Event: ${res.data.events[0].name}`);
      }
    }
  } catch (err: any) {
    console.log(`   ❌ ESPN Scoreboard error: ${err.message}`);
  }

  // 2. OpenFootball / GitHub Public Datasets
  console.log('\n2️⃣ Testing OpenFootball / GitHub Public Repos...');
  try {
    const res = await axios.get('https://raw.githubusercontent.com/openfootball/turkey/master/2024-25/1-superlig.json', {
      timeout: 5000
    });
    console.log(`   HTTP Status: ${res.status}`);
    if (res.data?.matches) {
      console.log(`   ✅ OpenFootball Matches Count: ${res.data.matches.length}`);
      console.log(`   Sample Match: ${res.data.matches[0].team1} vs ${res.data.matches[0].team2}`);
    }
  } catch (err: any) {
    console.log(`   ❌ OpenFootball error: ${err.message}`);
  }

  // 3. TheSportsDB Public Team & Squad
  console.log('\n3️⃣ Testing TheSportsDB Open Endpoint...');
  try {
    const teamRes = await axios.get('https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=Fenerbahce');
    const teamId = teamRes.data?.teams?.[0]?.idTeam;
    console.log(`   Fenerbahce ID in TheSportsDB: ${teamId}`);

    const rosterRes = await axios.get(`https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=${teamId}`);
    const players = rosterRes.data?.player || [];
    console.log(`   ✅ Total Roster Players: ${players.length}`);
    if (players.length > 0) {
      console.log(`   Sample Player: ${players[0].strPlayer} | Pos: ${players[0].strPosition} | Photo: ${players[0].strCutout}`);
    }
  } catch (err: any) {
    console.log(`   ❌ TheSportsDB error: ${err.message}`);
  }

  // 4. Transfermarkt HTML Check
  console.log('\n4️⃣ Testing Transfermarkt HTML Request...');
  try {
    const tmRes = await axios.get('https://www.transfermarkt.com.tr/fenerbahce-istanbul/kader/verein/36/saison_id/2024', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      validateStatus: () => true,
      timeout: 5000
    });
    console.log(`   HTTP Status: ${tmRes.status}`);
    if (tmRes.status === 200) {
      console.log(`   ✅ Transfermarkt HTML returned (length: ${tmRes.data.length})`);
    } else {
      console.log(`   ℹ️ Cloudflare anti-bot active (HTTP ${tmRes.status})`);
    }
  } catch (err: any) {
    console.log(`   ❌ Transfermarkt error: ${err.message}`);
  }
}

testMoreSources();
