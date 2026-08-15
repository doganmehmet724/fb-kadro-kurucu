import React from 'react';
import { FormationConfig, Player, SlotCoordinate } from '../types';
import { PositionSlot } from './PositionSlot';

interface TacticalPitchProps {
  formation: FormationConfig;
  lineup: Record<string, Player | null>; // slotId -> Player
  onSelectSlot: (slot: SlotCoordinate) => void;
  onRemovePlayer: (slotId: string) => void;
}

export const TacticalPitch: React.FC<TacticalPitchProps> = ({
  formation,
  lineup,
  onSelectSlot,
  onRemovePlayer,
}) => {
  return (
    <div className="pitch-wrapper" id="tactical-pitch-export">
      <div className="tactical-pitch">
        {/* Grass Stripes Pattern */}
        <div className="pitch-stripes">
          <div></div><div></div><div></div><div></div><div></div>
          <div></div><div></div><div></div><div></div><div></div>
        </div>

        {/* Pitch Tactical Line Overlay */}
        <svg className="pitch-lines" viewBox="0 0 100 140" preserveAspectRatio="none">
          {/* Outer Boundary */}
          <rect x="3" y="3" width="94" height="134" rx="1" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          
          {/* Halfway Line */}
          <line x1="3" y1="70" x2="97" y2="70" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          
          {/* Center Circle */}
          <circle cx="50" cy="70" r="14" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          <circle cx="50" cy="70" r="1" fill="rgba(255, 255, 255, 0.6)" />

          {/* Top Penalty Box (Opponent Goal) */}
          <rect x="25" y="3" width="50" height="22" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          <rect x="36" y="3" width="28" height="8" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          <circle cx="50" cy="18" r="0.8" fill="rgba(255, 255, 255, 0.6)" />

          {/* Bottom Penalty Box (Fenerbahçe Goal) */}
          <rect x="25" y="115" width="50" height="22" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          <rect x="36" y="129" width="28" height="8" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="0.8" />
          <circle cx="50" cy="122" r="0.8" fill="rgba(255, 255, 255, 0.6)" />
        </svg>

        {/* Render 11 Position Slots */}
        <div className="pitch-slots-container">
          {formation.slots.map((slot) => {
            const player = lineup[slot.id] || null;
            return (
              <PositionSlot
                key={slot.id}
                slot={slot}
                player={player}
                onClick={() => onSelectSlot(slot)}
                onRemovePlayer={player ? () => onRemovePlayer(slot.id) : undefined}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
