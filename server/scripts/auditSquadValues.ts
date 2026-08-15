import axios from 'axios';

async function auditSquadValues() {
  const res = await axios.get('http://localhost:3001/api/squad');
  const players = res.data.players;

  console.log(`TOTAL SQUAD PLAYERS: ${players.length}\n`);

  players.forEach((p: any, idx: number) => {
    console.log(`${(idx + 1).toString().padStart(2, ' ')}. ID: ${p.id.toString().padEnd(8)} | Name: ${p.name.padEnd(24)} | Pos: ${p.primaryPosition.padEnd(4)} | MV: ${(p.marketValue || 'N/A').padEnd(10)} | EUR: ${p.marketValueEur || 0}`);
  });
}

auditSquadValues();
