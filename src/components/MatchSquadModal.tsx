import React, { useState } from 'react';
import { Player } from '../types';
import { X, CheckSquare, Square, AlertCircle, Save } from 'lucide-react';

interface MatchSquadModalProps {
  allPlayers: Player[];
  initialMatchSquadIds: number[];
  onSave: (selectedIds: number[]) => void;
  onClose: () => void;
  onDisable: () => void;
}

export const MatchSquadModal: React.FC<MatchSquadModalProps> = ({
  allPlayers,
  initialMatchSquadIds,
  onSave,
  onClose,
  onDisable,
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set(initialMatchSquadIds));

  // Define position weights for sorting (GK -> DEF -> MID -> ATT)
  const getPositionWeight = (pos: string) => {
    if (pos === 'GK') return 1;
    if (['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(pos)) return 2;
    if (['DM', 'CM', 'LM', 'RM', 'AMC', 'AML', 'AMR'].includes(pos)) return 3;
    if (['LW', 'RW', 'CF', 'ST'].includes(pos)) return 4;
    return 5;
  };

  // Sort players: AVAILABLE first, then by Position (GK to ST), then alphabetically
  const sortedPlayers = [...allPlayers].sort((a, b) => {
    const aAvail = a.availability === 'AVAILABLE' ? 0 : 1;
    const bAvail = b.availability === 'AVAILABLE' ? 0 : 1;
    if (aAvail !== bAvail) return aAvail - bAvail;

    const posWeightA = getPositionWeight(a.primaryPosition);
    const posWeightB = getPositionWeight(b.primaryPosition);
    if (posWeightA !== posWeightB) return posWeightA - posWeightB;

    return a.name.localeCompare(b.name, 'tr');
  });

  const togglePlayer = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const selectAllAvailable = () => {
    const availableIds = allPlayers
      .filter(p => p.availability === 'AVAILABLE' || p.availability === 'DOUBTFUL')
      .map(p => p.id);
    setSelectedIds(new Set(availableIds));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleSave = () => {
    onSave(Array.from(selectedIds));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content match-squad-modal" onClick={(e) => e.stopPropagation()}>
        
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="slot-pill">KAMP KADROSU</span>
            <h2>MAÇ KAFİLESİNİ BELİRLE ({selectedIds.size} KİŞİ)</h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Kapat">
            <X size={20} />
          </button>
        </div>

        <div className="match-squad-actions">
          <button className="action-btn" onClick={selectAllAvailable}>
            <CheckSquare size={16} /> Uygun Olanları Seç
          </button>
          <button className="action-btn" onClick={clearSelection}>
            <Square size={16} /> Temizle
          </button>
          <button className="action-btn danger" onClick={onDisable}>
            Kamp Kadrosunu Kapat
          </button>
        </div>

        <div className="match-squad-info">
          <AlertCircle size={16} />
          <span>Sadece burada seçtiğiniz oyuncular ilk 11'e ve yedek kulübesine eklenebilir.</span>
        </div>

        <div className="match-squad-list">
          {sortedPlayers.map(player => {
            const isSelected = selectedIds.has(player.id);
            const isInjured = player.availability === 'INJURED' || player.availability === 'SUSPENDED';

            return (
              <div 
                key={player.id} 
                className={`match-squad-item ${isSelected ? 'selected' : ''} ${isInjured ? 'injured' : ''}`}
                onClick={() => togglePlayer(player.id)}
              >
                <div className="checkbox">
                  {isSelected ? <CheckSquare size={20} className="checked" /> : <Square size={20} className="unchecked" />}
                </div>
                
                <div className="player-photo">
                  <img src={player.photo} alt={player.name} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                </div>
                
                <div className="player-details">
                  <span className="player-name">{player.name}</span>
                  <div className="player-tags">
                    <span className="pos-badge">{player.primaryPosition}</span>
                    {player.availability === 'INJURED' && <span className="status-badge inj">🔴 Sakat</span>}
                    {player.availability === 'SUSPENDED' && <span className="status-badge susp">⛔ Cezalı</span>}
                    {player.availability === 'DOUBTFUL' && <span className="status-badge doubt">🟡 Şüpheli</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-footer">
          <button className="save-btn" onClick={handleSave} disabled={selectedIds.size === 0}>
            <Save size={18} /> Kamp Kadrosunu Kaydet ({selectedIds.size} Kişi)
          </button>
        </div>
      </div>
    </div>
  );
};
