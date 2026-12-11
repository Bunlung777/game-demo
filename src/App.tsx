import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sound8bit } from './audio/sound8bit';
import { ArenaCanvas } from './canvas/ArenaCanvas';
import { AuthModal } from './components/AuthModal';
import { BattlePanel, type FarmLoopTotals } from './components/BattlePanel';
import { FeaturedEventModal } from './components/FeaturedEventModal';
import { ForgeTab } from './components/ForgeTab';
import { GachaSummonOverlay } from './components/GachaSummonOverlay';
import { GachaTab } from './components/GachaTab';
import { ModesTab } from './components/ModesTab';
import { PartyTab } from './components/PartyTab';
import { QuestModal } from './components/QuestModal';
import { UltimateCutInOverlay } from './components/UltimateCutInOverlay';
import { FEATURED_EVENT_STAGES } from './data/featuredEvent';
import { MONTHLY_EVENT_STAGES } from './data/rpgQuests';
import {
  applyBattleVictoryRewards,
  createBattle,
  executeAllySkill,
  executeNextEnemyTurn,
  getNextCampaignStageCoords,
  pickAutoSkillId,
  sweepDungeonStage,
} from './engine/battleEngine';
import {
  ascendHero,
  attemptEnhanceItem,
  attemptEnhanceRune,
  autoEquipActiveTeam,
  autoEquipRunesForHero,
  awakenHeroWithShard,
  claimBeginnerGrandReward,
  claimBeginnerQuest,
  claimCodexReward,
  claimFeaturedEventMission,
  claimMonthlyQuest,
  computeActiveTeamPower,
  createInitialSave,
  equipItemForHero,
  equipRuneForHero,
  evolveItemWithDuplicate,
  feedHeroPotion,
  getClaimableEventMissionCount,
  getClaimableQuestCount,
  getPullCostPreview,
  getUnclaimedCodexIds,
  isFreshUnplayedSave,
  loadSave,
  parseSaveJson,
  persistSave,
  pullGacha,
  rerollItemSubStats,
  rerollRuneSubStats,
  shouldPreferCloudSave,
  toggleHeroInActiveTeam,
  unequipRuneFromHero,
} from './engine/gameEngine';
import {
  loadCloudSave,
  saveToCloud,
  signInWithGoogle,
  signOutGoogle,
  subscribeAuthState,
  subscribeCloudSave,
  type CloudUserInfo,
} from './services/firebase';
import type {
  BannerId,
  BattleActionVisual,
  BattleState,
  CampaignDifficulty,
  DungeonId,
  DungeonSweepSummary,
  DungeonTier,
  GachaPullResult,
  SaveState,
  TabKey,
} from './types/game';

interface ToastMsg {
  id: number;
  text: string;
  tone: 'info' | 'gold' | 'success';
}

export const App: React.FC = () => {
  const [state, setState] = useState<SaveState>(() => loadSave());
  const [battle, setBattle] = useState<BattleState>(() =>
    createBattle(loadSave(), { mode: 'campaign' })
  );
  const [activeTab, setActiveTab] = useState<TabKey>('battle');
  const [autoBattle, setAutoBattle] = useState(false);
  const [autoRepeat, setAutoRepeat] = useState(false);
  const [autoAdvanceStory, setAutoAdvanceStory] = useState(false);
  const [farmLoopTotals, setFarmLoopTotals] = useState<FarmLoopTotals>({
    runs: 0,
    coins: 0,
    gems: 0,
    expPotions: 0,
    ascensionShards: 0,
    forgeStones: 0,
    sweepTickets: 0,
    runes: 0,
  });
  const [lastSweepSummary, setLastSweepSummary] = useState<DungeonSweepSummary | null>(null);
  const [fastSpeed, setFastSpeed] = useState(false);
  const [summonResult, setSummonResult] = useState<GachaPullResult | null>(null);
  const [activeCutIn, setActiveCutIn] = useState<BattleActionVisual | null>(null);
  const [showQuestModal, setShowQuestModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<number | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const rewardAppliedSeqRef = useRef<number | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);
  const lastCutInSeqRef = useRef<number>(0);
  const stateRef = useRef<SaveState>(state);
  stateRef.current = state;
  const cloudReadyUidRef = useRef<string | null>(null);
  const lastSyncedUpdatedAtRef = useRef<number>(0);

  const showToast = (text: string, tone: ToastMsg['tone'] = 'info') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => {
    sound8bit.setEnabled(state.soundEnabled);
    persistSave(state);

    // Only auto-upload AFTER initial Cloud load has completed for this user,
    // never overwrite Cloud with an unplayed starter save, and never re-upload
    // the exact timestamp we just received from Cloud.
    if (
      cloudUser &&
      cloudReadyUidRef.current === cloudUser.uid &&
      state.updatedAtMs > 0 &&
      state.updatedAtMs !== lastSyncedUpdatedAtRef.current &&
      !isFreshUnplayedSave(state)
    ) {
      if (cloudSyncTimerRef.current) window.clearTimeout(cloudSyncTimerRef.current);
      setSyncStatus('syncing');
      const snapshotToSave = state;
      cloudSyncTimerRef.current = window.setTimeout(() => {
        saveToCloud(cloudUser.uid, snapshotToSave)
          .then(() => {
            lastSyncedUpdatedAtRef.current = snapshotToSave.updatedAtMs;
            setLastCloudSyncAt(Date.now());
            setAuthError(null);
            setSyncStatus('synced');
          })
          .catch((err) => {
            setSyncStatus('error');
            setAuthError(
              err instanceof Error ? `ซิงก์ขึ้น Cloud ไม่สำเร็จ: ${err.message}` : 'ซิงก์ขึ้น Cloud ไม่สำเร็จ'
            );
          });
      }, 900);
    }
  }, [state, cloudUser]);

  useEffect(() => {
    let unsubCloudDoc: (() => void) | null = null;
    let activeRunId = 0;

    const unsubAuth = subscribeAuthState((u) => {
      activeRunId += 1;
      const runId = activeRunId;

      if (unsubCloudDoc) {
        unsubCloudDoc();
        unsubCloudDoc = null;
      }
      if (cloudSyncTimerRef.current) {
        window.clearTimeout(cloudSyncTimerRef.current);
        cloudSyncTimerRef.current = null;
      }
      cloudReadyUidRef.current = null;
      setCloudUser(u);

      if (!u) {
        setSyncStatus('idle');
        setLastCloudSyncAt(null);
        return;
      }

      setSyncStatus('syncing');
      setAuthError(null);

      loadCloudSave(u.uid)
        .then(async (cloudSave) => {
          if (runId !== activeRunId) return;
          const local = stateRef.current;

          if (cloudSave && shouldPreferCloudSave(local, cloudSave)) {
            lastSyncedUpdatedAtRef.current = cloudSave.updatedAtMs;
            setState(cloudSave);
            setBattle(createBattle(cloudSave, { mode: 'campaign' }));
            setLastCloudSyncAt(Date.now());
            showToast(`โหลดเซฟจาก Google (${u.displayName}) สำเร็จ!`, 'success');
          } else if (!isFreshUnplayedSave(local)) {
            const toUpload =
              local.updatedAtMs > 0 ? local : { ...local, updatedAtMs: Date.now() };
            await saveToCloud(u.uid, toUpload);
            if (runId !== activeRunId) return;
            lastSyncedUpdatedAtRef.current = toUpload.updatedAtMs;
            if (toUpload !== local) setState(toUpload);
            setLastCloudSyncAt(Date.now());
          } else if (cloudSave) {
            lastSyncedUpdatedAtRef.current = cloudSave.updatedAtMs;
            setState(cloudSave);
            setBattle(createBattle(cloudSave, { mode: 'campaign' }));
            setLastCloudSyncAt(Date.now());
          }

          cloudReadyUidRef.current = u.uid;
          setSyncStatus('synced');

          // Live real-time listener: syncs automatically when another device updates Cloud!
          unsubCloudDoc = subscribeCloudSave(
            u.uid,
            (remoteSave) => {
              if (runId !== activeRunId || cloudReadyUidRef.current !== u.uid) return;
              const current = stateRef.current;
              const isNewer =
                (isFreshUnplayedSave(current) && !isFreshUnplayedSave(remoteSave)) ||
                (remoteSave.updatedAtMs > current.updatedAtMs &&
                  remoteSave.updatedAtMs !== lastSyncedUpdatedAtRef.current);
              if (isNewer) {
                lastSyncedUpdatedAtRef.current = remoteSave.updatedAtMs;
                setState(remoteSave);
                setBattle(createBattle(remoteSave, { mode: 'campaign' }));
                setLastCloudSyncAt(Date.now());
                setSyncStatus('synced');
                showToast('อัปเดตเซฟล่าสุดจากอีกเครื่องอัตโนมัติแล้ว!', 'success');
              }
            },
            (err) => {
              setSyncStatus('error');
              setAuthError(`รับข้อมูล Real-time ไม่สำเร็จ: ${err.message}`);
            }
          );
        })
        .catch((err) => {
          if (runId !== activeRunId) return;
          setSyncStatus('error');
          setAuthError(
            err instanceof Error ? `เชื่อมต่อ Cloud ไม่สำเร็จ: ${err.message}` : 'เชื่อมต่อ Cloud ไม่สำเร็จ'
          );
        });
    });

    return () => {
      activeRunId += 1;
      if (unsubCloudDoc) unsubCloudDoc();
      unsubAuth();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger Big Full-Screen Ultimate Cut-In for Epic/Legendary/Mythic Heroes!
  useEffect(() => {
    const act = battle.lastAction;
    if (act && act.isBigUltCutIn && act.seq !== lastCutInSeqRef.current) {
      lastCutInSeqRef.current = act.seq;
      sound8bit.playGachaReveal('mythic');
      setActiveCutIn(act);
    }
  }, [battle.lastAction]);

  // Step Enemy Turns & AUTO Battle turns (pauses while Big Ultimate Cut-In plays!)
  useEffect(() => {
    if (activeTab !== 'battle' || activeCutIn) return;

    const lastTier = battle.lastAction?.skillTier;
    const heavyBonusMs =
      lastTier === 'ult'
        ? fastSpeed
          ? 200
          : 320
        : lastTier === 's3'
          ? fastSpeed
            ? 140
            : 220
          : 0;

    if (battle.phase === 'enemy_turn') {
      const id = window.setTimeout(() => {
        setBattle((prev) => {
          const next = executeNextEnemyTurn(prev);
          if (next.lastAction && next.lastAction.seq !== prev.lastAction?.seq) {
            sound8bit.playBattleActionSfx(next.lastAction);
          }
          return next;
        });
      }, (fastSpeed ? 740 : 1050) + heavyBonusMs);
      return () => window.clearTimeout(id);
    }

    if (battle.phase === 'player_turn' && autoBattle) {
      const id = window.setTimeout(() => {
        setBattle((prev) => {
          const sk = pickAutoSkillId(prev);
          if (!sk) return prev;
          const next = executeAllySkill(prev, sk);
          if (next.lastAction && !next.lastAction.isBigUltCutIn) {
            sound8bit.playBattleActionSfx(next.lastAction);
          }
          return next;
        });
      }, (fastSpeed ? 820 : 1180) + heavyBonusMs);
      return () => window.clearTimeout(id);
    }
  }, [battle, autoBattle, fastSpeed, activeTab, activeCutIn]);

  // Victory Rewards
  useEffect(() => {
    if (battle.phase !== 'victory' || battle.rewards) return;
    const seqKey = battle.lastAction?.seq ?? -1;
    if (rewardAppliedSeqRef.current === seqKey) return;
    rewardAppliedSeqRef.current = seqKey;

    const { nextState, rewards } = applyBattleVictoryRewards(state, battle);
    setState(nextState);
    setBattle((prev) => ({ ...prev, rewards }));

    if (autoRepeat || (autoAdvanceStory && battle.mode === 'campaign')) {
      setFarmLoopTotals((prev) => ({
        runs: prev.runs + 1,
        coins: prev.coins + rewards.coins,
        gems: prev.gems + rewards.gems,
        expPotions: prev.expPotions + rewards.expPotions,
        ascensionShards: prev.ascensionShards + rewards.ascensionShards,
        forgeStones: prev.forgeStones + rewards.forgeStones,
        sweepTickets: prev.sweepTickets + (rewards.sweepTickets ?? 0),
        runes: prev.runes + (rewards.droppedRunes?.length ?? 0),
      }));
    }

    if (battle.enemies.some((e) => e.isBoss)) {
      sound8bit.playBossFanfare();
    } else {
      sound8bit.playMonsterDefeat();
    }
  }, [battle, state, autoRepeat, autoAdvanceStory]);

  // Auto-Advance Story: automatically enters the next Campaign stage after Victory, or pauses cleanly on Defeat!
  useEffect(() => {
    if (!autoAdvanceStory || battle.mode !== 'campaign') return;
    if (battle.phase === 'defeat') {
      setAutoAdvanceStory(false);
      showToast('หยุดลุยด่านเนื้อเรื่องอัตโนมัติเนื่องจากทีมพ่ายแพ้', 'info');
      return;
    }
    if (activeTab !== 'battle' || activeCutIn || battle.phase !== 'victory' || !battle.rewards) {
      return;
    }
    const delayMs = fastSpeed ? 880 : 1250;
    const id = window.setTimeout(() => {
      const diff: CampaignDifficulty = battle.campaignDifficulty ?? 'normal';
      const nextCoords = getNextCampaignStageCoords(battle.zoneIndex, battle.stageIndex);
      rewardAppliedSeqRef.current = null;
      setBattle(
        createBattle(state, {
          mode: 'campaign',
          zoneIndex: nextCoords.zoneIndex,
          stageIndex: nextCoords.stageIndex,
          campaignDifficulty: diff,
        })
      );
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [autoAdvanceStory, battle, activeTab, activeCutIn, fastSpeed, state]);

  // Auto-Repeat Loop Farm: automatically restarts the same stage after Victory, or pauses cleanly on Defeat!
  useEffect(() => {
    if (!autoRepeat) return;
    if (battle.phase === 'defeat') {
      setAutoRepeat(false);
      showToast('หยุดลูปฟาร์มอัตโนมัติเนื่องจากทีมพ่ายแพ้', 'info');
      return;
    }
    if (activeTab !== 'battle' || activeCutIn || battle.phase !== 'victory' || !battle.rewards) {
      return;
    }
    const delayMs = fastSpeed ? 860 : 1220;
    const id = window.setTimeout(() => {
      rewardAppliedSeqRef.current = null;
      setBattle(
        createBattle(state, {
          mode: battle.mode,
          zoneIndex: battle.zoneIndex,
          stageIndex: battle.stageIndex,
          campaignDifficulty: battle.campaignDifficulty,
          dungeonId: battle.dungeonId,
          dungeonTier: battle.dungeonTier,
          towerFloor: battle.towerFloor,
          monthlyStageIndex: battle.monthlyStageIndex,
          eventStageIndex: battle.eventStageIndex,
        })
      );
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [autoRepeat, battle, activeTab, activeCutIn, fastSpeed, state]);

  const { totalPower, partyLuck } = useMemo(() => computeActiveTeamPower(state), [state]);
  const unclaimedCodexCount = useMemo(() => getUnclaimedCodexIds(state).length, [state]);
  const claimableQuestCount = useMemo(() => getClaimableQuestCount(state), [state]);
  const claimableEventCount = useMemo(() => getClaimableEventMissionCount(state), [state]);
  const canAffordPull = useMemo(() => getPullCostPreview(state, 1).canAfford, [state]);
  const hasForgeEvolves = useMemo(
    () => Object.values(state.ownedItems).some((o) => o.duplicates > 0 && o.stars < 5),
    [state.ownedItems]
  );

  const handleEnhanceItem = (itemId: string) => {
    const res = attemptEnhanceItem(state, itemId);
    updateStateAndSyncBattleIfNeeded(res.nextState, res.succeeded);
    if (res.succeeded) {
      sound8bit.playUpgrade();
      showToast(`ตีบวกสำเร็จเป็น +${res.nextLevel}! (โอกาส ${res.ratePct}%) พลังพุ่งขึ้นแล้ว!`, 'gold');
    } else {
      sound8bit.playClick();
      showToast(
        `ตีบวกพลาด! (โอกาส ${res.ratePct}%) ไม่ลดขั้น · รับโบนัสโอกาสสำเร็จ +10% ในครั้งถัดไป!`,
        'info'
      );
    }
  };

  const handleEnhanceRune = (runeId: string) => {
    const res = attemptEnhanceRune(state, runeId);
    updateStateAndSyncBattleIfNeeded(res.nextState, res.succeeded);
    if (res.succeeded) {
      sound8bit.playUpgrade();
      showToast(`ตีบวกรูนสำเร็จเป็น +${res.nextLevel}! (โอกาส ${res.ratePct}%)`, 'gold');
    } else {
      sound8bit.playClick();
      showToast(
        `ตีบวกรูนพลาด! (โอกาส ${res.ratePct}%) ไม่ลดขั้น · รับโบนัสโอกาสสำเร็จ +10% ในครั้งถัดไป!`,
        'info'
      );
    }
  };

  const handleUseSkill = (skillId: string) => {
    if (battle.phase !== 'player_turn' || activeCutIn) return;
    const next = executeAllySkill(battle, skillId);
    if (next.lastAction && !next.lastAction.isBigUltCutIn) {
      sound8bit.playBattleActionSfx(next.lastAction);
    }
    setBattle(next);
  };

  const startFreshBattle = (
    opts: Parameters<typeof createBattle>[1],
    customState: SaveState = state
  ) => {
    rewardAppliedSeqRef.current = null;
    setBattle(createBattle(customState, opts));
    setActiveTab('battle');
  };

  const handleNextStage = () => {
    sound8bit.playClick();
    if (battle.mode === 'tower') {
      startFreshBattle({ mode: 'tower', towerFloor: (battle.towerFloor ?? 1) + 1 });
    } else if (battle.mode === 'event') {
      const nextEv = Math.min(
        FEATURED_EVENT_STAGES.length - 1,
        (battle.eventStageIndex ?? 0) + 1
      );
      startFreshBattle({ mode: 'event', eventStageIndex: nextEv });
    } else if (battle.mode === 'monthly') {
      const nextMonthly = Math.min(
        MONTHLY_EVENT_STAGES.length - 1,
        (battle.monthlyStageIndex ?? 0) + 1
      );
      startFreshBattle({ mode: 'monthly', monthlyStageIndex: nextMonthly });
    } else if (battle.mode === 'dungeon') {
      startFreshBattle({
        mode: 'dungeon',
        dungeonId: battle.dungeonId,
        dungeonTier: battle.dungeonTier,
      });
    } else {
      const diff: CampaignDifficulty = battle.campaignDifficulty ?? 'normal';
      const nextCoords = getNextCampaignStageCoords(battle.zoneIndex, battle.stageIndex);
      startFreshBattle({
        mode: 'campaign',
        zoneIndex: nextCoords.zoneIndex,
        stageIndex: nextCoords.stageIndex,
        campaignDifficulty: diff,
      });
    }
  };

  const handleRetryBattle = () => {
    sound8bit.playClick();
    startFreshBattle({
      mode: battle.mode,
      zoneIndex: battle.zoneIndex,
      stageIndex: battle.stageIndex,
      campaignDifficulty: battle.campaignDifficulty,
      dungeonId: battle.dungeonId,
      dungeonTier: battle.dungeonTier,
      towerFloor: battle.towerFloor,
      monthlyStageIndex: battle.monthlyStageIndex,
      eventStageIndex: battle.eventStageIndex,
    });
  };

  const handleGachaPull = (bannerId: BannerId, count: 1 | 10 | 100) => {
    const pulled = pullGacha(state, bannerId, count);
    if (!pulled) return;
    setState(pulled.nextState);
    setSummonResult(pulled.result);
  };

  const updateStateAndSyncBattleIfNeeded = (next: SaveState, rebuildBattle = false) => {
    setState(next);
    if (rebuildBattle) {
      rewardAppliedSeqRef.current = null;
      setBattle(
        createBattle(next, {
          mode: battle.mode,
          zoneIndex: battle.zoneIndex,
          stageIndex: battle.stageIndex,
          campaignDifficulty: battle.campaignDifficulty,
          dungeonId: battle.dungeonId,
          dungeonTier: battle.dungeonTier,
          towerFloor: battle.towerFloor,
          monthlyStageIndex: battle.monthlyStageIndex,
          eventStageIndex: battle.eventStageIndex,
        })
      );
    }
  };

  return (
    <div className="app-viewport">
      <div className="app-shell">
        <header className="top-hud">
          <div className="brand-block">
            <span className="brand-title">QUESTBIT</span>
            <span className="hud-cp-tag">CP {totalPower.toLocaleString()}</span>
          </div>

          <div className="hud-currencies">
            <div className="currency-pill coin-color" title="เหรียญทอง">
              <span className="dot-coin" />
              <span>{state.coins}G</span>
            </div>
            <button
              type="button"
              className="currency-pill gem-color"
              title="เพชรกาชา"
              onClick={() => {
                sound8bit.playClick();
                setActiveTab('gacha');
              }}
            >
              <span className="dot-gem" />
              <span>{state.gems}</span>
            </button>
            <button
              type="button"
              className="event-hud-pill"
              onClick={() => {
                sound8bit.playClick();
                setShowEventModal(true);
              }}
              title="กิจกรรมหน้าตู้ตัวละครใหม่"
            >
              <span>อีเวนต์</span>
              {claimableEventCount > 0 && (
                <span className="quest-hud-badge">{claimableEventCount}</span>
              )}
            </button>
            <button
              type="button"
              className="quest-hud-pill"
              onClick={() => {
                sound8bit.playClick();
                setShowQuestModal(true);
              }}
              title="ภารกิจมือใหม่ & ประจำเดือน"
            >
              <span>ภารกิจ</span>
              {claimableQuestCount > 0 && (
                <span className="quest-hud-badge">{claimableQuestCount}</span>
              )}
            </button>
            <button
              type="button"
              className={`account-pill ${cloudUser ? 'account-pill-signed' : ''}`}
              onClick={() => {
                sound8bit.playClick();
                setShowAuthModal(true);
              }}
            >
              {cloudUser ? 'Cloud ✓' : 'Login'}
            </button>
          </div>
        </header>

        {toast && (
          <div className={`toast-banner toast-${toast.tone}`} role="status">
            {toast.text}
          </div>
        )}

        <main className="main-content">
          {activeTab === 'battle' && (
            <div className="battle-screen-layout">
              <ArenaCanvas
                battle={battle}
                ownedHeroes={state.ownedHeroes}
                ownedItems={state.ownedItems}
                paused={Boolean(activeCutIn)}
                fastSpeed={fastSpeed}
                onSelectEnemy={(id) => {
                  sound8bit.playClick();
                  setBattle((prev) => ({ ...prev, selectedEnemyId: id }));
                }}
              />

              <BattlePanel
                battle={battle}
                ownedHeroes={state.ownedHeroes}
                autoBattle={autoBattle}
                autoRepeat={autoRepeat}
                autoAdvanceStory={autoAdvanceStory}
                farmLoopTotals={farmLoopTotals}
                fastSpeed={fastSpeed}
                onToggleAuto={() => {
                  sound8bit.playClick();
                  setAutoBattle((v) => !v);
                }}
                onToggleAutoAdvanceStory={() => {
                  sound8bit.playClick();
                  setAutoAdvanceStory((prev) => {
                    const next = !prev;
                    if (next) {
                      setAutoRepeat(false);
                      setAutoBattle(true);
                      setFarmLoopTotals({
                        runs: 0,
                        coins: 0,
                        gems: 0,
                        expPotions: 0,
                        ascensionShards: 0,
                        forgeStones: 0,
                        sweepTickets: 0,
                        runes: 0,
                      });
                      showToast(
                        'เปิดลุยด่านเนื้อเรื่องอัตโนมัติแล้ว! จบด่านเมื่อไหร่ระบบจะไปด่านถัดไปให้เอง',
                        'success'
                      );
                    }
                    return next;
                  });
                }}
                onToggleAutoRepeat={() => {
                  sound8bit.playClick();
                  setAutoRepeat((prev) => {
                    const next = !prev;
                    if (next) {
                      setAutoAdvanceStory(false);
                      setAutoBattle(true);
                      setFarmLoopTotals({
                        runs: 0,
                        coins: 0,
                        gems: 0,
                        expPotions: 0,
                        ascensionShards: 0,
                        forgeStones: 0,
                        sweepTickets: 0,
                        runes: 0,
                      });
                      showToast('เปิดลูปฟาร์มอัตโนมัติแล้ว! ระบบจะสู้และเริ่มรอบใหม่ให้เอง', 'success');
                    }
                    return next;
                  });
                }}
                onToggleFast={() => {
                  sound8bit.playClick();
                  setFastSpeed((v) => !v);
                }}
                onSelectEnemy={(id) => {
                  sound8bit.playClick();
                  setBattle((prev) => ({ ...prev, selectedEnemyId: id }));
                }}
                onUseSkill={handleUseSkill}
                onNextStage={handleNextStage}
                onRetryBattle={handleRetryBattle}
                onGoToGacha={() => {
                  sound8bit.playClick();
                  setActiveTab('gacha');
                }}
              />
            </div>
          )}

          {activeTab === 'modes' && (
            <ModesTab
              partyCp={totalPower}
              materials={state.materials}
              clearedDungeonTiers={state.clearedDungeonTiers ?? {}}
              lastSweepSummary={lastSweepSummary}
              monthly={state.monthly}
              campaignZone={state.campaignZone}
              campaignStage={state.campaignStage}
              highestZoneUnlocked={state.highestZoneUnlocked}
              campaignProgressByDiff={state.campaignProgressByDiff}
              highestTowerFloor={state.highestTowerFloor}
              onStartCampaign={(z, s, diff: CampaignDifficulty) => {
                sound8bit.playClick();
                startFreshBattle({
                  mode: 'campaign',
                  zoneIndex: z,
                  stageIndex: s,
                  campaignDifficulty: diff,
                });
              }}
              onStartDungeon={(dId: DungeonId, tier: DungeonTier) => {
                sound8bit.playClick();
                startFreshBattle({ mode: 'dungeon', dungeonId: dId, dungeonTier: tier });
              }}
              onSweepDungeon={(dId: DungeonId, tier: DungeonTier, runs: 1 | 5 | 10) => {
                const res = sweepDungeonStage(state, dId, tier, runs);
                if (!res) {
                  showToast('ต้องผ่านด่านนี้ก่อน และมีตั๋วกวาดล้างเพียงพอ!', 'info');
                  return;
                }
                sound8bit.playUpgrade();
                setState(res.nextState);
                setLastSweepSummary(res.summary);
                showToast(
                  `กวาดล้างด่าน ${tier} สำเร็จ ${runs} รอบ! รับของรางวัลทันทีแล้ว`,
                  'gold'
                );
              }}
              onDismissSweepSummary={() => setLastSweepSummary(null)}
              onStartTower={(floor) => {
                sound8bit.playClick();
                startFreshBattle({ mode: 'tower', towerFloor: floor });
              }}
              onStartMonthlyStage={(mIdx) => {
                sound8bit.playClick();
                startFreshBattle({ mode: 'monthly', monthlyStageIndex: mIdx });
              }}
            />
          )}

          {activeTab === 'gacha' && (
            <GachaTab
              state={state}
              luckStat={partyLuck}
              eventClaimableCount={claimableEventCount}
              onPull={handleGachaPull}
              onOpenEvent={() => {
                sound8bit.playClick();
                setShowEventModal(true);
              }}
            />
          )}

          {activeTab === 'party' && (
            <PartyTab
              state={state}
              onToggleInTeam={(heroId) => {
                sound8bit.playClick();
                const next = toggleHeroInActiveTeam(state, heroId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('อัปเดตสมาชิกทีมต่อสู้แล้ว!', 'info');
              }}
              onFeedPotion={(heroId, count) => {
                sound8bit.playLevelUp();
                const next = feedHeroPotion(state, heroId, count);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('ดื่มน้ำยาอัปเลเวลฮีโร่เรียบร้อย!', 'success');
              }}
              onAscendHero={(heroId) => {
                sound8bit.playBossFanfare();
                const next = ascendHero(state, heroId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('เลื่อนขั้นฮีโร่สำเร็จ! รูปลักษณ์วิวัฒนาการแล้ว!', 'gold');
              }}
              onAwakenHero={(heroId) => {
                sound8bit.playGachaReveal('legendary');
                const next = awakenHeroWithShard(state, heroId);
                const newStars = next.ownedHeroes[heroId]?.stars ?? 2;
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast(`ปลุกพลังเป็น ${newStars}★ สำเร็จ! ปลดล็อกความสามารถสกิลระดับ ${newStars}★ แล้ว!`, 'gold');
              }}
              onEquipForHero={(heroId, itemId) => {
                sound8bit.playClick();
                const next = equipItemForHero(state, heroId, itemId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('สวมใส่อุปกรณ์ให้ฮีโร่แล้ว!', 'info');
              }}
              onAutoEquipTeam={() => {
                sound8bit.playUpgrade();
                const next = autoEquipActiveTeam(state);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('จัดชุดอุปกรณ์ที่ทรงพลังที่สุดให้ทั้งทีมแล้ว!', 'success');
              }}
              onEquipRune={(heroId, runeId) => {
                sound8bit.playClick();
                const next = equipRuneForHero(state, heroId, runeId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('สวมใส่รูนให้ฮีโร่แล้ว! อัปเดตคิวเทิร์นความเร็วทันที', 'success');
              }}
              onUnequipRune={(heroId, slot) => {
                sound8bit.playClick();
                const next = unequipRuneFromHero(state, heroId, slot);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast(`ถอดรูนช่อง ${slot} เรียบร้อย`, 'info');
              }}
              onAutoEquipRunes={(heroId) => {
                sound8bit.playUpgrade();
                const next = autoEquipRunesForHero(state, heroId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('จัดเซ็ตรูนที่แรงที่สุดให้ฮีโร่เรียบร้อย!', 'gold');
              }}
              onEnhanceItem={handleEnhanceItem}
              onEnhanceRune={handleEnhanceRune}
              onGoToDungeons={() => {
                sound8bit.playClick();
                setActiveTab('modes');
              }}
              onClaimCodex={(id) => {
                const claimed = claimCodexReward(state, id);
                if (claimed.claimedCount === 0) return;
                sound8bit.playUpgrade();
                setState(claimed.nextState);
                showToast(`รับรางวัลสมุดภาพ +${claimed.gemsGained} เพชร!`, 'gold');
              }}
            />
          )}

          {activeTab === 'forge' && (
            <ForgeTab
              state={state}
              onEnhanceItem={handleEnhanceItem}
              onRerollSubStats={(itemId) => {
                sound8bit.playSpin();
                const next = rerollItemSubStats(state, itemId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('สุ่มออปชันสเตตัสรองใหม่เรียบร้อย!', 'info');
              }}
              onEvolveItem={(itemId) => {
                sound8bit.playGachaReveal('legendary');
                const next = evolveItemWithDuplicate(state, itemId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('หลอมใบซ้ำอัปขั้นสำเร็จ! อาวุธเปลี่ยนหน้าตาและแรงขึ้นแล้ว!', 'gold');
              }}
              onEnhanceRune={handleEnhanceRune}
              onRerollRuneSubStats={(runeId) => {
                sound8bit.playSpin();
                const next = rerollRuneSubStats(state, runeId);
                updateStateAndSyncBattleIfNeeded(next, true);
                showToast('สุ่มค่ารองรูนใหม่เรียบร้อย!', 'info');
              }}
            />
          )}
        </main>

        <nav className="bottom-nav" aria-label="เมนูหลัก">
          {(
            [
              { key: 'battle', label: 'ต่อสู้', badge: 0 },
              { key: 'modes', label: 'ดันเจี้ยน', badge: 0 },
              { key: 'gacha', label: 'กาชา', badge: canAffordPull ? 1 : 0 },
              { key: 'party', label: 'ฮีโร่', badge: unclaimedCodexCount },
              { key: 'forge', label: 'ตีบวก', badge: hasForgeEvolves ? 1 : 0 },
            ] as Array<{ key: TabKey; label: string; badge: number }>
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`nav-btn ${activeTab === tab.key ? 'nav-btn-active' : ''}`}
              onClick={() => {
                sound8bit.playClick();
                setActiveTab(tab.key);
              }}
            >
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="nav-dot-badge">
                  {tab.key === 'party' ? tab.badge : '!'}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Full-Screen Dramatic Ultimate Cut-In for Epic/Legendary/Mythic Heroes */}
        {activeCutIn && (
          <UltimateCutInOverlay
            action={activeCutIn}
            ownedHero={activeCutIn.actorHeroId ? state.ownedHeroes[activeCutIn.actorHeroId] : undefined}
            ownedItems={state.ownedItems}
            onFinish={() => {
              sound8bit.playBattleActionSfx(activeCutIn);
              setActiveCutIn(null);
            }}
          />
        )}

        {/* Gacha Summon Overlay */}
        {summonResult && (
          <GachaSummonOverlay
            result={summonResult}
            onGoToPartyOrForge={(target) => {
              setSummonResult(null);
              setActiveTab(target);
            }}
            onClose={() => {
              sound8bit.playClick();
              setSummonResult(null);
            }}
          />
        )}

        {/* Featured Limited Hero Event Modal */}
        {showEventModal && (
          <FeaturedEventModal
            state={state}
            partyCp={totalPower}
            onStartEventStage={(eIdx) => {
              sound8bit.playClick();
              startFreshBattle({ mode: 'event', eventStageIndex: eIdx });
            }}
            onClaimEventMission={(mId) => {
              sound8bit.playUpgrade();
              setState((prev) => claimFeaturedEventMission(prev, mId));
              showToast('รับรางวัลกิจกรรมหน้าตู้แล้ว!', 'gold');
            }}
            onGoToLimitedGacha={() => {
              sound8bit.playClick();
              setActiveTab('gacha');
            }}
            onClose={() => setShowEventModal(false)}
          />
        )}

        {/* Beginner & Monthly Quests Modal */}
        {showQuestModal && (
          <QuestModal
            state={state}
            partyCp={totalPower}
            onClaimBeginner={(qId) => {
              sound8bit.playUpgrade();
              setState((prev) => claimBeginnerQuest(prev, qId));
              showToast('รับรางวัลภารกิจมือใหม่แล้ว!', 'success');
            }}
            onClaimBeginnerGrand={() => {
              const res = claimBeginnerGrandReward(state);
              if (!res) return;
              sound8bit.playGachaReveal(res.hero.rarity);
              setState(res.nextState);
              showToast(
                `รางวัลใหญ่มือใหม่! รับฮีโร่ ${res.hero.name} (${res.hero.rarity.toUpperCase()}) + 1,000 เพชร + 5 ตั๋ว!`,
                'gold'
              );
            }}
            onClaimMonthly={(qId) => {
              sound8bit.playUpgrade();
              setState((prev) => claimMonthlyQuest(prev, qId));
              showToast('รับรางวัลภารกิจประจำเดือนแล้ว!', 'gold');
            }}
            onStartMonthlyStage={(mIdx) => {
              sound8bit.playClick();
              startFreshBattle({ mode: 'monthly', monthlyStageIndex: mIdx });
            }}
            onClose={() => setShowQuestModal(false)}
          />
        )}

        {/* Google Login & Save Modal */}
        {showAuthModal && (
          <AuthModal
            user={cloudUser}
            syncStatus={syncStatus}
            lastCloudSyncAt={lastCloudSyncAt}
            authError={authError}
            soundEnabled={state.soundEnabled}
            saveState={state}
            onGoogleLogin={async () => {
              setAuthError(null);
              try {
                const user = await signInWithGoogle();
                showToast(`เข้าสู่ระบบ Google สำเร็จ (${user.displayName})!`, 'success');
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ');
              }
            }}
            onGoogleLogout={async () => {
              await signOutGoogle();
              showToast('ออกจากระบบ Google แล้ว', 'info');
            }}
            onManualCloudSync={async () => {
              if (!cloudUser) return;
              setSyncStatus('syncing');
              setAuthError(null);
              try {
                const stamped: SaveState = { ...stateRef.current, updatedAtMs: Date.now() };
                await saveToCloud(cloudUser.uid, stamped);
                lastSyncedUpdatedAtRef.current = stamped.updatedAtMs;
                setState(stamped);
                cloudReadyUidRef.current = cloudUser.uid;
                setLastCloudSyncAt(Date.now());
                setSyncStatus('synced');
                showToast('ส่งเซฟเครื่องนี้ขึ้น Cloud สำเร็จ!', 'success');
              } catch (err) {
                setSyncStatus('error');
                setAuthError(
                  err instanceof Error ? `ส่งเซฟขึ้น Cloud ไม่สำเร็จ: ${err.message}` : 'ส่งเซฟขึ้น Cloud ไม่สำเร็จ'
                );
              }
            }}
            onPullFromCloud={async () => {
              if (!cloudUser) return;
              setSyncStatus('syncing');
              setAuthError(null);
              try {
                const cloudSave = await loadCloudSave(cloudUser.uid);
                if (!cloudSave) {
                  setSyncStatus('synced');
                  showToast('ยังไม่พบเซฟบน Cloud ของบัญชีนี้', 'info');
                  return;
                }
                lastSyncedUpdatedAtRef.current = cloudSave.updatedAtMs;
                setState(cloudSave);
                setBattle(createBattle(cloudSave, { mode: 'campaign' }));
                cloudReadyUidRef.current = cloudUser.uid;
                setLastCloudSyncAt(Date.now());
                setSyncStatus('synced');
                showToast('ดึงเซฟล่าสุดจาก Cloud ลงเครื่องนี้แล้ว!', 'success');
              } catch (err) {
                setSyncStatus('error');
                setAuthError(
                  err instanceof Error ? `ดึงเซฟจาก Cloud ไม่สำเร็จ: ${err.message}` : 'ดึงเซฟจาก Cloud ไม่สำเร็จ'
                );
              }
            }}
            onImportSaveJson={(raw) => {
              const parsed = parseSaveJson(raw);
              if (!parsed) return false;
              const imported: SaveState = {
                ...parsed,
                updatedAtMs: Math.max(parsed.updatedAtMs, Date.now()),
              };
              setState(imported);
              setBattle(createBattle(imported, { mode: 'campaign' }));
              showToast('นำเข้าไฟล์เซฟสำเร็จ!', 'success');
              return true;
            }}
            onToggleSound={() =>
              setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onResetSave={() => {
              const fresh = createInitialSave();
              setState(fresh);
              setBattle(createBattle(fresh, { mode: 'campaign' }));
              setSummonResult(null);
              setActiveTab('battle');
              showToast('รีเซ็ตเซฟใหม่เรียบร้อยแล้ว', 'info');
            }}
            onClose={() => setShowAuthModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default App;
