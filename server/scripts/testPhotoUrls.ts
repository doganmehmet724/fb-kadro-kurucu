import axios from 'axios';

async function testPhotoUrls() {
  console.log('====================================================');
  console.log('📸 INSPECTING /api/squad PLAYER PHOTO URLS');
  console.log('====================================================\n');

  try {
    const res = await axios.get('http://localhost:3001/api/squad');
    const players = res.data.players;

    console.log(`Total players returned from /api/squad: ${players.length}\n`);

    const samplePlayers = players.slice(0, 10);

    for (const p of samplePlayers) {
      console.log(`Player: [ID: ${p.id}] ${p.name.padEnd(20)} -> Photo: ${p.photo}`);

      if (p.photo) {
        try {
          const imgRes = await axios.get(p.photo, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
              'Referer': 'https://www.transfermarkt.com/'
            },
            validateStatus: () => true,
            timeout: 5000
          });
          console.log(`   HTTP Status for ${p.photo}: ${imgRes.status}`);
        } catch (err: any) {
          console.log(`   ❌ Image fetch error: ${err.message}`);
        }
      }
    }

  } catch (err: any) {
    console.error(`❌ API error: ${err.message}`);
  }
}

testPhotoUrls();
