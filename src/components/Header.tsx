import React from 'react';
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
            <img 
              src="https://upload.wikimedia.org/wikipedia/tr/8/86/Fenerbah%C3%A7e_SK.png" 
              alt="Fenerbahçe Crest"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }} 
            />
            <div className="crest-fallback">FB</div>
          </div>
          <div className="brand-text">
            <h1>FENERBAHÇE S.K.</h1>
            <p className="subtitle">Taktik Kadro Kurucu & Maç Analiz Sistemi</p>
          </div>
        </div>

        <div className="header-actions">
          <div className="cache-info-box">
            <div className="status-row">
              {getStatusBadge()}
              <button 
                className={`refresh-btn ${isRefreshing ? 'spinning' : ''}`}
                onClick={onRefresh}
                disabled={isRefreshing}
                title="Transfermarkt'tan canlı verileri yenile"
              >
                <RefreshCw size={16} />
                <span>Verileri Yenile</span>
              </button>
            </div>
            <div className="timestamp-row">
              <Clock size={13} />
              <span>Son Güncelleme: {metadata?.lastUpdatedFormatted || 'Bilinmiyor'}</span>
            </div>
            {metadata?.message && (
              <div className="meta-warning">
                {metadata.message}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fixture Banner */}
      {fixture && (
        <div className="fixture-banner">
          <div className="fixture-label">
            <Trophy size={14} />
            <span>SONRAKİ MAÇ | {fixture.competition}</span>
          </div>

          <div className="matchup-container">
            <div className="team-box home-team">
              <span className="team-name">{fixture.homeTeam.toUpperCase()}</span>
              <span className="badge-ha">{fixture.homeOrAway === 'HOME' ? 'İÇ SAHA' : 'DEPLASMAN'}</span>
            </div>

            <div className="versus-box">
              <span className="vs-badge">VS</span>
            </div>

            <div className="team-box away-team">
              {fixture.opponentLogo && (
                <img src={fixture.opponentLogo} alt={fixture.opponent.name} className="opp-logo" />
              )}
              <span className="team-name">{fixture.awayTeam.toUpperCase()}</span>
            </div>
          </div>

          <div className="fixture-meta">
            <span><Calendar size={14} /> {fixture.formattedDate}</span>
            <span><MapPin size={14} /> {fixture.venue}</span>
          </div>
        </div>
      )}
    </header>
  );
};
