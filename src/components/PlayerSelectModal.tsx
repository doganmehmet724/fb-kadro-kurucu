import React, { useState } from 'react';
import { SlotCoordinate, Player, AvailabilityStatus } from '../types';
import { rankPlayersForSlot } from '../config/positionFitEngine';
import { X, Filter, AlertTriangle, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';

interface PlayerSelectModalProps {
  slot: SlotCoordinate;
  allPlayers: Player[];
  lineup: Record<string, Player | null>;
  onSelectPlayer: (player: Player) => void;
  onClose: () => void;
}

export const PlayerSelectModal: React.FC<PlayerSelectModalProps> = ({
  slot,
  allPlayers,
  lineup,
  onSelectPlayer,
  onClose,
}) => {
  const [filterStatus, setFilterStatus] = useState<AvailabilityStatus | 'ALL'>('ALL');
  const [allowDisabledSelection, setAllowDisabledSelection] = useState<boolean>(false);
  const [showIncompatible, setShowIncompatible] = useState<boolean>(false);

  // Is this selection for a bench slot?
  const isBenchSlot = slot.id.startsWith('bench-');
  const targetCategory = isBenchSlot ? 'CM' : (slot.label as any);

  // Get ranked position fit list for target slot
  const rankedFitList = rankPlayersForSlot(allPlayers, targetCategory);

  // Check which slot a player currently occupies in the lineup
  const getOccupiedSlotLabel = (playerId: number): string | null => {
    for (const [sId, p] of Object.entries(lineup)) {
      if (p && p.id === playerId) {
        return sId.toUpperCase();
      }
    }
    return null;
  };

  // Filter list by selected availability status tab
  const filteredList = rankedFitList.filter(({ player, fitRating }) => {
    if (fitRating === 1 && !showIncompatible && !isBenchSlot) return false;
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
                : `${slot.label} POZİSYONU İÇİN OYUNCU SEÇ`}
            </h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        {/* Filter Controls Bar */}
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

        {/* Player Selection Cards List */}
        <div className="player-list-scroll">
          {filteredList.length === 0 ? (
            <div className="empty-filter-state">
              <ShieldAlert size={36} />
              <p>Bu filtre kriterine uygun oyuncu bulunamadı.</p>
            </div>
          ) : (
            filteredList.map(({ player, fitRating, fitLabel }) => {
              const currentSlot = getOccupiedSlotLabel(player.id);
              const isDisabledStatus = player.availability === 'INJURED' || player.availability === 'SUSPENDED';
              
              // Starting 11 players cannot be chosen for bench
              const isBlockedForBench = isBenchSlot && !!currentSlot;
              const isBlockedStatus = isDisabledStatus && !allowDisabledSelection;
              const isBlocked = isBlockedStatus || isBlockedForBench;

              return (
                <div
                  key={player.id}
                  className={`player-select-card ${isBlocked ? 'blocked' : ''} ${currentSlot ? 'in-lineup' : ''}`}
                  onClick={() => {
                    if (isBlocked) return;
                    onSelectPlayer(player);
                  }}
                >
                  {/* Left: Prominent Round Avatar (64px) & Player Metadata */}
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
                        <div className="fit-rating-row" title={fitLabel}>
                          <span className="stars">
                            {'★'.repeat(fitRating)}{'☆'.repeat(5 - fitRating)}
                          </span>
                          <span className="fit-text">{fitLabel}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Availability Badge & Action Button */}
                  <div className="player-card-right">
                    {/* Status Badge */}
                    {player.availability === 'AVAILABLE' && (
                      <span className="status-pill status-available">
                        <CheckCircle2 size={13} /> 🟢 OYNAYABİLİR
                      </span>
                    )}

                    {player.availability === 'DOUBTFUL' && (
                      <span className="status-pill status-doubtful">
                        <AlertTriangle size={13} /> 🟡 ŞÜPHELİ
                      </span>
                    )}

                    {player.availability === 'INJURED' && (
                      <span className="status-pill status-injured">
                        <ShieldAlert size={13} /> 🔴 SAKAT
                      </span>
                    )}

                    {player.availability === 'SUSPENDED' && (
                      <span className="status-pill status-suspended">
                        <ShieldAlert size={13} /> ⛔ CEZALI
                      </span>
                    )}

                    {/* Injury / Suspension Detail Note */}
                    {player.injuryDetail && (
                      <div className="injury-detail-box">
                        <p className="reason"><strong>Neden:</strong> {player.injuryDetail.reason}</p>
                        <p className="source-time">
                          <Clock size={10} /> {player.injuryDetail.source} ({player.injuryDetail.lastUpdated})
                        </p>
                      </div>
                    )}

                    {/* Starting 11 Indicator */}
                    {currentSlot && (
                      <span className="in-squad-badge">
                        İlk 11'de ({currentSlot})
                      </span>
                    )}

                    {/* Action Button */}
                    <button
                      className={`select-btn ${isBlocked ? 'disabled' : ''}`}
                      disabled={isBlocked}
                    >
                      {isBlockedForBench
                        ? 'İlk 11\'de Seçili'
                        : isBlockedStatus
                        ? 'Sakat/Cezalı'
                        : currentSlot
                        ? 'Yerini Değiştir'
                        : 'Kadroyu Seç'}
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
