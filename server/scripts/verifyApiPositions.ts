import axios from 'axios';

async function verifyApiPositions() {
  const res = await axios.get('http://localhost:3001/api/squad');
  const players = res.data.players;

  console.log('\n====================================================');
  console.log(`📋 LIVE /api/squad PLAYER POSITIONS (${players.length} PLAYERS):`);
  console.log('====================================================');

  players.forEach((p: any, idx: number) => {
    console.log(`${(idx + 1).toString().padStart(2, ' ')}. ${p.name.padEnd(25)} -> Primary: ${p.primaryPosition.padEnd(4)} | Secondaries: [${(p.secondaryPositions || []).join(', ')}]`);
  });

  console.log('\n====================================================');
  console.log('🎯 SPECIFIC PLAYER CHECKS REQUESTED BY USER:');
  console.log('====================================================');

  const targets = [
    'Diego Carlos', 'Çağlar Söyüncü', 'Milan Škriniar', 'Jayden Oosterwolde',
    'Mert Müldür', 'Nélson Semedo', 'İsmail Yüksek', 'Mattéo Guendouzi',
    'Talisca', 'Kerem Aktürkoğlu', 'Oğuz Aydın', 'Cengiz Ünder', 'Romelu Lukaku'
  ];

  targets.forEach(tName => {
    const found = players.find((p: any) => p.name.toLowerCase().includes(tName.toLowerCase()));
    if (found) {
      console.log(`✅ ${found.name.padEnd(20)}: Primary = ${found.primaryPosition.padEnd(4)} | Secondaries = [${(found.secondaryPositions || []).join(', ')}]`);
    } else {
      console.log(`⚠️ ${tName.padEnd(20)}: Not Found`);
    }
  });
}

verifyApiPositions();
