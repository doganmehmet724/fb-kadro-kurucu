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
  onSelectPlayer,
  onClose,
}) => {
  const [filterStatus, setFilterStatus] = useState<AvailabilityStatus | 'ALL'>('ALL');
  const [allowDisabledSelection, setAllowDisabledSelection] = useState<boolean>(false);
  const [showIncompatible, setShowIncompatible] = useState<boolean>(true);
  const [sortByValue, setSortByValue] = useState<boolean>(false);

  const availableSquad = players || allPlayers || [];

  // 1. Get position fit rankings (which already sorts by Primary Position -> Market Value Descending)
  let rankedFitList = rankPlayersForSlot(availableSquad, slot.label);

  // 2. If user toggles "Sort By Market Value First"
  if (sortByValue) {
    rankedFitList = [...rankedFitList].sort((a, b) => {
      const valA = a.player.marketValueEur || 0;
      const valB = b.player.marketValueEur || 0;
      if (valB !== valA) return valB - valA;
      return a.player.name.localeCompare(b.player.name, 'tr');
    });
  }

  // Set of player IDs already occupied in Starting 11 (excluding current slot)
  const starting11PlayerIds = new Set<number>();
  Object.entries(lineup).forEach(([slotId, p]) => {
    if (p && (!currentSlotPlayerId || p.id !== currentSlotPlayerId || slotId !== slot.id)) {
      starting11PlayerIds.add(p.id);
    }
  });

  // Set of player IDs already occupied in Bench (excluding current slot if editing bench)
  const benchPlayerIds = new Set<number>();
  benchList.forEach((p) => {
    if (p && (!currentSlotPlayerId || p.id !== currentSlotPlayerId)) {
      benchPlayerIds.add(p.id);
    }
  });

  // Filter list by selected availability status tab
  const filteredList = rankedFitList.filter(({ player, fitRating }) => {
    if (fitRating === 1 && !showIncompatible && !isBenchSlot && !sortByValue) return false;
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
                ? 'YEDEKLER KULÜBESİ İÇİN OYUNCU SEÇ' 
                : `${slot.label} POZİSYONU İÇİN OYUNCU SEÇ (EN DEĞERLİ SIRALI)`}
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
            <button
              className={`filter-tab sort-tab ${sortByValue ? 'active' : ''}`}
              onClick={() => setSortByValue(!sortByValue)}
              title="Piyasa değerine göre sıralamayı aç/kapat"
            >
              <ArrowUpDown size={14} /> {sortByValue ? '💎 En Değerliler Önce' : '🎯 Mevki + Piyasa Değeri'}
            </button>
          </div>

          <div className="filter-toggles">
            <label className="toggle-checkbox">
              <input
                type="checkbox"
                checked={allowDisabledSelection}
                onChange={(e) => setAllowDisabledSelection(e.target.checked)}
              />
              <span>Sakat/Cezalı Oyuncuları Seçilebilir Yap</span>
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
              <p>Bu filtreye uygun oyuncu bulunamadı.</p>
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

              const isDisabledStatus = player.availability === 'INJURED' || player.availability === 'SUSPENDED';
              const isBlockedStatus = isDisabledStatus && !allowDisabledSelection;
              const isBlocked = isBlockedStatus || isBlockedForBench || isBlockedForPitch;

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
