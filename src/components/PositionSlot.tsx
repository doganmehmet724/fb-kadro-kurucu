import React from 'react';
import { SlotCoordinate, Player } from '../types';
import { Plus, X } from 'lucide-react';

interface PositionSlotProps {
  slot: SlotCoordinate;
  player: Player | null;
  onClick: () => void;
  onRemovePlayer?: (e: React.MouseEvent) => void;
}

export const PositionSlot: React.FC<PositionSlotProps> = ({
  slot,
  player,
  onClick,
  onRemovePlayer,
}) => {
  const getBadgeIcon = (status: Player['availability']) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="status-dot dot-available" title="Oynayabilir">🟢</span>;
      case 'DOUBTFUL':
        return <span className="status-dot dot-doubtful" title="Şüpheli / Son Durum Bekleniyor">🟡</span>;
      case 'INJURED':
        return <span className="status-dot dot-injured" title="Sakat">🔴</span>;
      case 'SUSPENDED':
        return <span className="status-dot dot-suspended" title="Cezalı">⛔</span>;
      default:
        return null;
    }
  };

  return (
    <div
      className={`pitch-slot ${player ? 'occupied' : 'empty'}`}
      style={{
        left: `${slot.x}%`,
        top: `${slot.y}%`,
      }}
      onClick={onClick}
    >
      <div className="slot-card-inner">
        {player ? (
          <>
            <div className="player-avatar-wrapper">
              <div className="avatar-img-crop">
                <img
                  src={player.photo}
                  alt={player.name}
                  className="player-photo"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="avatar-fallback">{player.name.charAt(0)}</div>
              </div>

              {getBadgeIcon(player.availability)}

              {/* Prominent Red Remove Button at Top-Right */}
              {onRemovePlayer && (
                <button
                  className="remove-slot-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemovePlayer(e);
                  }}
                  title="Oyuncuyu kadrodan çıkar"
                >
                  <X size={15} strokeWidth={3} />
                </button>
              )}
            </div>

            {/* Vertically Stacked: Name on Top, Position Badge Below */}
            <div className="slot-player-info">
              <span className="player-surname">
                {player.number ? `#${player.number} ` : ''}
                {player.name.split(' ').pop()}
              </span>
              <span className="slot-pos-badge">{slot.label}</span>
            </div>
          </>
        ) : (
          <div className="empty-slot-content">
            <div className="slot-circle">
              <Plus size={28} />
            </div>
            <span className="empty-pos-label">{slot.label}</span>
          </div>
        )}
      </div>
    </div>
  );
};
