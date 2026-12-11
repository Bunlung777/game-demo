import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sound8bit } from './audio/sound8bit';
import { ArenaCanvas, type ArenaAttackEvent } from './canvas/ArenaCanvas';
import { GachaSummonOverlay } from './components/GachaSummonOverlay';
import { GachaTab } from './components/GachaTab';
import { InventoryTab } from './components/InventoryTab';
import { MapQuestTab } from './components/MapQuestTab';
import { QuestCard } from './components/QuestCard';
import { UpgradeTab } from './components/UpgradeTab';
import {
  addCustomQuest,
  applyFidgetTap,
  autoEquipBest,
  claimCodexReward,
  completeActiveQuest,
  computeTotalStats,
  createInitialSave,
  deleteCustomQuest,
  equipItem,
  expForNextLevel,
  getAllQuests,
  getPullCostPreview,
  getUnclaimedCodexIds,
  loadSave,
  MAX_FIDGET_COINS_PER_CYCLE,
  persistSave,
  pullGacha,
  rollQuest,
  setHeroClass,
  toggleQuestHidden,
  travelToZone,
  upgradeStat,
} from './engine/gameEngine';
import type {
  BannerId,
  EnergyLevel,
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
  const [activeTab, setActiveTab] = useState<TabKey>('adventure');
  const [isSpinning, setIsSpinning] = useState(false);
  const [attackEvent, setAttackEvent] = useState<ArenaAttackEvent | null>(null);
  const [summonResult, setSummonResult] = useState<GachaPullResult | null>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);

  const attackSeqRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    sound8bit.setEnabled(state.soundEnabled);
    persistSave(state);
  }, [state]);

  const showToast = (text: string, tone: ToastMsg['tone'] = 'info') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  };

  const stats = useMemo(() => computeTotalStats(state), [state]);
  const allQuests = useMemo(() => getAllQuests(state), [state]);
  const activeQuest = useMemo(
    () => allQuests.find((q) => q.id === state.activeQuestId) ?? null,
    [allQuests, state.activeQuestId]
  );

  const unclaimedCodexCount = useMemo(() => getUnclaimedCodexIds(state).length, [state]);
  const canAffordPull = useMemo(() => getPullCostPreview(state, 1).canAfford, [state]);

  const nextExp = expForNextLevel(state.heroLevel);
  const expPct = Math.min(100, Math.round((state.heroExp / nextExp) * 100));

  const handleSelectEnergy = (energy: EnergyLevel) => {
    sound8bit.playClick();
    setState((prev) => ({ ...prev, selectedEnergy: energy }));
  };

  const handleRollQuest = (energy?: EnergyLevel) => {
    if (isSpinning) return;
    sound8bit.playSpin();
    setIsSpinning(true);
    const targetEnergy = energy ?? state.selectedEnergy;
    window.setTimeout(() => {
      setState((prev) => rollQuest(prev, targetEnergy).nextState);
      setIsSpinning(false);
    }, 300);
  };

  const handleCompleteQuest = () => {
    const { nextState, result } = completeActiveQuest(state);
    setState(nextState);

    attackSeqRef.current += 1;
    setAttackEvent({
      id: attackSeqRef.current,
      damage: result.damage,
      isCrit: result.isCrit,
      monsterDefeated: result.monsterDefeated,
      wasBoss: result.wasBoss,
    });

    sound8bit.playSlash(result.isCrit);

    if (result.monsterDefeated) {
      window.setTimeout(() => {
        if (result.wasBoss) {
          sound8bit.playBossFanfare();
        } else {
          sound8bit.playMonsterDefeat();
        }
      }, 180);
    }

    if (result.leveledUp) {
      window.setTimeout(() => sound8bit.playLevelUp(), 420);
    }

    const ticketPart = result.ticketsEarned > 0 ? ` +${result.ticketsEarned} ตั๋วสุ่ม!` : '';
    if (result.unlockedNewZone && result.newZoneName) {
      showToast(
        `ปราบบอสสำเร็จ! ปลดล็อก ${result.newZoneName} · รับ +${result.gemsEarned} เพชร${ticketPart}`,
        'gold'
      );
    } else if (result.monsterDefeated) {
      showToast(
        `โค่น ${result.defeatedMonsterName}! รับ +${result.coinsEarned}G · +${result.gemsEarned} เพชร${ticketPart}`,
        'success'
      );
    } else if (result.leveledUp) {
      showToast(
        `เลเวลอัป LV.${result.newLevel}! (+2 ATK, +${result.gemsEarned} เพชร, +${result.coinsEarned}G)`,
        'gold'
      );
    } else {
      showToast(
        `โจมตี ${result.damage}${result.isCrit ? ' (CRIT!)' : ''} · รับ +${result.coinsEarned}G · +${result.gemsEarned} เพชร`,
        result.isCrit ? 'gold' : 'info'
      );
    }
  };

  const handleMonsterTap = () => {
    sound8bit.playFidgetBoop();
    let gained = false;
    setState((prev) => {
      const res = applyFidgetTap(prev);
      gained = res.gainedCoin;
      return res.nextState;
    });
    return { gainedCoin: gained };
  };

  const handleGachaPull = (bannerId: BannerId, count: 1 | 10) => {
    const pulled = pullGacha(state, bannerId, count);
    if (!pulled) return;
    sound8bit.playSummonCharge();
    setState(pulled.nextState);
    setSummonResult(pulled.result);
    window.setTimeout(() => {
      sound8bit.playGachaReveal(pulled.result.highestRarity);
    }, 680);
  };

  const handleAutoEquipBest = () => {
    sound8bit.playUpgrade();
    setState((prev) => autoEquipBest(prev));
    showToast('สวมใส่อุปกรณ์ที่ทรงพลังที่สุดครบทุกช่องแล้ว!', 'success');
  };

  const handleEquip = (itemId: string) => {
    sound8bit.playClick();
    setState((prev) => equipItem(prev, itemId));
    showToast('เปลี่ยนอุปกรณ์บนตัวละครเรียบร้อย!', 'info');
  };

  const handleChangeClass = (heroClass: HeroClass) => {
    sound8bit.playClick();
    setState((prev) => setHeroClass(prev, heroClass));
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
    showToast(`อัปเกรด ${stat.toUpperCase()} เรียบร้อย!`, 'gold');
  };

  const handleTravelZone = (zoneIdx: number) => {
    sound8bit.playClick();
    setState((prev) => travelToZone(prev, zoneIdx));
    setActiveTab('adventure');
    showToast(`วาร์ปไปยังโซน ${zoneIdx + 1} แล้ว!`, 'info');
  };

  const handleAddCustomQuest = (title: string, energy: EnergyLevel) => {
    sound8bit.playClick();
    setState((prev) => addCustomQuest(prev, title, energy));
    showToast('เพิ่มเควสต์ของคุณลงคลังแล้ว!', 'success');
  };

  const handleResetSave = () => {
    sound8bit.playClick();
    setState(createInitialSave());
    setSummonResult(null);
    setActiveTab('adventure');
    showToast('เริ่มการผจญภัยใหม่เรียบร้อยแล้ว', 'info');
  };

  const fidgetCoinsLeft = Math.max(0, MAX_FIDGET_COINS_PER_CYCLE - state.fidgetCoinsThisCycle);

  return (
    <div className="app-viewport">
      <div className="app-shell">
        {/* Top Compact RPG Status Bar */}
        <header className="top-hud">
          <div className="brand-block">
            <span className="brand-title">QUESTBIT</span>
            <div className="hud-level-wrap">
              <span className="hud-level-tag">LV.{state.heroLevel}</span>
              <div className="mini-exp-track" title={`EXP ${state.heroExp}/${nextExp}`}>
                <div className="mini-exp-fill" style={{ width: `${expPct}%` }} />
              </div>
            </div>
          </div>

          <div className="hud-currencies">
            <div className="currency-pill coin-color" title="เหรียญทอง (อัปเกรดสเตตัส)">
              <span className="dot-coin" />
              <span>{state.coins}G</span>
            </div>
            <button
              type="button"
              className="currency-pill gem-color"
              title="เพชรกาชา (กดเพื่อไปหน้าตู้กาชา)"
              onClick={() => {
                sound8bit.playClick();
                setActiveTab('gacha');
              }}
            >
              <span className="dot-gem" />
              <span>{state.gems}</span>
            </button>
            {state.tickets > 0 && (
              <button
                type="button"
                className="currency-pill ticket-color"
                title="ตั๋วสุ่มกาชาฟรี"
                onClick={() => {
                  sound8bit.playClick();
                  setActiveTab('gacha');
                }}
              >
                <span>{state.tickets} ตั๋ว</span>
              </button>
            )}
          </div>
        </header>

        {/* Floating Feedback Toast */}
        {toast && (
          <div className={`toast-banner toast-${toast.tone}`} role="status">
            {toast.text}
          </div>
        )}

        {/* Main Content */}
        <main className="main-content">
          {activeTab === 'adventure' && (
            <div className="tab-stack">
              <ArenaCanvas
                heroClass={state.heroClass}
                encounter={state.encounter}
                equipped={state.equipped}
                attackEvent={attackEvent}
                onMonsterTap={handleMonsterTap}
                fidgetCoinsLeft={fidgetCoinsLeft}
              />

              <div className="quick-stats-strip">
                <span>
                  CP <strong>{stats.powerRating.toLocaleString()}</strong>
                </span>
                <span>
                  ATK <strong>{stats.atk}</strong>
                </span>
                <span>
                  LUCK <strong>{stats.luck}%</strong>
                </span>
                <span>
                  CRIT <strong>{stats.crit}%</strong>
                </span>
              </div>

              {stats.activeSets.length > 0 && (
                <div className="arena-set-strip">
                  {stats.activeSets.map((s) => (
                    <span
                      key={s.set.id}
                      className="arena-set-pill"
                      style={{ borderColor: s.set.color, color: s.set.color }}
                    >
                      {s.set.name} ({s.equippedCount} ชิ้น)
                    </span>
                  ))}
                </div>
              )}

              <QuestCard
                selectedEnergy={state.selectedEnergy}
                activeQuest={activeQuest}
                isSpinning={isSpinning}
                onSelectEnergy={handleSelectEnergy}
                onRollQuest={handleRollQuest}
                onCompleteQuest={handleCompleteQuest}
              />
            </div>
          )}

          {activeTab === 'gacha' && (
            <GachaTab state={state} luckStat={stats.luck} onPull={handleGachaPull} />
          )}

          {activeTab === 'inventory' && (
            <InventoryTab
              heroClass={state.heroClass}
              equipped={state.equipped}
              ownedItems={state.ownedItems}
              claimedCodexIds={state.claimedCodexIds}
              stats={stats}
              heroLevel={state.heroLevel}
              onChangeClass={handleChangeClass}
              onEquip={handleEquip}
              onAutoEquipBest={handleAutoEquipBest}
              onClaimCodex={handleClaimCodex}
            />
          )}

          {activeTab === 'upgrade' && (
            <UpgradeTab
              heroLevel={state.heroLevel}
              heroExp={state.heroExp}
              coins={state.coins}
              upgrades={state.upgrades}
              stats={stats}
              totalQuestsCompleted={state.totalQuestsCompleted}
              totalBossesDefeated={state.totalBossesDefeated}
              onUpgrade={handleUpgrade}
            />
          )}

          {activeTab === 'map' && (
            <MapQuestTab
              currentZoneIndex={state.encounter.zoneIndex}
              highestZoneUnlocked={state.highestZoneUnlocked}
              customQuests={state.customQuests}
              hiddenQuestIds={state.hiddenQuestIds}
              soundEnabled={state.soundEnabled}
              onTravelZone={handleTravelZone}
              onAddCustomQuest={handleAddCustomQuest}
              onDeleteCustomQuest={(id) => {
                sound8bit.playClick();
                setState((prev) => deleteCustomQuest(prev, id));
              }}
              onToggleQuestHidden={(id) => {
                sound8bit.playClick();
                setState((prev) => toggleQuestHidden(prev, id));
              }}
              onToggleSound={() =>
                setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              onResetSave={handleResetSave}
            />
          )}
        </main>

        {/* Bottom 5-Tab Navigation */}
        <nav className="bottom-nav bottom-nav-5" aria-label="เมนูหลัก">
          {(
            [
              { key: 'adventure', label: 'ผจญภัย', badge: 0 },
              { key: 'gacha', label: 'กาชา', badge: canAffordPull ? 1 : 0 },
              { key: 'inventory', label: 'กระเป๋า', badge: unclaimedCodexCount },
              { key: 'upgrade', label: 'อัปเกรด', badge: 0 },
              { key: 'map', label: 'แผนที่', badge: 0 },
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
              handleAutoEquipBest();
              setSummonResult(null);
            }}
            onEquipSingle={(itemId) => {
              handleEquip(itemId);
              setSummonResult(null);
            }}
            onClose={() => {
              sound8bit.playClick();
              setSummonResult(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default App;
