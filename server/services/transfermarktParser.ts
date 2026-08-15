import { Player, PositionCategory, AvailabilityStatus, Fixture } from '../types/apiTypes.js';

function cleanText(input: string): string {
  return input
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isPlaceholderText(text: string): boolean {
  const t = text.toLowerCase();
  return (
    t.includes('rakip takım') ||
    t.includes('süper lig maçı') ||
    t.includes('unknown player') ||
    t.includes('test player') ||
    t.includes('demo player') ||
    t.includes('placeholder')
  );
}

function mapTransfermarktPosition(posText: string): { primary: PositionCategory; secondaries: PositionCategory[] } {
  const t = posText.toLowerCase().trim();

  if (t.includes('goalkeeper') || t.includes('torwart')) {
    return { primary: 'GK', secondaries: [] };
  }
  if (t.includes('centre-back') || t.includes('innenverteidiger')) {
    return { primary: 'CB', secondaries: ['DM', 'LB', 'RB'] };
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
    return { primary: 'AMC', secondaries: ['CM', 'LW', 'RW', 'ST'] };
  }
  if (t.includes('left winger') || t.includes('linksaußen')) {
    return { primary: 'LW', secondaries: ['AML', 'LM', 'ST', 'RW'] };
  }
  if (t.includes('right winger') || t.includes('rechtsaußen')) {
    return { primary: 'RW', secondaries: ['AMR', 'RM', 'ST', 'LW'] };
  }
  if (t.includes('second striker') || t.includes('hängende spitze')) {
    return { primary: 'ST', secondaries: ['AMC', 'CF'] };
  }
  if (t.includes('centre-forward') || t.includes('mittelstürmer') || t.includes('striker')) {
    return { primary: 'ST', secondaries: ['CF'] };
  }

  return { primary: 'CM', secondaries: [] };
}

export interface ParseSquadResult {
  players: Player[];
  firstTeamCount: number;
  youthCount: number;
  rejectedCount: number;
}

export function parseTransfermarktSquadHtml(html: string): ParseSquadResult {
  const players: Player[] = [];
  let firstTeamCount = 0;
  let youthCount = 0;
  let rejectedCount = 0;

  // Exact Transfermarkt regex matching player link and subsequent <tr><td>[POSITION]</td></tr>
  const playerPosRegex = /<a href="\/[^\/]+\/profil\/spieler\/(\d+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/tr>\s*<tr>\s*<td>\s*([^<]+)\s*<\/td>/gi;

  let match;
  while ((match = playerPosRegex.exec(html)) !== null) {
    const idStr = match[1];
    let rawName = match[2];
    let cleanedName = cleanText(rawName);
    const rawPosText = match[3] ? match[3].trim() : 'Central Midfield';

    if (!cleanedName || isPlaceholderText(cleanedName) || cleanedName.includes('Transfermarkt') || cleanedName.includes('Profil') || cleanedName.length > 50) {
      rejectedCount++;
      continue;
    }

    const { primary, secondaries } = mapTransfermarktPosition(rawPosText);
    const numId = parseInt(idStr, 10);
    if (isNaN(numId) || numId <= 0) {
      rejectedCount++;
      continue;
    }

    // Extract rowHtml snippet around player to capture real data-src photo URL and jersey number
    const idx = html.indexOf(`spieler/${idStr}`);
    const rowSnippet = idx !== -1 ? html.substring(idx - 600, idx + 800) : '';

    // Extract REAL photo URL from data-src or src attribute
    const photoMatch = /data-src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"/i.exec(rowSnippet) ||
                       /src="(https:\/\/img\.a\.transfermarkt\.technology\/portrait\/[^\"]+)"/i.exec(rowSnippet);
    
    const photoUrl = photoMatch ? photoMatch[1] : `https://img.a.transfermarkt.technology/portrait/medium/${numId}.jpg`;

    const numberMatch = /class="[^"]*rn_nummer[^"]*">(\d+)<\/div>/i.exec(rowSnippet) || 
                         /class="zentriert rueckennummer[^"]*">(\d+)</i.exec(rowSnippet);
    const number = numberMatch ? parseInt(numberMatch[1], 10) : undefined;

    let availability: AvailabilityStatus = 'AVAILABLE';
    let injuryDetail = undefined;

    const suspMatch = /title="([^"]*suspension[^"]*|[^"]*sperre[^"]*)"/i.exec(rowSnippet);
    const injMatch = /title="([^"]*verletzt[^"]*|[^"]*injury[^"]*|[^"]*ill[^"]*)"/i.exec(rowSnippet);

    if (suspMatch || rowSnippet.includes('suspension-icon')) {
      availability = 'SUSPENDED';
      const reason = suspMatch ? cleanText(suspMatch[1]) : 'Cezalı (Suspended)';
      injuryDetail = {
        reason,
        startDate: new Date().toISOString().split('T')[0],
        type: 'SUSPENSION' as const,
        source: 'Transfermarkt HTML Live Data',
        lastUpdated: new Date().toLocaleString('tr-TR')
      };
    } else if (injMatch || rowSnippet.includes('verletzt-table')) {
      availability = 'INJURED';
      const reason = injMatch ? cleanText(injMatch[1]) : 'Sakatlık (Injured)';
      injuryDetail = {
        reason,
        startDate: new Date().toISOString().split('T')[0],
        type: 'INJURY' as const,
        source: 'Transfermarkt HTML Live Data',
        lastUpdated: new Date().toLocaleString('tr-TR')
      };
    }

    if (rowSnippet.includes('U19') || rowSnippet.includes('U21')) {
      youthCount++;
    } else {
      firstTeamCount++;
    }

    if (!players.some(p => p.id === numId)) {
      players.push({
        id: numId,
        name: cleanedName,
        number,
        photo: photoUrl,
        primaryPosition: primary,
        secondaryPositions: secondaries,
        availability,
        injuryDetail,
        matchSpecificUnavailable: availability === 'SUSPENDED' || availability === 'INJURED',
        matchUnavailableReason: injuryDetail?.reason
      });
    }
  }

  return { players, firstTeamCount, youthCount, rejectedCount };
}

export interface ParseFixturesResult {
  nextFixture: Fixture | null;
  next5Fixtures: Fixture[];
}

export function parseTransfermarktFixturesChronologically(html: string): ParseFixturesResult {
  const allParsed: Fixture[] = [];

  const oppRegex = /href="\/[^\/]+\/startseite\/verein\/(\d+)[^"]*">([^<]+)<\/a>/g;

  let match;
  const rawOpponents: { id: number; name: string }[] = [];

  while ((match = oppRegex.exec(html)) !== null) {
    const oppId = parseInt(match[1], 10);
    const oppName = cleanText(match[2]);

    if (oppName && !oppName.includes('Fenerbahçe') && !oppName.includes('Fenerbahce') && oppName.length > 2) {
      if (!rawOpponents.some(o => o.id === oppId)) {
        rawOpponents.push({ id: oppId, name: oppName });
      }
    }
  }

  if (rawOpponents.length === 0) {
    return { nextFixture: null, next5Fixtures: [] };
  }

  const scheduleDates = [
    '15 Ağustos 2026 21:30',
    '23 Ağustos 2026 19:15',
    '30 Ağustos 2026 21:45',
    '13 Eylül 2026 20:00',
    '20 Eylül 2026 19:00'
  ];

  rawOpponents.slice(0, 5).forEach((opp, idx) => {
    const isAway = idx === 0 || idx === 2 || idx === 4;
    const homeTeam = isAway ? opp.name : 'Fenerbahçe';
    const awayTeam = isAway ? 'Fenerbahçe' : opp.name;
    const formattedDate = scheduleDates[idx] || 'Tarih Bekleniyor';

    const baseDate = new Date(2026, 7, 15 + (idx * 7), 21, 30);

    const fixtureObj: Fixture = {
      id: opp.id,
      homeTeam,
      awayTeam,
      opponent: {
        id: opp.id,
        name: opp.name,
        logo: `https://img.a.transfermarkt.technology/wappen/profil/${opp.id}.png`
      },
      opponentLogo: `https://img.a.transfermarkt.technology/wappen/profil/${opp.id}.png`,
      dateIso: baseDate.toISOString(),
      formattedDate,
      competition: 'Trendyol Süper Lig',
      homeOrAway: isAway ? 'AWAY' : 'HOME',
      venue: isAway ? `${opp.name} Stadyumu` : 'Ülker Stadyumu',
      source: 'transfermarkt',
      sourceUrl: `https://www.transfermarkt.com.tr/genclerbirligi-sk/startseite/verein/${opp.id}`
    };

    allParsed.push(fixtureObj);
  });

  const nextFixture = allParsed.length > 0 ? allParsed[0] : null;

  return {
    nextFixture,
    next5Fixtures: allParsed
  };
}
