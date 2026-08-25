import React, { useState, useEffect } from 'react';
import { Player, FormationConfig, SlotCoordinate, Fixture, CacheMetadata, PositionCategory, FormationKey } from './types';
import { FORMATIONS } from './config/formations';
import { rankPlayersForSlot } from './config/positionFitEngine';
import { Header } from './components/Header';
import { FormationSelector } from './components/FormationSelector';
import { SquadSummaryBar } from './components/SquadSummaryBar';
import { TacticalPitch } from './components/TacticalPitch';
import { SubstitutesBench } from './components/SubstitutesBench';
import { PlayerSelectModal } from './components/PlayerSelectModal';
import { DuplicateSwapModal } from './components/DuplicateSwapModal';
import { MatchSquadModal } from './components/MatchSquadModal';

import axios from 'axios';

export const App: React.FC = () => {
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [formationKey, setFormationKey] = useState<FormationKey>('4-2-3-1');
  const [lineup, setLineup] = useState<Record<string, Player | null>>({});
  const [bench, setBench] = useState<Player[]>([]);
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [metadata, setMetadata] = useState<CacheMetadata | null>(null);

  // Match Squad Feature
  const [matchSquadIds, setMatchSquadIds] = useState<number[]>([]);
  const [isMatchSquadActive, setIsMatchSquadActive] = useState<boolean>(false);
  const [showMatchSquadModal, setShowMatchSquadModal] = useState<boolean>(false);

  const [activeSlot, setActiveSlot] = useState<SlotCoordinate | null>(null);
  const [swapConflict, setSwapConflict] = useState<{
    player: Player;
    currentSlotId: string;
    currentSlotLabel: string;
    targetSlot: SlotCoordinate;
  } | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<{ type: 'info' | 'success' | 'warning' | 'error'; text: string } | null>(null);


  const currentFormation: FormationConfig = FORMATIONS[formationKey] || FORMATIONS['4-2-3-1'];

  // 1. Fetch initial squad and fixture from keyless Transfermarkt live API backend
  const fetchSquadData = async (forceRefresh = false) => {
    try {
      if (forceRefresh) setIsRefreshing(true);

      const url = forceRefresh ? '/api/squad?refresh=true' : '/api/squad';
      const response = await axios.get(url);
      const data = response.data;

      if (data.players && Array.isArray(data.players)) {
        setAllPlayers(data.players);
      }
      if (data.fixture || data.nextMatch) {
        setFixture(data.fixture || data.nextMatch);
      }
      if (data.metadata) {
        setMetadata(data.metadata);
      }
    } catch (err: any) {
      console.error('Error fetching Transfermarkt data:', err);
      setAlertMessage({
        type: 'error',
        text: '🔴 Live Transfermarkt sunucusundan veri çekilemedi.'
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSquadData();
  }, []);

  const handleRefresh = () => {
    fetchSquadData(true);
  };

  // Change formation
  const handleSelectFormation = (key: FormationKey) => {
    setFormationKey(key);
    const newForm = FORMATIONS[key];
    if (!newForm) return;

    // Retain matching slot players if possible
    const newLineup: Record<string, Player | null> = {};
    newForm.slots.forEach((slot: SlotCoordinate) => {
      newLineup[slot.id] = lineup[slot.id] || null;
    });

    setLineup(newLineup);
  };

  // Calculate summary counts
  const summary = React.useMemo(() => {
    let availableCount = 0;
    let doubtfulCount = 0;
    let injuredCount = 0;
    let suspendedCount = 0;

    allPlayers.forEach(p => {
      if (p.availability === 'AVAILABLE') availableCount++;
      else if (p.availability === 'DOUBTFUL') doubtfulCount++;
      else if (p.availability === 'INJURED') injuredCount++;
      else if (p.availability === 'SUSPENDED') suspendedCount++;
    });

    return {
      total: allPlayers.length,
      available: availableCount,
      doubtful: doubtfulCount,
      injured: injuredCount,
      suspended: suspendedCount,
    };
  }, [allPlayers]);

  // Open modal for a pitch slot
  const handleSelectSlot = (slot: SlotCoordinate) => {
    if (allPlayers.length === 0) {
      setAlertMessage({
        type: 'error',
        text: '🔴 Transfermarkt verisi çekilemedi. Oyuncu listesi şu an boş.'
      });
      return;
    }
    setActiveSlot(slot);
  };

  // Open modal for a specific bench slot index (0..11)
  const handleOpenBenchSlotModal = (benchIndex: number) => {
    if (allPlayers.length === 0) {
      setAlertMessage({
        type: 'error',
        text: '🔴 Transfermarkt verisi çekilemedi. Oyuncu listesi şu an boş.'
      });
      return;
    }
    setActiveSlot({ id: `bench-${benchIndex}`, label: 'YEDEK' as PositionCategory, x: 0, y: 0 });
  };

  // Remove player from pitch slot
  const handleRemovePlayerFromSlot = (slotId: string) => {
    setLineup(prev => ({
      ...prev,
      [slotId]: null,
    }));
  };

  // Remove player from bench by ID
  const handleRemoveBenchPlayer = (playerId: number) => {
    setBench(prev => prev.filter(p => p.id !== playerId));
  };

  // Handle choosing a player from PlayerSelectModal
  const handlePlayerChosenForSlot = (player: Player) => {
    if (!activeSlot) return;

    // Bench slot handling
    if (activeSlot.id.startsWith('bench-')) {
      const isInLineup = Object.values(lineup).some(p => p?.id === player.id);
      if (isInLineup) {
        setAlertMessage({
          type: 'error',
          text: `⚠️ ${player.name} zaten İlk 11'de yer alıyor. İlk 11'deki oyuncu yedek olarak seçilemez!`
        });
        return;
      }

      const benchIndex = parseInt(activeSlot.id.replace('bench-', ''), 10);
      setBench(prev => {
        const newBench = [...prev];
        // If player is already elsewhere on bench, remove from old slot
        const existingIdx = newBench.findIndex(b => b && b.id === player.id);
        if (existingIdx !== -1) {
          newBench.splice(existingIdx, 1);
        }

        if (!isNaN(benchIndex) && benchIndex >= 0 && benchIndex < 12) {
          newBench[benchIndex] = player;
        } else {
          newBench.push(player);
        }
        return newBench.filter(Boolean).slice(0, 12);
      });

      setActiveSlot(null);
      return;
    }

    // Pitch slot handling
    let existingSlotId: string | null = null;
    let existingSlotLabel: string = '';

    for (const [sId, p] of Object.entries(lineup)) {
      if (p && p.id === player.id) {
        existingSlotId = sId;
        const matchingSlotObj = currentFormation.slots.find((s: SlotCoordinate) => s.id === sId);
        existingSlotLabel = matchingSlotObj ? matchingSlotObj.label : sId.toUpperCase();
        break;
      }
    }

    if (existingSlotId && existingSlotId !== activeSlot.id) {
      setSwapConflict({
        player,
        currentSlotId: existingSlotId,
        currentSlotLabel: existingSlotLabel,
        targetSlot: activeSlot,
      });
      return;
    }

    setLineup(prev => ({
      ...prev,
      [activeSlot.id]: player,
    }));

    // If player was on bench, remove from bench
    setBench(prev => prev.filter(b => b.id !== player.id));
    setActiveSlot(null);
  };

  // Confirm Swap from Duplicate Modal
  const handleConfirmSwap = () => {
    if (!swapConflict) return;
    const { player, currentSlotId, targetSlot } = swapConflict;

    setLineup(prev => ({
      ...prev,
      [currentSlotId]: null,
      [targetSlot.id]: player,
    }));

    setSwapConflict(null);
    setActiveSlot(null);
  };

  // Auto-Fill Best 11 Logic
  const handleAutoFill = () => {
    if (allPlayers.length === 0) return;

    const newLineup: Record<string, Player | null> = {};
    const usedPlayerIds = new Set<number>();
    const availablePlayers = allPlayers.filter(p => p.availability === 'AVAILABLE' || p.availability === 'DOUBTFUL');

    for (const slot of currentFormation.slots) {
      const ranked = rankPlayersForSlot(availablePlayers, slot.label);
      const bestMatch = ranked.find(item => !usedPlayerIds.has(item.player.id));

      if (bestMatch) {
        newLineup[slot.id] = bestMatch.player;
        usedPlayerIds.add(bestMatch.player.id);
      } else {
        newLineup[slot.id] = null;
      }
    }

    setLineup(newLineup);
    setAlertMessage({ type: 'success', text: "Transfermarkt kadrosundaki en uygun oyuncularla ilk 11 otomatik yerleştirildi!" });
  };

  // Clear Lineup
  const handleClearLineup = () => {
    setLineup({});
    setBench([]);
  };

  const filledLineupCount = Object.values(lineup).filter(Boolean).length;
  const lineupPlayerList = Object.values(lineup).filter((p): p is Player => p !== null);

  if (isLoading) {
    return (
      <div className="app-loading-screen">
        <div className="loading-content">
          <div className="fb-spinner"></div>
          <h2>FENERBAHÇE KADRO KURUCU</h2>
          <p>Transfermarkt üzerinden güncel kadro ve maç verileri çekiliyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Alert Notification Toast */}
      {alertMessage && (
        <div className={`alert-toast alert-${alertMessage.type}`}>
          <span>{alertMessage.text}</span>
          <button className="alert-close" onClick={() => setAlertMessage(null)}>×</button>
        </div>
      )}

      {/* Header */}
      <Header
        fixture={fixture}
        metadata={metadata}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      {/* Main Layout Grid */}
      <main className="main-content-layout">
        
        {/* Controls Section */}
        <section className="controls-section">
          <FormationSelector
            currentFormation={formationKey}
            onSelectFormation={handleSelectFormation}
          />
          <SquadSummaryBar
            summary={summary}
            lineupCount={filledLineupCount}
            isMatchSquadActive={isMatchSquadActive}
            matchSquadCount={matchSquadIds.length}
            onAutoFill={handleAutoFill}
            onClear={handleClearLineup}
            onOpenMatchSquad={() => setShowMatchSquadModal(true)}
          />
        </section>

        {/* Pitch + Right Bench 2-Column Desktop Grid Container */}
        <div className="pitch-and-bench-container">
          {/* Left Column: Tactical Pitch */}
          <section className="pitch-section">
            <TacticalPitch
              formation={currentFormation}
              lineup={lineup}
              onSelectSlot={handleSelectSlot}
              onRemovePlayer={handleRemovePlayerFromSlot}
            />
          </section>

          {/* Right Column: Substitutes Bench (12 Circular Slots) */}
          <section className="bench-section-wrapper">
            <SubstitutesBench
              benchPlayers={bench}
              allPlayers={allPlayers}
              lineupPlayers={lineupPlayerList}
              onOpenBenchSlotModal={handleOpenBenchSlotModal}
              onRemoveBenchPlayer={handleRemoveBenchPlayer}
            />
          </section>
        </div>
      </main>

      {/* Player Selection Modal */}
      {activeSlot && (
        <PlayerSelectModal
          slot={activeSlot}
          allPlayers={allPlayers}
          lineup={lineup}
          benchList={bench}
          isBenchSlot={activeSlot.id.startsWith('bench-')}
          isMatchSquadActive={isMatchSquadActive}
          matchSquadIds={matchSquadIds}
          onSelectPlayer={handlePlayerChosenForSlot}
          onClose={() => setActiveSlot(null)}
        />
      )}

      {/* Duplicate Swap Modal */}
      {swapConflict && (
        <DuplicateSwapModal
          player={swapConflict.player}
          currentSlotLabel={swapConflict.currentSlotLabel}
          targetSlot={swapConflict.targetSlot}
          onConfirmSwap={handleConfirmSwap}
          onCancel={() => setSwapConflict(null)}
        />
      )}


      {/* Match Squad Modal */}
      {showMatchSquadModal && (
        <MatchSquadModal
          allPlayers={allPlayers}
          initialMatchSquadIds={matchSquadIds}
          onSave={(ids) => {
            setMatchSquadIds(ids);
            setIsMatchSquadActive(true);
            setShowMatchSquadModal(false);
            setAlertMessage({ type: 'success', text: `Kamp kadrosu başarıyla kaydedildi (${ids.length} Oyuncu)` });
          }}
          onClose={() => setShowMatchSquadModal(false)}
          onDisable={() => {
            setIsMatchSquadActive(false);
            setShowMatchSquadModal(false);
            setAlertMessage({ type: 'info', text: 'Kamp kadrosu filtresi kapatıldı. Tüm takım seçilebilir.' });
          }}
        />
      )}

    </div>
  );
};

export default App;
