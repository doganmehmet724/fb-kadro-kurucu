import React from 'react';
import { FormationKey } from '../types';
import { FORMATIONS } from '../config/formations';
import { LayoutGrid } from 'lucide-react';

interface FormationSelectorProps {
  currentFormation: FormationKey;
  onSelectFormation: (key: FormationKey) => void;
}

export const FormationSelector: React.FC<FormationSelectorProps> = ({
  currentFormation,
  onSelectFormation,
}) => {
  const formationKeys = Object.keys(FORMATIONS) as FormationKey[];

  return (
    <div className="formation-bar">
      <div className="formation-label">
        <LayoutGrid size={18} />
        <span>DİZİLİŞ SEÇ:</span>
      </div>

      <div className="formation-pills">
        {formationKeys.map((key) => {
          const isSelected = currentFormation === key;
          return (
            <button
              key={key}
              className={`formation-pill ${isSelected ? 'active' : ''}`}
              onClick={() => onSelectFormation(key)}
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
};
