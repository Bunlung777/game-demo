import React, { useRef, useState } from 'react';
import { isFirebaseConfigured, type CloudUserInfo } from '../services/firebase';
import type { SaveState } from '../types/game';

interface AuthModalProps {
  user: CloudUserInfo | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastCloudSyncAt: number | null;
  authError: string | null;
  soundEnabled: boolean;
  saveState: SaveState;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onManualCloudSync: () => void;
  onPullFromCloud: () => void;
  onImportSaveJson: (raw: string) => boolean;
  onToggleSound: () => void;
  onResetSave: () => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  user,
  syncStatus,
  lastCloudSyncAt,
  authError,
  soundEnabled,
  saveState,
  onGoogleLogin,
  onGoogleLogout,
  onManualCloudSync,
  onPullFromCloud,
  onImportSaveJson,
  onToggleSound,
  onResetSave,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(saveState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `questbit-save-v4.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportSaveJson(String(reader.result ?? ''));
      setImportMsg(ok ? 'นำเข้าไฟล์เซฟเรียบร้อยแล้ว!' : 'ไฟล์เซฟไม่ถูกต้อง');
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="บัญชี Google และการบันทึกเซฟ" onClick={onClose}>
      <div className="pixel-panel auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-head">
          <h2>บัญชี Google &amp; บันทึกเซฟ</h2>
          <button type="button" className="mini-text-btn" onClick={onClose}>
            ปิด
          </button>
        </div>

        {/* Google Auth + Cloud Save Box */}
        <div className="auth-section">
          {user ? (
            <div className="logged-in-card">
              <div className="user-profile-row">
                {user.photoURL && (
                  <img src={user.photoURL} alt={user.displayName} className="google-avatar" />
                )}
                <div>
                  <strong>{user.displayName}</strong>
                  <div className="subtle-copy">{user.email}</div>
                  <div className="sync-status-line">
                    สถานะ Cloud:{' '}
                    {syncStatus === 'syncing'
                      ? 'กำลังซิงก์...'
                      : syncStatus === 'synced'
                        ? 'ซิงก์ขึ้น Firebase เรียบร้อย'
                        : syncStatus === 'error'
                          ? 'ซิงก์ขัดข้อง (ยังเซฟในเครื่องไว้แล้ว)'
                          : 'พร้อมซิงก์'}
                    {lastCloudSyncAt && syncStatus === 'synced' && (
                      <span>
                        {' '}
                        · ล่าสุด{' '}
                        {new Date(lastCloudSyncAt).toLocaleTimeString('th-TH', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {authError && <div className="auth-error-box">{authError}</div>}
              <div className="auth-btn-row">
                <button
                  type="button"
                  className="pixel-btn pixel-btn-success"
                  onClick={onManualCloudSync}
                >
                  ส่งเซฟเครื่องนี้ขึ้น Cloud
                </button>
                <button
                  type="button"
                  className="pixel-btn pixel-btn-primary"
                  onClick={onPullFromCloud}
                >
                  ดึงเซฟจาก Cloud ลงเครื่องนี้
                </button>
                <button
                  type="button"
                  className="pixel-btn pixel-btn-ghost"
                  onClick={onGoogleLogout}
                >
                  ออกจากระบบ
                </button>
              </div>
            </div>
          ) : (
            <div className="guest-card">
              <p className="subtle-copy">
                เข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึกเซฟเกมขึ้น Cloud Firestore อัตโนมัติ เล่นต่อได้ทุกเครื่องโดยข้อมูลไม่หาย (ข้อมูลที่เล่นไว้ตอนนี้จะถูกโอนขึ้นบัญชีให้อัตโนมัติ)
              </p>
              <button
                type="button"
                className="pixel-btn pixel-btn-primary full-width-btn"
                onClick={onGoogleLogin}
                disabled={!isFirebaseConfigured}
              >
                เข้าสู่ระบบด้วย Google
              </button>
              {!isFirebaseConfigured && (
                <div className="firebase-setup-hint">
                  <strong>ยังไม่ได้ใส่ค่า Firebase Config ในเครื่องนี้:</strong>
                  <ol>
                    <li>คัดลอกไฟล์ <code>.env.example</code> เป็น <code>.env</code></li>
                    <li>ใส่ค่า Web App Config จาก Firebase Console แล้วเปิด Google Sign-In + Firestore</li>
                    <li>รัน <code>npm run dev</code> ใหม่ ปุ่ม Google Login จะทำงานทันที!</li>
                  </ol>
                </div>
              )}
              {authError && <div className="auth-error-box">{authError}</div>}
            </div>
          )}
        </div>

        {/* Local File Backup (Always Available Safety Net) */}
        <div className="auth-section">
          <h3>สำรองไฟล์เซฟลงเครื่อง (ใช้ได้ทันที)</h3>
          <div className="auth-btn-row">
            <button type="button" className="pixel-btn pixel-btn-ghost" onClick={handleExport}>
              ส่งออกไฟล์เซฟ (.json)
            </button>
            <button
              type="button"
              className="pixel-btn pixel-btn-ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              นำเข้าไฟล์เซฟ
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
          {importMsg && <p className="subtle-copy">{importMsg}</p>}
        </div>

        {/* Sound & Reset */}
        <div className="auth-section">
          <div className="settings-row">
            <span>เสียงเอฟเฟกต์ 8-bit</span>
            <button
              type="button"
              className={`pixel-btn ${soundEnabled ? 'pixel-btn-success' : 'pixel-btn-ghost'}`}
              onClick={onToggleSound}
            >
              {soundEnabled ? 'เปิดเสียงอยู่' : 'ปิดเสียงอยู่'}
            </button>
          </div>
          <div className="settings-row">
            <span>รีเซ็ตเซฟใหม่ทั้งหมด</span>
            {!confirmReset ? (
              <button
                type="button"
                className="pixel-btn pixel-btn-danger"
                onClick={() => setConfirmReset(true)}
              >
                รีเซ็ตเซฟ
              </button>
            ) : (
              <div className="reset-confirm-group">
                <button
                  type="button"
                  className="pixel-btn pixel-btn-danger"
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                  }}
                >
                  ยืนยันลบ
                </button>
                <button
                  type="button"
                  className="pixel-btn pixel-btn-ghost"
                  onClick={() => setConfirmReset(false)}
                >
                  ยกเลิก
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
