import axios from 'axios';

const browserHeaders = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
  'Cache-Control': 'no-cache',
  'Pragma': 'no-cache',
};

async function testFotmob() {
  console.log('1️⃣ Testing FotMob Web API (https://www.fotmob.com/api/teams?id=8695)...');
  try {
    const res = await axios.get('https://www.fotmob.com/api/teams?id=8695', {
      headers: {
        ...browserHeaders,
        'Accept': 'application/json, text/plain, */*',
        'Referer': 'https://www.fotmob.com/teams/8695/overview/fenerbahce',
      },
      timeout: 8000
    });
    console.log(`   ✅ Status: ${res.status}`);
    const squad = res.data?.squad;
    if (squad) {
      console.log(`   ✅ FotMob Squad Found! Sections:`, squad.map((s: any) => s.title));
      const playersGroup = squad.flatMap((s: any) => s.members || []);
      console.log(`   ✅ Total Roster Count: ${playersGroup.length}`);
      if (playersGroup.length > 0) {
        console.log(`   Sample Player: ${playersGroup[0].name} (${playersGroup[0].role}) - Photo: https://images.fotmob.com/image_resources/playerimages/${playersGroup[0].id}.png`);
      }
    }
  } catch (err: any) {
    console.log(`   ❌ FotMob error: ${err.message} (${err.response?.status})`);
  }
}

async function testSofascore() {
  console.log('\n2️⃣ Testing Sofascore Web API (https://api.sofascore.com/api/v1/team/3052/players)...');
  try {
    const res = await axios.get('https://api.sofascore.com/api/v1/team/3052/players', {
      headers: {
        ...browserHeaders,
        'Accept': '*/*',
        'Origin': 'https://www.sofascore.com',
        'Referer': 'https://www.sofascore.com/',
      },
      timeout: 8000
    });
    console.log(`   ✅ Status: ${res.status}`);
    const players = res.data?.players || [];
    console.log(`   ✅ Sofascore Roster count: ${players.length}`);
    if (players.length > 0) {
      const p = players[0].player;
      console.log(`   Sample Player: ${p.name} - Pos: ${p.position} (ID: ${p.id})`);
      console.log(`   Photo URL: https://api.sofascore.app/api/v1/player/${p.id}/image`);
    }
  } catch (err: any) {
    console.log(`   ❌ Sofascore Cloudflare/Anti-Bot Block: ${err.message} (HTTP ${err.response?.status})`);
  }
}

async function testEspn() {
  console.log('\n3️⃣ Testing ESPN Public API (https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams)...');
  try {
    // ESPN Fenerbahce ID is 484
    const res = await axios.get('https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams/484/roster', {
      headers: browserHeaders,
      timeout: 8000
    });
    console.log(`   ✅ Status: ${res.status}`);
    const athletes = res.data?.athletes || [];
    console.log(`   ✅ ESPN Roster count: ${athletes.length}`);
    if (athletes.length > 0) {
      const ath = athletes[0];
      console.log(`   Sample Player: ${ath.fullName} (${ath.position?.name}) - Photo: ${ath.headshot?.href}`);
    }
  } catch (err: any) {
    console.log(`   ❌ ESPN error: ${err.message} (HTTP ${err.response?.status})`);
  }
}

async function testTheSportsDb() {
  console.log('\n4️⃣ Testing TheSportsDB Free Public API...');
  try {
    const res = await axios.get('https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=133807', {
      headers: browserHeaders,
      timeout: 8000
    });
    console.log(`   ✅ Status: ${res.status}`);
    const players = res.data?.player || [];
    console.log(`   ✅ TheSportsDB Roster count: ${players.length}`);
    if (players.length > 0) {
      console.log(`   Sample Player: ${players[0].strPlayer} (${players[0].strPosition}) - Photo: ${players[0].strCutout}`);
    }
  } catch (err: any) {
    console.log(`   ❌ TheSportsDB error: ${err.message}`);
  }
}

async function runAll() {
  await testFotmob();
  await testSofascore();
  await testEspn();
  await testTheSportsDb();
}

runAll();
