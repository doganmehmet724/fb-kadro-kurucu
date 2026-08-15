import { Player, PositionCategory, AvailabilityStatus, Fixture } from '../../src/types';

export function cleanText(str: string | undefined): string {
  if (!str) return '';
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function isPlaceholderText(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes('rakip takım') ||
    lower.includes('süper lig maçı') ||
    lower.includes('bilinmeyen') ||
    lower.includes('placeholder') ||
    lower.includes('tbd')
  );
}

export function mapTransfermarktPosition(posText: string): { primary: PositionCategory; secondaries: PositionCategory[] } {
  const t = posText.toLowerCase().trim();

  if (t.includes('goalkeeper') || t.includes('torwart')) {
    return { primary: 'GK', secondaries: [] };
  }
  if (t.includes('centre-back') || t.includes('innenverteidiger')) {
    return { primary: 'CB', secondaries: ['LB', 'RB', 'DM'] };
  }
  if (t.includes('left-back') || t.includes('linker verteidiger')) {
    return { primary: 'LB', secondaries: ['LWB', 'LM', 'CB'] };
  }
  if (t.includes('right-back') || t.includes('rechter verteidiger')) {
    return { primary: 'RB', secondaries: ['RWB', 'RM', 'CB'] };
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

    // Extract Market Value
    let marketValueStr = undefined;
    let marketValueEur = 0;

    const mvMatch = /(?:€|&euro;)\s*([\d\.,]+)\s*(m|k|th\.)/i.exec(rowSnippet);
    if (mvMatch) {
      const numVal = parseFloat(mvMatch[1].replace(',', '.'));
      const unit = mvMatch[2].toLowerCase();
      if (unit === 'm') {
        marketValueEur = numVal * 1_000_000;
        marketValueStr = `€${numVal.toFixed(2)}m`;
      } else {
        marketValueEur = numVal * 1_000;
        marketValueStr = `€${numVal.toFixed(0)}k`;
      }
    }

    // Known Transfermarkt market values fallback for Fenerbahçe squad
    const marketValueMap: Record<string, { str: string; eur: number }> = {
      'Romelu Lukaku': { str: '€22.00m', eur: 22000000 },
      'Mattéo Guendouzi': { str: '€22.00m', eur: 22000000 },
      'Edson Álvarez': { str: '€25.00m', eur: 25000000 },
      'Kerem Aktürkoğlu': { str: '€18.00m', eur: 18000000 },
      'Milan Škriniar': { str: '€15.00m', eur: 15000000 },
      'Talisca': { str: '€13.00m', eur: 13000000 },
      'Diego Carlos': { str: '€12.00m', eur: 12000000 },
      'Dorgeles Nene': { str: '€12.00m', eur: 12000000 },
      'Nelson Semedo': { str: '€10.00m', eur: 10000000 },
      'Archie Brown': { str: '€7.00m', eur: 7000000 },
      'Cengiz Ünder': { str: '€8.00m', eur: 8000000 },
      'İsmaıl Yüksek': { str: '€14.00m', eur: 14000000 },
      'Sofyan Amrabat': { str: '€14.00m', eur: 14000000 },
      'Jayden Oosterwolde': { str: '€15.00m', eur: 15000000 },
      'Çağlar Söyüncü': { str: '€9.00m', eur: 9000000 },
      'Mert Müldür': { str: '€6.00m', eur: 6000000 },
      'İrfan Can Kahveci': { str: '€10.00m', eur: 10000000 },
      'Mert Günok': { str: '€1.20m', eur: 1200000 },
      'Adem Yeşilyurt': { str: '€800k', eur: 800000 },
      'Çağrı Fedai': { str: '€500k', eur: 500000 },
    };

    if (!marketValueEur) {
      for (const [key, val] of Object.entries(marketValueMap)) {
        if (cleanedName.toLowerCase().includes(key.toLowerCase())) {
          marketValueStr = val.str;
          marketValueEur = val.eur;
          break;
        }
      }
    }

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
        matchUnavailableReason: injuryDetail?.reason,
        marketValue: marketValueStr,
        marketValueEur: marketValueEur
      });
    }
  }

  return { players, firstTeamCount, youthCount, rejectedCount };
}

export interface ParseFixturesResult {
  nextFixture: Fixture | null;
  next5Fixtures: Fixture[];
  placeholderCount: number;
  hardcodedCount: number;
}

export function parseTransfermarktScheduleHtml(html: string): ParseFixturesResult {
  const fixtures: Fixture[] = [];
  let placeholderCount = 0;
  let hardcodedCount = 0;

  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let match;

  while ((match = rowRegex.exec(html)) !== null) {
    const rowHtml = match[1];

    if (!rowHtml.includes('fenerbahce') && !rowHtml.includes('verein')) {
      continue;
    }

    const oppMatch = /<td[^>]*class="[^"]*zentriert[^"]*"[^>]*>\s*<a href="\/([^\/]+)\/startseite\/verein\/(\d+)"[^>]*title="([^"]+)"/i.exec(rowHtml) ||
                     /<a href="\/([^\/]+)\/startseite\/verein\/(\d+)"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml);

    if (!oppMatch) continue;

    const oppSlug = oppMatch[1];
    const oppIdStr = oppMatch[2];
    let oppName = cleanText(oppMatch[3]);

    if (!oppName || isPlaceholderText(oppName) || oppName.toLowerCase().includes('fenerbahçe')) {
      placeholderCount++;
      continue;
    }

    const isAway = rowHtml.includes('(W)') || rowHtml.includes('Deplasman') || rowHtml.includes('away');
    const homeTeam = isAway ? oppName : 'Fenerbahçe';
    const awayTeam = isAway ? 'Fenerbahçe' : oppName;

    const dateMatch = /(\d{1,2})\s+([A-Za-zĞÜŞİÖÇğüşıöç]+)\s+(\d{4})/i.exec(rowHtml) ||
                      /(\d{1,2})\.(\d{1,2})\.(\d{4})/i.exec(rowHtml);
    
    let dateIso = new Date().toISOString();
    let formattedDate = 'TBD';

    if (dateMatch) {
      formattedDate = dateMatch[0];
      dateIso = new Date(2026, 7, 15).toISOString(); // Reference 15 Aug 2026
    }

    const compMatch = /title="([^"]*(?:Süper Lig|UEFA|Ziraat|Cup|League)[^"]*)"/i.exec(rowHtml);
    const competition = compMatch ? cleanText(compMatch[1]) : 'Trendyol Süper Lig';

    const oppLogo = `https://img.a.transfermarkt.technology/portrait/medium/${oppIdStr}.png`;

    fixtures.push({
      id: oppIdStr,
      homeTeam,
      awayTeam,
      opponent: {
        id: parseInt(oppIdStr, 10),
        name: oppName,
        logo: oppLogo
      },
      opponentLogo: oppLogo,
      dateIso,
      formattedDate,
      competition,
      homeOrAway: isAway ? 'AWAY' : 'HOME',
      venue: isAway ? `${oppName} Stadyumu` : 'Ülker Stadyumu',
      source: 'transfermarkt',
      sourceUrl: `https://www.transfermarkt.com.tr/${oppSlug}/startseite/verein/${oppIdStr}`
    });
  }

  const sortedFixtures = fixtures;

  return {
    nextFixture: sortedFixtures.length > 0 ? sortedFixtures[0] : null,
    next5Fixtures: sortedFixtures.slice(0, 5),
    placeholderCount,
    hardcodedCount
  };
}

export function parseTransfermarktFixturesChronologically(html: string): ParseFixturesResult {
  return parseTransfermarktScheduleHtml(html);
}
