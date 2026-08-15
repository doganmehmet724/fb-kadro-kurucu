import React, { useState } from 'react';
import { Fixture, CacheMetadata } from '../types';
import { RefreshCw, Calendar, MapPin, Trophy, ShieldAlert, Clock } from 'lucide-react';

interface HeaderProps {
  fixture: Fixture | null;
  metadata: CacheMetadata | null;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  fixture,
  metadata,
  onRefresh,
  isRefreshing,
}) => {
  const [imgError, setImgError] = useState(false);

  const getStatusBadge = () => {
    if (!metadata) return null;

    switch (metadata.status) {
      case 'LIVE_API':
        return (
          <span className="status-badge status-live" title="Canlı Transfermarkt verisi kullanılıyor">
            <span className="dot dot-live"></span>
            🟢 TRANSFERMARKT
          </span>
        );
      case 'CACHE':
        return (
          <span className="status-badge status-cache" title={metadata.message || 'Son başarılı Transfermarkt önbellek verisi'}>
            <span className="dot dot-cache"></span>
            🟡 ÖNBELLEK
          </span>
        );
      case 'NO_DATA':
      default:
        return (
          <span className="status-badge status-nodata" title="Transfermarkt verileri şu anda alınamıyor">
            <ShieldAlert size={14} />
            🔴 VERİ ALINAMIYOR
          </span>
        );
    }
  };

  return (
    <header className="app-header">
      <div className="header-top">
        <div className="brand-container">
          <div className="fb-crest">
            {!imgError ? (
              <img 
                src="https://upload.wikimedia.org/wikipedia/tr/8/86/Fenerbah%C3%A7e_SK.png" 
                alt="Fenerbahçe Crest"
                onError={() => setImgError(true)} 
              />
            ) : (
              <div className="crest-fallback">FB</div>
            )}
          </div>

          <div className="brand-titles">
            <h1>FENERBAHÇE S.K.</h1>
            <p>Taktik Kadro Kurucu & Maç Analiz Sistemi</p>
          </div>
        </div>

        <div className="header-actions">
          {getStatusBadge()}
          <button 
            className={`btn-refresh ${isRefreshing ? 'spinning' : ''}`}
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Transfermarkt verilerini canlı güncelle"
          >
            <RefreshCw size={14} />
            <span>Verileri Yenile</span>
          </button>
        </div>
      </div>

      {/* Next Match Fixture Banner */}
      {fixture && (
        <div className="header-fixture-bar">
          <div className="fixture-label">
            <Trophy size={14} />
            <span>SIRADAKİ MAÇ:</span>
          </div>

          <div className="matchup-container">
            <div className="team-box">
              {fixture.homeOrAway === 'AWAY' && fixture.opponentLogo && (
                <img src={fixture.opponentLogo} alt={fixture.opponent.name} className="opp-logo" />
              )}
              <span className="team-name">{fixture.homeTeam}</span>
              {fixture.homeOrAway === 'HOME' && <span className="badge-ha">EV SAHİBİ</span>}
            </div>

            <span className="vs-badge">VS</span>

            <div className="team-box">
              {fixture.homeOrAway === 'HOME' && fixture.opponentLogo && (
                <img src={fixture.opponentLogo} alt={fixture.opponent.name} className="opp-logo" />
              )}
              <span className="team-name">{fixture.awayTeam}</span>
              {fixture.homeOrAway === 'AWAY' && <span className="badge-ha">DEPLASMAN</span>}
            </div>
          </div>

          <div className="fixture-meta">
            <span><Calendar size={13} /> {fixture.formattedDate}</span>
            <span><MapPin size={13} /> {fixture.venue}</span>
            <span><Clock size={13} /> {fixture.competition}</span>
          </div>

          {metadata?.lastUpdated && (
            <div className="cache-timestamp">
              ⏱️ Son Güncelleme: {metadata.lastUpdated}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
