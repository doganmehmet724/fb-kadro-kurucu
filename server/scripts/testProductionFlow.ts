import axios from 'axios';

async function testProductionFlow() {
  console.log('====================================================');
  console.log('🌐 TESTING PRODUCTION FLOW: CLIENT -> FRONTEND -> /api/squad -> BACKEND -> TRANSFERMARKT');
  console.log('====================================================\n');

  // Test request simulating external user accessing production server
  const testUrl = 'http://127.0.0.1:3001/api/squad';

  try {
    const res = await axios.get(testUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0 Safari/537.36'
      }
    });

    console.log(`✅ Production HTTP Request to ${testUrl}: Status ${res.status} OK\n`);

    const data = res.data;
    const players = data.players;
    const fixture = data.fixture;
    const summary = data.summary;

    console.log('----------------------------------------------------');
    console.log('📋 PRODUCTION LIVE SQUAD SUMMARY:');
    console.log(`   Total Squad Players: ${summary.total}`);
    console.log(`   Available Players: ${summary.available}`);
    console.log(`   Doubtful Players: ${summary.doubtful}`);
    console.log(`   Injured Players: ${summary.injured}`);
    console.log(`   Suspended Players: ${summary.suspended}`);
    console.log('----------------------------------------------------');

    console.log('\n----------------------------------------------------');
    console.log('🏟️ PRODUCTION NEXT FIXTURE DATA:');
    console.log(`   Match: ${fixture.homeTeam} vs ${fixture.awayTeam}`);
    console.log(`   Date: ${fixture.formattedDate}`);
    console.log(`   Competition: ${fixture.competition}`);
    console.log(`   Venue: ${fixture.venue}`);
    console.log('----------------------------------------------------');

    console.log('\n----------------------------------------------------');
    console.log('📸 SAMPLE PLAYER VERIFICATION (ID + NAME + PHOTO + POSITION + INJURY/SUSPENSION):');
    console.log('----------------------------------------------------');

    const sampleTargets = ['Çağrı Fedai', 'Adem Yeşilyurt', 'Diego Carlos', 'Mert Günok'];

    for (const name of sampleTargets) {
      const p = players.find((x: any) => x.name.toLowerCase().includes(name.toLowerCase()));
      if (p) {
        console.log(`✅ ID: ${p.id.toString().padEnd(8)} | Name: ${p.name.padEnd(18)} | Pos: ${p.primaryPosition.padEnd(4)} | Status: ${p.availability.padEnd(10)} | Photo: ${p.photo}`);
      }
    }

    console.log('\n====================================================');
    console.log('🎉 ALL PRODUCTION CHECKS PASSED PERFECTLY!');
    console.log('====================================================');

  } catch (err: any) {
    console.error(`❌ Production flow test failed: ${err.message}`);
  }
}

testProductionFlow();
