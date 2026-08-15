import axios from 'axios';

async function verifyLivePhotosApi() {
  console.log('====================================================');
  console.log('📸 VERIFYING LIVE /api/squad PLAYER PHOTO RESPONSES');
  console.log('====================================================\n');

  try {
    const res = await axios.get('http://localhost:3001/api/squad');
    const players = res.data.players;

    console.log(`Received ${players.length} players from /api/squad:\n`);

    const targetNames = [
      'Çağrı Fedai',
      'Adem Yeşilyurt',
      'Cengiz Ünder',
      'Dorgeles Nene',
      'Romelu Lukaku',
      'Diego Carlos',
      'Ederson'
    ];

    for (const target of targetNames) {
      const p = players.find((x: any) => x.name.toLowerCase().includes(target.toLowerCase()));
      if (p) {
        console.log(`Player: [ID: ${p.id}] ${p.name.padEnd(20)} -> Photo: ${p.photo}`);
        try {
          const imgCheck = await axios.get(p.photo, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            validateStatus: () => true,
            timeout: 5000
          });
          console.log(`   Status: ${imgCheck.status} (OK: ${imgCheck.status === 200})\n`);
        } catch (err: any) {
          console.log(`   ❌ Error fetching image: ${err.message}\n`);
        }
      } else {
        console.log(`⚠️ Player ${target} not found in squad.`);
      }
    }

  } catch (err: any) {
    console.error(`❌ API error: ${err.message}`);
  }
}

verifyLivePhotosApi();
