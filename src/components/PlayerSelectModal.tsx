import React, { useState } from 'react';
import { Player, SlotCoordinate, AvailabilityStatus } from '../types';
import { rankPlayersForSlot } from '../config/positionFitEngine';
import { X, Filter, AlertCircle, ArrowUpDown } from 'lucide-react';

interface PlayerSelectModalProps {
  slot: SlotCoordinate;
  players?: Player[];
  allPlayers?: Player[];
  lineup: Record<string, Player | null>; // Pitch slots occupied
  benchList?: (Player | null)[]; // Bench slots occupied
  currentSlotPlayerId?: number; // Player currently in this slot
  isBenchSlot?: boolean;
  isMatchSquadActive?: boolean;
  matchSquadIds?: number[];
  onSelectPlayer: (player: Player) => void;
  onClose: () => void;
}

export const PlayerSelectModal: React.FC<PlayerSelectModalProps> = ({
  slot,
  players,
  allPlayers,
  lineup,
  benchList = [],
  currentSlotPlayerId,
  isBenchSlot = false,
  isMatchSquadActive = false,
  matchSquadIds = [],
  onSelectPlayer,
  onClose,
}) => {
  const [filterStatus, setFilterStatus] = useState<AvailabilityStatus | 'ALL'>('ALL');
  const [allowDisabledSelection, setAllowDisabledSelection] = useState<boolean>(false);
  const [showIncompatible, setShowIncompatible] = useState<boolean>(false);
  // Default hideSelected to TRUE for ALL modals so only selectable available players show by default!
  const [hideSelected, setHideSelected] = useState<boolean>(true);
  const [sortByValue, setSortByValue] = useState<boolean>(isBenchSlot);

  const availableSquad = players || allPlayers || [];

  // 1. For Bench slots: All players eligible, ranked by Market Value Descending!
  //    For Pitch slots: Rank by position fit (5 Stars -> 1 Star) and Market Value.
  let rankedFitList = isBenchSlot
    ? availableSquad.map((p) => ({
        player: p,
        fitRating: 5,
        fitLabel: 'Yedek Oyuncu',
        isPositionCompatible: true,
      })).sort((a, b) => {
        const valA = a.player.marketValueEur || 0;
        const valB = b.player.marketValueEur || 0;
        if (valB !== valA) return valB - valA;
        return a.player.name.localeCompare(b.player.name, 'tr');
      })
    : rankPlayersForSlot(availableSquad, slot.label);

  // 2. If user toggles "Sort By Market Value First"
  if (sortByValue && !isBenchSlot) {
    rankedFitList = [...rankedFitList].sort((a, b) => {
      const valA = a.player.marketValueEur || 0;
      const valB = b.player.marketValueEur || 0;
      if (valB !== valA) return valB - valA;
      return a.player.name.localeCompare(b.player.name, 'tr');
    });
  }

  // Set of player IDs already occupied in Starting 11 (excluding current slot if editing pitch)
  const starting11PlayerIds = new Set<number>();
  Object.entries(lineup).forEach(([slotId, p]) => {
    if (p && (!currentSlotPlayerId || p.id !== currentSlotPlayerId || slotId !== slot.id)) {
      starting11PlayerIds.add(p.id);
    }
  });

  // Set of player IDs already occupied in Bench (excluding current bench slot)
  const benchPlayerIds = new Set<number>();
  benchList.forEach((p) => {
    if (p && (!currentSlotPlayerId || p.id !== currentSlotPlayerId)) {
      benchPlayerIds.add(p.id);
    }
  });

  // Filter list logic
  const filteredList = rankedFitList.filter(({ player, fitRating }) => {
    const isInStarting11 = starting11PlayerIds.has(player.id);
    const isInBench = benchPlayerIds.has(player.id);
    const isSelectedInCurrentSlot = player.id === currentSlotPlayerId;

    // Check if player is blocked / unselectable
    const isBlockedForBench = isBenchSlot && isInStarting11 && !isSelectedInCurrentSlot;
    const isBlockedForPitch = !isBenchSlot && isInStarting11 && !isSelectedInCurrentSlot;
    const isBlockedDuplicateBench = isBenchSlot && isInBench && !isSelectedInCurrentSlot;

    const isDisabledStatus = player.availability === 'INJURED' || player.availability === 'SUSPENDED';
    const isBlockedStatus = isDisabledStatus && !allowDisabledSelection;

    const isBlocked = isBlockedStatus || isBlockedForBench || isBlockedForPitch || isBlockedDuplicateBench;

    // 0. If Match Squad Mode is active, hide players not in the squad!
    if (isMatchSquadActive && !matchSquadIds.includes(player.id)) {
      return false;
    }

    // 1. When "Sadece Seçilebilirleri Göster" (hideSelected) is checked (DEFAULT ACTIVE):
    //    HIDE any player who is blocked/unselectable OR already selected in starting 11/bench!
    if (hideSelected && (isBlocked || isInStarting11 || isInBench) && !isSelectedInCurrentSlot) {
      return false;
    }

    // 2. Hide low-compatibility players ONLY for pitch slots (when !isBenchSlot)
    if (!isBenchSlot && fitRating === 1 && !showIncompatible && !sortByValue) {
      return false;
    }

    // 3. Status tab filtering
    if (filterStatus === 'ALL') return true;
    return player.availability === filterStatus;
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content player-select-modal" onClick={(e) => e.stopPropagation()}>
        
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="slot-pill">{isBenchSlot ? 'YEDEK' : slot.label}</span>
            <h2>
              {isBenchSlot 
                ? 'YEDEKLER KULÜBESİ İÇİN OYUNCU SEÇ (EN DEĞERLİ SIRALI)' 
                : `${slot.label} POZİSYONU İÇİN OYUNCU SEÇ (MEVKİ UYUMLU)`}
            </h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        {/* Filter & Sort Controls Bar */}
        <div className="modal-filters-bar">
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filterStatus === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilterStatus('ALL')}
            >
              <Filter size={14} /> Tümü ({rankedFitList.length})
            </button>
            <button
              className={`filter-tab tab-avail ${filterStatus === 'AVAILABLE' ? 'active' : ''}`}
              onClick={() => setFilterStatus('AVAILABLE')}
            >
              🟢 Oynayabilir
            </button>
            <button
              className={`filter-tab tab-doubt ${filterStatus === 'DOUBTFUL' ? 'active' : ''}`}
              onClick={() => setFilterStatus('DOUBTFUL')}
            >
              🟡 Şüpheli
            </button>
            <button
              className={`filter-tab tab-inj ${filterStatus === 'INJURED' ? 'active' : ''}`}
              onClick={() => setFilterStatus('INJURED')}
            >
              🔴 Sakat
            </button>
            <button
              className={`filter-tab tab-susp ${filterStatus === 'SUSPENDED' ? 'active' : ''}`}
              onClick={() => setFilterStatus('SUSPENDED')}
            >
              ⛔ Cezalı
            </button>
            
            {/* Sort Toggle Button */}
            {!isBenchSlot && (
              <button
                className={`filter-tab sort-tab ${sortByValue ? 'active' : ''}`}
                onClick={() => setSortByValue(!sortByValue)}
                title="Piyasa değerine göre sıralamayı aç/kapat"
              >
                <ArrowUpDown size={14} /> {sortByValue ? '💎 En Değerliler Önce' : '🎯 Mevki + Piyasa Değeri'}
              </button>
            )}
          </div>

          <div className="filter-toggles">
            <label className="toggle-checkbox highlight-toggle">
              <input
                type="checkbox"
                checked={hideSelected}
                onChange={(e) => setHideSelected(e.target.checked)}
              />
              <span>Sadece Seçilebilirleri Göster</span>
            </label>

            <label className="toggle-checkbox">
              <input
                type="checkbox"
                checked={allowDisabledSelection}
                onChange={(e) => setAllowDisabledSelection(e.target.checked)}
              />
              <span>Sakat/Cezalı Oyuncuları Seç edilebilir Yap</span>
            </label>

            {!isBenchSlot && (
              <label className="toggle-checkbox">
                <input
                  type="checkbox"
                  checked={showIncompatible}
                  onChange={(e) => setShowIncompatible(e.target.checked)}
                />
                <span>Düşük Uyumlu Oyuncuları Göster</span>
              </label>
            )}
          </div>
        </div>

        {/* Player Scrollable List */}
        <div className="player-list-scroll">
          {filteredList.length === 0 ? (
            <div className="empty-filter-state">
              <AlertCircle size={32} />
              <p>
                {isBenchSlot 
                  ? 'Yedek kulübesine eklenebilecek boşta oyuncu kalmadı. Tüm oyuncuları görmek için "Sadece Seçilebilirleri Göster" kutucuğunun işaretini kaldırabilirsiniz.' 
                  : 'Bu mevkide oynayabilecek boşta oyuncu kalmadı. Tüm oyuncuları görmek için "Sadece Seçilebilirleri Göster" kutucuğunun işaretini kaldırabilirsiniz.'}
              </p>
            </div>
          ) : (
            filteredList.map(({ player, fitRating, fitLabel }) => {
              const isInStarting11 = starting11PlayerIds.has(player.id);
              const isInBench = benchPlayerIds.has(player.id);
              const isSelectedInCurrentSlot = player.id === currentSlotPlayerId;

              // Starting 11 players cannot be added to bench
              const isBlockedForBench = isBenchSlot && isInStarting11 && !isSelectedInCurrentSlot;
              // Starting 11 occupied player cannot be duplicated in another starting 11 slot
              const isBlockedForPitch = !isBenchSlot && isInStarting11 && !isSelectedInCurrentSlot;
              const isBlockedDuplicateBench = isBenchSlot && isInBench && !isSelectedInCurrentSlot;

              const isDisabledStatus = player.availability === 'INJURED' || player.availability === 'SUSPENDED';
              const isBlockedStatus = isDisabledStatus && !allowDisabledSelection;
              const isBlocked = isBlockedStatus || isBlockedForBench || isBlockedForPitch || isBlockedDuplicateBench;

              return (
                <div
                  key={player.id}
                  className={`player-select-card ${isBlocked ? 'blocked' : ''} ${isSelectedInCurrentSlot ? 'in-lineup' : ''}`}
                  onClick={() => {
                    if (isBlocked) return;
                    onSelectPlayer(player);
                  }}
                >
                  {/* Left: Prominent Round Avatar (100px) & Player Metadata */}
                  <div className="player-card-left">
                    <div className="photo-frame prominent-avatar">
                      <img
                        src={player.photo}
                        alt={player.name}
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <div className="photo-fallback">{player.name.charAt(0)}</div>
                    </div>

                    <div className="player-meta">
                      <div className="player-name-row">
                        <h3>{player.name}</h3>
                        {player.number && <span className="jersey-num">#{player.number}</span>}
                        {player.marketValue && (
                          <span className="market-value-badge" title="Transfermarkt Piyasa Değeri">
                            💎 {player.marketValue}
                          </span>
                        )}
                      </div>

                      {/* Position Badges Row */}
                      <div className="position-tags">
                        <span className="pos-badge primary">{player.primaryPosition}</span>
                        {player.secondaryPositions?.map((sec) => (
                          <span key={sec} className="pos-badge secondary">{sec}</span>
                        ))}
                      </div>

                      {/* Position Fit Rating Stars */}
                      {!isBenchSlot && (
                        <div className="fit-rating-row">
                          <span className="stars">{'★'.repeat(fitRating)}{'☆'.repeat(5 - fitRating)}</span>
                          <span className="fit-text">{fitLabel}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Availability Status Badge & Select Action Button */}
                  <div className="player-card-right">
                    {player.availability === 'AVAILABLE' && (
                      <span className="status-pill status-available">🟢 Oynayabilir</span>
                    )}
                    {player.availability === 'DOUBTFUL' && (
                      <span className="status-pill status-doubtful">🟡 Şüpheli</span>
                    )}
                    {player.availability === 'INJURED' && (
                      <div className="injury-detail-box">
                        <span className="status-pill status-injured">🔴 Sakat</span>
                        <div className="reason-text">{player.injuryDetail?.reason || 'Sakatlık'}</div>
                      </div>
                    )}
                    {player.availability === 'SUSPENDED' && (
                      <div className="injury-detail-box">
                        <span className="status-pill status-suspended">⛔ Cezalı</span>
                        <div className="reason-text">{player.injuryDetail?.reason || 'Cezalı'}</div>
                      </div>
                    )}

                    {isInStarting11 && !isSelectedInCurrentSlot && (
                      <span className="in-squad-badge">İlk 11'de Seçili</span>
                    )}

                    {isInBench && !isBenchSlot && (
                      <span className="in-squad-badge">Yedeklerde Seçili</span>
                    )}

                    <button
                      className={`select-btn ${isBlocked ? 'disabled' : ''}`}
                      disabled={isBlocked}
                    >
                      {isSelectedInCurrentSlot ? 'SEÇİLİ' : isBlocked ? 'SEÇİLEMEZ' : 'SEÇ'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
