import axios from 'axios';

interface ParsedPlayerPos {
  id: string;
  name: string;
  rawPos: string;
  normPrimary: string;
  normSecondaries: string[];
}

function mapPositionText(posText: string): { primary: string; secondaries: string[] } {
  const t = posText.toLowerCase().trim();

  if (t.includes('goalkeeper') || t.includes('torwart')) {
    return { primary: 'GK', secondaries: [] };
  }
  if (t.includes('centre-back') || t.includes('innenverteidiger')) {
    return { primary: 'CB', secondaries: ['DM'] };
  }
  if (t.includes('left-back') || t.includes('linker verteidiger')) {
    return { primary: 'LB', secondaries: ['LWB', 'CB'] };
  }
  if (t.includes('right-back') || t.includes('rechter verteidiger')) {
    return { primary: 'RB', secondaries: ['RWB', 'CB'] };
  }
  if (t.includes('defensive midfield') || t.includes('defensives mittelfeld')) {
    return { primary: 'DM', secondaries: ['CM', 'CB'] };
  }
  if (t.includes('central midfield') || t.includes('zentrales mittelfeld')) {
    return { primary: 'CM', secondaries: ['DM', 'AMC'] };
  }
  if (t.includes('attacking midfield') || t.includes('offensives mittelfeld')) {
    return { primary: 'AMC', secondaries: ['CM', 'LW', 'RW'] };
  }
  if (t.includes('left winger') || t.includes('linksaußen')) {
    return { primary: 'LW', secondaries: ['AML', 'LM', 'ST'] };
  }
  if (t.includes('right winger') || t.includes('rechtsaußen')) {
    return { primary: 'RW', secondaries: ['AMR', 'RM', 'ST'] };
  }
  if (t.includes('second striker') || t.includes('hängende spitze')) {
    return { primary: 'ST', secondaries: ['AMC', 'CF'] };
  }
  if (t.includes('centre-forward') || t.includes('mittelstürmer') || t.includes('striker')) {
    return { primary: 'ST', secondaries: ['CF'] };
  }

  return { primary: 'CM', secondaries: [] };
}

async function testPositionExtraction() {
  console.log('====================================================');
  console.log('🔬 PARSING ALL PLAYER POSITIONS FROM TRANSFERMARKT HTML');
  console.log('====================================================\n');

  const url = 'https://www.transfermarkt.com/fenerbahce/kader/verein/36';
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;
  
  // Pattern matching: player link + subsequent <tr><td>[POSITION]</td></tr>
  const playerPosRegex = /<a href="\/[^\/]+\/profil\/spieler\/(\d+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/tr>\s*<tr>\s*<td>\s*([^<]+)\s*<\/td>/gi;

  const results: ParsedPlayerPos[] = [];
  let match;

  while ((match = playerPosRegex.exec(html)) !== null) {
    const id = match[1];
    const name = match[2].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    const rawPos = match[3].trim();

    const { primary, secondaries } = mapPositionText(rawPos);

    if (name && !results.some(r => r.id === id)) {
      results.push({
        id,
        name,
        rawPos,
        normPrimary: primary,
        normSecondaries: secondaries
      });
    }
  }

  console.log(`✅ Extracted Position for ${results.length} Players:\n`);
  results.forEach((p, idx) => {
    console.log(`${(idx + 1).toString().padStart(2, ' ')}. [ID: ${p.id.padStart(7, ' ')}] ${p.name.padEnd(24)} -> Raw: "${p.rawPos.padEnd(20)}" => Primary: ${p.normPrimary}`);
  });

  // Verify critical players requested by user:
  console.log('\n====================================================');
  console.log('🎯 CRITICAL PLAYERS POSITION VERIFICATION:');
  console.log('====================================================');

  const criticalNames = [
    'Diego Carlos', 'Çağlar Söyüncü', 'Milan Škriniar', 'Rodrigo Becão',
    'Jayden Oosterwolde', 'Mert Müldür', 'Nélson Semedo', 'İsmail Yüksek',
    'Sofyan Amrabat', 'Talisca', 'Kerem Aktürkoğlu', 'Oğuz Aydın',
    'Cengiz Ünder', 'Romelu Lukaku', 'Vedat Muriqi'
  ];

  criticalNames.forEach(cName => {
    const p = results.find(r => r.name.toLowerCase().includes(cName.toLowerCase()));
    if (p) {
      console.log(`✅ ${p.name.padEnd(20)}: Primary = ${p.normPrimary.padEnd(4)} (Raw: ${p.rawPos})`);
    } else {
      console.log(`⚠️ ${cName.padEnd(20)}: NOT FOUND in results`);
    }
  });
}

testPositionExtraction();
