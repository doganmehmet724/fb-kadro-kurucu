import { Player, PositionCategory } from '../types';

export interface PositionFitResult {
  player: Player;
  fitRating: number; // 1 to 5 stars
  fitLabel: string;
  isPositionCompatible: boolean;
}

/**
  Evaluates a player's compatibility for a targeted pitch position slot.
  Returns fit rating (1-5 stars) and label.
 */
export function calculatePositionFit(player: Player, targetSlot: PositionCategory): PositionFitResult {
  const primary = player.primaryPosition;
  const secondaries = player.secondaryPositions || [];

  // 1. Primary Position match -> 5 Stars
  if (primary === targetSlot) {
    return {
      player,
      fitRating: 5,
      fitLabel: '★★★★★ Birincil Mevki',
      isPositionCompatible: true,
    };
  }

  // 2. Secondary Position match -> 4 Stars
  if (secondaries.includes(targetSlot)) {
    return {
      player,
      fitRating: 4,
      fitLabel: '★★★★☆ İkincil Mevki',
      isPositionCompatible: true,
    };
  }

  // 3. Strict position compatibility categories -> 3 Stars (Yakın Mevki)
  // CB and CM removed from RB/LB so pure CBs/CMs get 1 Star and require toggling "Düşük Uyumlu Oyuncuları Göster"
  const categoryMap: Record<string, PositionCategory[]> = {
    GK: ['GK'],
    CB: ['CB'],
    LB: ['LB', 'LWB', 'LM'],
    RB: ['RB', 'RWB', 'RM'],
    DM: ['DM', 'CM'],
    CM: ['CM', 'DM', 'AMC'],
    LM: ['LM', 'AML', 'LW'],
    RM: ['RM', 'AMR', 'RW'],
    AMC: ['AMC', 'CM', 'ST'],
    AML: ['AML', 'LW', 'LM'],
    AMR: ['AMR', 'RW', 'RM'],
    LW: ['LW', 'AML', 'LM', 'RW'],
    RW: ['RW', 'AMR', 'RM', 'LW'],
    ST: ['ST', 'CF'],
  };

  const compatibleList = categoryMap[targetSlot] || [];

  if (compatibleList.includes(primary) || secondaries.some(s => compatibleList.includes(s))) {
    return {
      player,
      fitRating: 3,
      fitLabel: '★★★☆☆ Yakın Mevki',
      isPositionCompatible: true,
    };
  }

  // Tactical versatility check -> 2 Stars
  if ((targetSlot === 'CM' && (primary === 'DM' || primary === 'AMC')) ||
      (targetSlot === 'DM' && primary === 'CM') ||
      (targetSlot === 'AMC' && primary === 'CM')) {
    return {
      player,
      fitRating: 2,
      fitLabel: '★★☆☆☆ Alternatif',
      isPositionCompatible: true,
    };
  }

  // Poor compatibility fallback -> 1 Star (Hidden by default unless "Düşük Uyumlu Oyuncuları Göster" is checked)
  return {
    player,
    fitRating: 1,
    fitLabel: '★☆☆☆☆ Uyumsuz / Farklı Mevki',
    isPositionCompatible: false,
  };
}

/**
  Ranks player list for a slot:
  1. Position Fit Stars (5 Stars -> 1 Star)
  2. Availability status (AVAILABLE > DOUBTFUL > INJURED/SUSPENDED)
  3. Market Value (Highest EUR first)
  4. Name alphabetical
 */
export function rankPlayersForSlot(players: Player[], targetSlotLabel: string): PositionFitResult[] {
  const targetPos = targetSlotLabel.toUpperCase() as PositionCategory;

  const evaluated = players.map(p => calculatePositionFit(p, targetPos));

  return evaluated.sort((a, b) => {
    // Tier 1: Fit Rating (5 Stars > 4 > 3 > 2 > 1)
    if (b.fitRating !== a.fitRating) {
      return b.fitRating - a.fitRating;
    }

    // Tier 2: Availability status
    const statusWeight = { AVAILABLE: 3, DOUBTFUL: 2, INJURED: 1, SUSPENDED: 0 };
    const weightA = statusWeight[a.player.availability] ?? 0;
    const weightB = statusWeight[b.player.availability] ?? 0;
    if (weightB !== weightA) {
      return weightB - weightA;
    }

    // Tier 3: Market Value descending (Highest EUR first)
    const valA = a.player.marketValueEur || 0;
    const valB = b.player.marketValueEur || 0;
    if (valB !== valA) {
      return valB - valA;
    }

    // Tier 4: Name alphabetical
    return a.player.name.localeCompare(b.player.name, 'tr');
  });
}
