import React from 'react';
import { Users, Zap, Trash2, Download, CheckCircle } from 'lucide-react';

interface SquadSummaryBarProps {
  summary: {
    total: number;
    available: number;
    doubtful: number;
    injured: number;
    suspended: number;
  };
  lineupCount: number;
  onAutoFill: () => void;
  onClear: () => void;
  onExport: () => void;
}

export const SquadSummaryBar: React.FC<SquadSummaryBarProps> = ({
  summary,
  lineupCount,
  onAutoFill,
  onClear,
  onExport,
}) => {
  return (
    <div className="squad-summary-bar">
      <div className="summary-pills">
        <div className="summary-item avail" title="Mevcut ve Oynayabilir Oyuncular">
          <span className="dot dot-available"></span>
          <span className="count">{summary.available}</span>
          <span className="label">Oynayabilir</span>
        </div>

        <div className="summary-item doubt" title="Son Durumu Beklenen Şüpheli Oyuncular">
          <span className="dot dot-doubtful"></span>
          <span className="count">{summary.doubtful}</span>
          <span className="label">Şüpheli</span>
        </div>

        <div className="summary-item inj" title="Sakat Oyuncular">
          <span className="dot dot-injured"></span>
          <span className="count">{summary.injured}</span>
          <span className="label">Sakat</span>
        </div>

        <div className="summary-item susp" title="Cezalı Oyuncular">
          <span className="dot dot-suspended"></span>
          <span className="count">{summary.suspended}</span>
          <span className="label">Cezalı</span>
        </div>
      </div>

      <div className="lineup-counter-box">
        <Users size={16} />
        <span className="lineup-title">Seçilen 11:</span>
        <span className={`lineup-fraction ${lineupCount === 11 ? 'complete' : ''}`}>
          {lineupCount} / 11
        </span>
        {lineupCount === 11 && <CheckCircle size={16} className="complete-icon" />}
      </div>

      <div className="quick-actions">
        <button className="btn btn-autofill" onClick={onAutoFill} title="En uygun oyuncularla ilk 11'i doldur">
          <Zap size={15} />
          <span>Otomatik 11 Kur</span>
        </button>

        <button className="btn btn-clear" onClick={onClear} title="Kadroyu sıfırla">
          <Trash2 size={15} />
          <span>Temizle</span>
        </button>

        <button className="btn btn-export" onClick={onExport} title="Kadroyu Görsel (PNG) olarak indir">
          <Download size={15} />
          <span>Görsel İndir</span>
        </button>
      </div>
    </div>
  );
};
