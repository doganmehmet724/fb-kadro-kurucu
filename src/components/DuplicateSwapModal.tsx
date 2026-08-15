import React from 'react';
import { Player, SlotCoordinate } from '../types';
import { ArrowLeftRight } from 'lucide-react';

interface DuplicateSwapModalProps {
  player: Player;
  currentSlotLabel: string;
  targetSlot: SlotCoordinate;
  onConfirmSwap: () => void;
  onCancel: () => void;
}

export const DuplicateSwapModal: React.FC<DuplicateSwapModalProps> = ({
  player,
  currentSlotLabel,
  targetSlot,
  onConfirmSwap,
  onCancel,
}) => {
  return (
    <div className="modal-overlay alert-overlay" onClick={onCancel}>
      <div className="modal-content swap-confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="swap-icon-circle">
          <ArrowLeftRight size={32} />
        </div>

        <h2>Oyuncu Zaten Kadroda!</h2>
        <p className="swap-description">
          <strong>{player.name}</strong> zaten ilk 11'de <strong>{currentSlotLabel}</strong> pozisyonunda seçilmiş durumda.
        </p>
        <p className="swap-subtext">
          Oyuncuyu <strong>{targetSlot.label}</strong> mevkisine taşımak ister misiniz?
        </p>

        <div className="swap-actions">
          <button className="btn btn-secondary" onClick={onCancel}>
            İptal
          </button>
          <button className="btn btn-primary" onClick={onConfirmSwap}>
            Evet, Yerini Değiştir
          </button>
        </div>
      </div>
    </div>
  );
};
