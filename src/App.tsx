import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sound8bit } from './audio/sound8bit';
import { ArenaCanvas } from './canvas/ArenaCanvas';
import { AuthModal } from './components/AuthModal';
import { BattlePanel } from './components/BattlePanel';
import { GachaSummonOverlay } from './components/GachaSummonOverlay';
import { GachaTab } from './components/GachaTab';
import { ModesTab } from './components/ModesTab';
import { PartyTab } from './components/PartyTab';
import { UpgradeTab } from './components/UpgradeTab';
import {
  applyBattleVictoryRewards,
  createBattle,
  executeAllySkill,
  executeNextEnemyTurn,
  pickAutoSkillId,
} from './engine/battleEngine';
import {
  autoEquipBestParty,
  claimCodexReward,
  computePartyStats,
  createInitialSave,
  equipItemForHero,
  expForNextLevel,
  getPullCostPreview,
  getUnclaimedCodexIds,
  loadSave,
  parseSaveJson,
  persistSave,
  pullGacha,
  upgradeStat,
} from './engine/gameEngine';
import {
  loadCloudSave,
  saveToCloud,
  signInWithGoogle,
  signOutGoogle,
  subscribeAuthState,
  type CloudUserInfo,
} from './services/firebase';
import type {
  BannerId,
  BattleState,
  DungeonId,
  GachaPullResult,
  HeroClass,
  SaveState,
  StatKey,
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
  const [fastSpeed, setFastSpeed] = useState(false);
  const [summonResult, setSummonResult] = useState<GachaPullResult | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [authError, setAuthError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const rewardAppliedSeqRef = useRef<number | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);

  const showToast = (text: string, tone: ToastMsg['tone'] = 'info') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  };

  // Persist locally & debounced Cloud Firestore sync when signed in with Google
  useEffect(() => {
    sound8bit.setEnabled(state.soundEnabled);
    persistSave(state);

    if (cloudUser) {
      if (cloudSyncTimerRef.current) window.clearTimeout(cloudSyncTimerRef.current);
      setSyncStatus('syncing');
      cloudSyncTimerRef.current = window.setTimeout(() => {
        saveToCloud(cloudUser.uid, state)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('error'));
      }, 900);
    }
  }, [state, cloudUser]);

  // Listen to Firebase Google Auth state
  useEffect(() => {
    return subscribeAuthState((u) => {
      setCloudUser(u);
      if (!u) {
        setSyncStatus('idle');
        return;
      }
      setSyncStatus('syncing');
      loadCloudSave(u.uid)
        .then((cloudSave) => {
          if (cloudSave && cloudSave.updatedAtMs > state.updatedAtMs) {
            setState(cloudSave);
            setBattle(createBattle(cloudSave, { mode: 'campaign' }));
            showToast(`โหลดเซฟจากบัญชี Google (${u.displayName}) สำเร็จ!`, 'success');
          } else {
            // Upload current local progress into user's Google Cloud Save
            return saveToCloud(u.uid, state);
          }
        })
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Automatically step Enemy Turns & AUTO Battle turns cleanly!
  useEffect(() => {
    if (activeTab !== 'battle') return;
    const delay = fastSpeed ? 320 : 620;

    if (battle.phase === 'enemy_turn') {
      const id = window.setTimeout(() => {
        setBattle((prev) => {
          const next = executeNextEnemyTurn(prev);
          if (next.lastAction && next.lastAction.seq !== prev.lastAction?.seq) {
            sound8bit.playSlash(next.lastAction.popups.some((p) => p.isCrit));
          }
          return next;
        });
      }, delay);
      return () => window.clearTimeout(id);
    }

    if (battle.phase === 'player_turn' && autoBattle) {
      const id = window.setTimeout(() => {
        setBattle((prev) => {
          const sk = pickAutoSkillId(prev);
          if (!sk) return prev;
          const next = executeAllySkill(prev, sk);
          if (next.lastAction) {
            sound8bit.playSlash(next.lastAction.popups.some((p) => p.isCrit));
          }
          return next;
        });
      }, delay);
      return () => window.clearTimeout(id);
    }
  }, [battle, autoBattle, fastSpeed, activeTab]);

  // Award Victory Rewards exactly once per battle victory
  useEffect(() => {
    if (battle.phase !== 'victory' || battle.rewards) return;
    const seqKey = battle.lastAction?.seq ?? -1;
    if (rewardAppliedSeqRef.current === seqKey) return;
    rewardAppliedSeqRef.current = seqKey;

    const { nextState, rewards } = applyBattleVictoryRewards(state, battle);
    setState(nextState);
    setBattle((prev) => ({ ...prev, rewards }));

    if (battle.enemies.some((e) => e.isBoss)) {
      sound8bit.playBossFanfare();
    } else {
      sound8bit.playMonsterDefeat();
    }
    if (rewards.leveledUp) {
      window.setTimeout(() => sound8bit.playLevelUp(), 450);
    }
  }, [battle, state]);

  const partyStats = useMemo(() => computePartyStats(state), [state]);
  const unclaimedCodexCount = useMemo(() => getUnclaimedCodexIds(state).length, [state]);
  const canAffordPull = useMemo(() => getPullCostPreview(state, 1).canAfford, [state]);

  const nextExp = expForNextLevel(state.partyLevel);
  const expPct = Math.min(100, Math.round((state.partyExp / nextExp) * 100));

  const handleUseSkill = (skillId: string) => {
    if (battle.phase !== 'player_turn') return;
    const next = executeAllySkill(battle, skillId);
    if (next.lastAction) {
      const hasCrit = next.lastAction.popups.some((p) => p.isCrit);
      if (next.lastAction.vfxType === 'heal' || next.lastAction.vfxType === 'shield' || next.lastAction.vfxType === 'buff') {
        sound8bit.playUpgrade();
      } else {
        sound8bit.playSlash(hasCrit);
      }
    }
    setBattle(next);
  };

  const startFreshBattle = (opts: Parameters<typeof createBattle>[1]) => {
    rewardAppliedSeqRef.current = null;
    setBattle(createBattle(state, opts));
    setActiveTab('battle');
  };

  const handleNextStage = () => {
    sound8bit.playClick();
    if (battle.mode === 'tower') {
      startFreshBattle({ mode: 'tower', towerFloor: (battle.towerFloor ?? 1) + 1 });
    } else if (battle.mode === 'dungeon') {
      startFreshBattle({
        mode: 'dungeon',
        dungeonId: battle.dungeonId,
        dungeonTier: battle.dungeonTier,
      });
    } else {
      startFreshBattle({
        mode: 'campaign',
        zoneIndex: state.campaignZone,
        stageIndex: state.campaignStage,
      });
    }
  };

  const handleRetryBattle = () => {
    sound8bit.playClick();
    startFreshBattle({
      mode: battle.mode,
      zoneIndex: battle.zoneIndex,
      stageIndex: battle.stageIndex,
      dungeonId: battle.dungeonId,
      dungeonTier: battle.dungeonTier,
      towerFloor: battle.towerFloor,
    });
  };

  const handleGachaPull = (bannerId: BannerId, count: 1 | 10) => {
    const pulled = pullGacha(state, bannerId, count);
    if (!pulled) return;
    sound8bit.playSummonCharge();
    setState(pulled.nextState);
    setSummonResult(pulled.result);
    window.setTimeout(() => {
      sound8bit.playGachaReveal(pulled.result.highestRarity);
    }, 660);
  };

  const handleAutoEquipParty = () => {
    sound8bit.playUpgrade();
    setState((prev) => autoEquipBestParty(prev));
    showToast('จัดชุดอุปกรณ์ที่ทรงพลังที่สุดให้ฮีโร่ทั้ง 3 ตัวแล้ว!', 'success');
  };

  const handleEquipForHero = (heroClass: HeroClass, itemId: string) => {
    sound8bit.playClick();
    setState((prev) => equipItemForHero(prev, heroClass, itemId));
    showToast('เปลี่ยนอุปกรณ์ให้ฮีโร่เรียบร้อย!', 'info');
  };

  const handleClaimCodex = (itemId?: string) => {
    const claimed = claimCodexReward(state, itemId);
    if (claimed.claimedCount === 0) return;
    sound8bit.playUpgrade();
    setState(claimed.nextState);
    showToast(`รับรางวัลสมุดสะสม +${claimed.gemsGained} เพชร!`, 'gold');
  };

  const handleUpgrade = (stat: StatKey) => {
    sound8bit.playUpgrade();
    setState((prev) => upgradeStat(prev, stat));
    showToast(`อัปเกรดพลัง ${stat.toUpperCase()} ให้ทั้งปาร์ตี้เรียบร้อย!`, 'gold');
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      const user = await signInWithGoogle();
      showToast(`เข้าสู่ระบบ Google สำเร็จ (${user.displayName})!`, 'success');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ');
    }
  };

  const handleGoogleLogout = async () => {
    await signOutGoogle();
    showToast('ออกจากระบบ Google แล้ว (เซฟยังอยู่ในเครื่อง)', 'info');
  };

  const handleManualCloudSync = async () => {
    if (!cloudUser) return;
    setSyncStatus('syncing');
    try {
      await saveToCloud(cloudUser.uid, state);
      setSyncStatus('synced');
      showToast('บันทึกเซฟขึ้น Google Cloud สำเร็จ!', 'success');
    } catch {
      setSyncStatus('error');
      showToast('ซิงก์ Cloud ไม่สำเร็จ กรุณาลองใหม่', 'info');
    }
  };

  const handleImportSaveJson = (raw: string): boolean => {
    const parsed = parseSaveJson(raw);
    if (!parsed) return false;
    setState(parsed);
    setBattle(createBattle(parsed, { mode: 'campaign' }));
    showToast('นำเข้าเซฟสำเร็จ!', 'success');
    return true;
  };

  const handleResetSave = () => {
    const fresh = createInitialSave();
    setState(fresh);
    setBattle(createBattle(fresh, { mode: 'campaign' }));
    setSummonResult(null);
    setActiveTab('battle');
    showToast('เริ่มการผจญภัยใหม่ทั้งหมดแล้ว', 'info');
  };

  return (
    <div className="app-viewport">
      <div className="app-shell">
        {/* Top RPG Status Bar + Google Account Button */}
        <header className="top-hud">
          <div className="brand-block">
            <span className="brand-title">QUESTBIT</span>
            <div className="hud-level-wrap">
              <span className="hud-level-tag">LV.{state.partyLevel}</span>
              <div className="mini-exp-track" title={`EXP ${state.partyExp}/${nextExp}`}>
                <div className="mini-exp-fill" style={{ width: `${expPct}%` }} />
              </div>
            </div>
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
              className={`account-pill ${cloudUser ? 'account-pill-signed' : ''}`}
              onClick={() => {
                sound8bit.playClick();
                setShowAuthModal(true);
              }}
              title="บัญชี Google & สำรองเซฟ"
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
            <div className="tab-stack">
              <ArenaCanvas
                battle={battle}
                partyEquipped={state.partyEquipped}
                onSelectEnemy={(id) => {
                  sound8bit.playClick();
                  setBattle((prev) => ({ ...prev, selectedEnemyId: id }));
                }}
              />

              <BattlePanel
                battle={battle}
                autoBattle={autoBattle}
                fastSpeed={fastSpeed}
                onToggleAuto={() => {
                  sound8bit.playClick();
                  setAutoBattle((v) => !v);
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
              partyCp={partyStats.totalPower}
              campaignZone={state.campaignZone}
              campaignStage={state.campaignStage}
              highestZoneUnlocked={state.highestZoneUnlocked}
              highestTowerFloor={state.highestTowerFloor}
              onStartCampaign={(z, s) => {
                sound8bit.playClick();
                startFreshBattle({ mode: 'campaign', zoneIndex: z, stageIndex: s });
              }}
              onStartDungeon={(dId: DungeonId, tier: 1 | 2 | 3) => {
                sound8bit.playClick();
                startFreshBattle({ mode: 'dungeon', dungeonId: dId, dungeonTier: tier });
              }}
              onStartTower={(floor) => {
                sound8bit.playClick();
                startFreshBattle({ mode: 'tower', towerFloor: floor });
              }}
            />
          )}

          {activeTab === 'gacha' && (
            <GachaTab state={state} luckStat={partyStats.partyLuck} onPull={handleGachaPull} />
          )}

          {activeTab === 'party' && (
            <PartyTab
              state={state}
              partyStats={partyStats}
              onEquipForHero={handleEquipForHero}
              onAutoEquipParty={handleAutoEquipParty}
              onClaimCodex={handleClaimCodex}
            />
          )}

          {activeTab === 'upgrade' && (
            <UpgradeTab
              partyLevel={state.partyLevel}
              partyExp={state.partyExp}
              coins={state.coins}
              upgrades={state.upgrades}
              partyStats={partyStats}
              totalBattlesWon={state.totalBattlesWon}
              totalBossesDefeated={state.totalBossesDefeated}
              onUpgrade={handleUpgrade}
            />
          )}
        </main>

        {/* Bottom 5-Tab Navigation */}
        <nav className="bottom-nav" aria-label="เมนูหลัก">
          {(
            [
              { key: 'battle', label: 'ต่อสู้', badge: 0 },
              { key: 'modes', label: 'ดันเจี้ยน', badge: 0 },
              { key: 'gacha', label: 'กาชา', badge: canAffordPull ? 1 : 0 },
              { key: 'party', label: 'ปาร์ตี้', badge: unclaimedCodexCount },
              { key: 'upgrade', label: 'อัปเกรด', badge: 0 },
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
                <span className="nav-dot-badge">{tab.key === 'gacha' ? '!' : tab.badge}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Gacha Summon Overlay */}
        {summonResult && (
          <GachaSummonOverlay
            result={summonResult}
            onAutoEquipAll={() => {
              handleAutoEquipParty();
              setSummonResult(null);
            }}
            onEquipSingle={(itemId) => {
              handleEquipForHero('knight', itemId);
              setSummonResult(null);
            }}
            onClose={() => {
              sound8bit.playClick();
              setSummonResult(null);
            }}
          />
        )}

        {/* Google Login & Cloud Save Modal */}
        {showAuthModal && (
          <AuthModal
            user={cloudUser}
            syncStatus={syncStatus}
            authError={authError}
            soundEnabled={state.soundEnabled}
            saveState={state}
            onGoogleLogin={handleGoogleLogin}
            onGoogleLogout={handleGoogleLogout}
            onManualCloudSync={handleManualCloudSync}
            onImportSaveJson={handleImportSaveJson}
            onToggleSound={() =>
              setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onResetSave={handleResetSave}
            onClose={() => setShowAuthModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default App;
