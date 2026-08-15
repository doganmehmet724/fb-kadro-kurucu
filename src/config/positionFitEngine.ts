import { Player, PositionCategory, PlayerPositionFit, AvailabilityStatus } from '../types';

/**
 * Calculates fit rating for a given player when placed into a target slot.
 * Ensures primary position matches rank ABOVE secondary position matches.
 */
export function calculatePositionFit(player: Player, targetSlot: PositionCategory): PlayerPositionFit {
  const primary = player.primaryPosition;
  const secondaries = player.secondaryPositions || [];

  // 1. Exact primary position match -> 5 Stars (Primary)
  if (primary === targetSlot) {
    return {
      player,
      fitRating: 5,
      fitLabel: '★★★★★ Birincil Mevki',
      isPositionCompatible: true,
    };
  }

  // 2. Exact secondary position match -> 4 Stars (Secondary)
  if (secondaries.includes(targetSlot)) {
    return {
      player,
      fitRating: 4,
      fitLabel: '★★★★☆ İkincil Mevki',
      isPositionCompatible: true,
    };
  }

  // 3. Position compatibility categories -> 3 Stars (Yakın Mevki)
  const categoryMap: Record<string, PositionCategory[]> = {
    GK: ['GK'],
    CB: ['CB', 'LB', 'RB', 'DM'],
    LB: ['LB', 'LWB', 'LM', 'CB'],
    RB: ['RB', 'RWB', 'RM', 'CB'],
    DM: ['DM', 'CM', 'CB'],
    CM: ['CM', 'DM', 'AMC', 'LM', 'RM'],
    LM: ['LM', 'AML', 'LW', 'LB', 'CM'],
    RM: ['RM', 'AMR', 'RW', 'RB', 'CM'],
    AMC: ['AMC', 'CM', 'AML', 'AMR', 'ST'],
    AML: ['AML', 'LW', 'LM', 'AMC'],
    AMR: ['AMR', 'RW', 'RM', 'AMC'],
    LW: ['LW', 'AML', 'LM', 'ST', 'RW'],
    RW: ['RW', 'AMR', 'RM', 'ST', 'LW'],
    ST: ['ST', 'CF', 'LW', 'RW', 'AMC'],
  };

  const compatibleList = categoryMap[targetSlot] || [];

  if (compatibleList.includes(primary) || secondaries.some(s => compatibleList.includes(s))) {
    return {
      player,
      fitRating: 3,
      fitLabel: '★★★☆☆ Uyumlu Mevki',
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

  // Poor compatibility fallback -> 1 Star
  return {
    player,
    fitRating: 1,
    fitLabel: '★☆☆☆☆ Farklı Mevki',
    isPositionCompatible: false,
  };
}

/**
 * Ranks a list of players for a target pitch slot with strict primary position priority
 * and Market Value sorting (Highest market value first among same position rank!).
 */
export function rankPlayersForSlot(players: Player[], targetSlot: PositionCategory): PlayerPositionFit[] {
  const mapped = players.map(p => calculatePositionFit(p, targetSlot));

  return mapped.sort((a, b) => {
    // Priority 1: Exact Primary Position Match (isPrimary: true)
    const isPrimaryA = a.player.primaryPosition === targetSlot;
    const isPrimaryB = b.player.primaryPosition === targetSlot;

    if (isPrimaryA !== isPrimaryB) {
      return isPrimaryA ? -1 : 1;
    }

    // Priority 2: Exact Secondary Position Match (isSecondary: true)
    const isSecA = (a.player.secondaryPositions || []).includes(targetSlot);
    const isSecB = (b.player.secondaryPositions || []).includes(targetSlot);

    if (isSecA !== isSecB) {
      return isSecA ? -1 : 1;
    }

    // Priority 3: Fit Rating Descending (5 -> 1)
    if (b.fitRating !== a.fitRating) {
      return b.fitRating - a.fitRating;
    }

    // Priority 4: Playability (Available first, then Doubtful, then Injured/Suspended)
    const availOrder: Record<AvailabilityStatus, number> = {
      AVAILABLE: 4,
      DOUBTFUL: 3,
      INJURED: 2,
      SUSPENDED: 1,
    };
    const scoreA = availOrder[a.player.availability] || 0;
    const scoreB = availOrder[b.player.availability] || 0;
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }

    // Priority 5: Market Value descending (Highest Euro Value first!)
    const valA = a.player.marketValueEur || 0;
    const valB = b.player.marketValueEur || 0;
    if (valB !== valA) {
      return valB - valA;
    }

    // Priority 6: Name alphabetical
    return a.player.name.localeCompare(b.player.name, 'tr');
  });
}
