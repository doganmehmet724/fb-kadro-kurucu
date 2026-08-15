import React, { useState } from 'react';
import { Player } from '../types';
import { ShieldCheck, Plus, X, RefreshCw } from 'lucide-react';

interface SubstitutesBenchProps {
  benchPlayers: Player[];
  allPlayers?: Player[];
  lineupPlayers?: Player[];
  onOpenBenchSlotModal: (benchIndex: number) => void;
  onRemoveBenchPlayer: (playerId: number) => void;
}

export const SubstitutesBench: React.FC<SubstitutesBenchProps> = ({
  benchPlayers,
  onOpenBenchSlotModal,
  onRemoveBenchPlayer,
}) => {
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);

  // Total 12 fixed bench slots
  const totalSlots = 12;

  const handleSlotClick = (index: number) => {
    const playerInSlot = benchPlayers[index];
    if (playerInSlot) {
      // Show action sheet / options modal for filled slot
      setSelectedSlotIndex(index);
    } else {
      // Empty slot -> open selection modal directly
      onOpenBenchSlotModal(index);
    }
  };

  const activeBenchPlayer = selectedSlotIndex !== null ? benchPlayers[selectedSlotIndex] : null;

  return (
    <div className="bench-section">
      <div className="bench-header">
        <div className="bench-title">
          <ShieldCheck size={20} />
          <h3>YEDEKLER KULÜBESİ</h3>
        </div>
        <span className="bench-count">({benchPlayers.length} / 12)</span>
      </div>

      {/* 12-Slot Circular Responsive Grid (3 columns x 4 rows on desktop) */}
      <div className="bench-circular-grid">
        {Array.from({ length: totalSlots }).map((_, index) => {
          const player = benchPlayers[index];

          if (player) {
            // Short display name
            const nameParts = player.name.trim().split(' ');
            const displayName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : player.name;

            return (
              <div
                key={`bench-slot-${index}-${player.id}`}
                className="bench-slot-item filled"
                onClick={() => handleSlotClick(index)}
                title={`${player.name} (${player.primaryPosition}) - Tıkla: Değiştir / Çıkar`}
              >
                <div className="bench-circle-avatar">
                  <img
                    src={player.photo}
                    alt={player.name}
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="avatar-fallback-letter">{player.name.charAt(0)}</div>
                  <button
                    className="quick-remove-icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveBenchPlayer(player.id);
                    }}
                    title="Yedeklerden çıkar"
                  >
                    <X size={10} />
                  </button>
                </div>
                <span className="bench-player-name">{displayName}</span>
                <span className="bench-player-pos">{player.primaryPosition}</span>
              </div>
            );
          }

          // Empty Slot
          return (
            <div
              key={`bench-slot-empty-${index}`}
              className="bench-slot-item empty"
              onClick={() => handleSlotClick(index)}
              title="Yedek Oyuncu Ekle"
            >
              <div className="bench-circle-avatar empty">
                <Plus size={22} className="plus-icon" />
              </div>
              <span className="bench-empty-label">+ YEDEK</span>
              <span className="bench-slot-num">Slot #{index + 1}</span>
            </div>
          );
        })}
      </div>

      {/* Action Popover Modal for Filled Slot Click */}
      {selectedSlotIndex !== null && activeBenchPlayer && (
        <div className="bench-action-overlay" onClick={() => setSelectedSlotIndex(null)}>
          <div className="bench-action-modal" onClick={(e) => e.stopPropagation()}>
            <div className="action-modal-header">
              <div className="player-summary-row">
                <img
                  src={activeBenchPlayer.photo}
                  alt={activeBenchPlayer.name}
                  className="action-player-photo"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div>
                  <h4>{activeBenchPlayer.name}</h4>
                  <span className="pos-badge primary">{activeBenchPlayer.primaryPosition}</span>
                </div>
              </div>
              <button className="close-btn" onClick={() => setSelectedSlotIndex(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="action-modal-buttons">
              <button
                className="action-btn replace-btn"
                onClick={() => {
                  const idx = selectedSlotIndex;
                  setSelectedSlotIndex(null);
                  onOpenBenchSlotModal(idx);
                }}
              >
                <RefreshCw size={16} /> Oyuncuyu Değiştir
              </button>

              <button
                className="action-btn remove-btn"
                onClick={() => {
                  onRemoveBenchPlayer(activeBenchPlayer.id);
                  setSelectedSlotIndex(null);
                }}
              >
                <X size={16} /> Yedeklerden Çıkar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
