import React, { useState } from 'react';
import { Copy, Check, Trash2, Lock, ArrowUpRight } from 'lucide-react';
import type { VaultSetup } from '../types/app';
import { CLAW_STYLES, PLAYSTYLES } from '../lib/sensiEngine';

interface CloudVaultTabProps {
  isPro: boolean;
  setups: VaultSetup[];
  loading: boolean;
  onDeleteSetup: (id: string) => Promise<void>;
  onLoadSetup: (setup: VaultSetup) => void;
  onOpenUnlock: () => void;
}

export const CloudVaultTab: React.FC<CloudVaultTabProps> = ({
  isPro,
  setups,
  loading,
  onDeleteSetup,
  onLoadSetup,
  onOpenUnlock,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isPro) {
    return (
      <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 mx-auto bg-black border border-[#C40C14] rounded-xl flex items-center justify-center">
          <Lock className="w-5 h-5 text-[#C40C14]" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Cloud Vault is a Pro Feature
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Save unlimited iPhone sensitivity configurations to your Google account and copy them anytime across devices.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUnlock}
          className="min-h-[48px] px-6 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-sm font-semibold transition-colors"
        >
          Unlock Pro Access
        </button>
      </div>
    );
  }

  const handleCopy = async (setup: VaultSetup) => {
    const text = [
      `${setup.label} (${setup.deviceName} · ${setup.refreshRate}Hz)`,
      `General: ${setup.general} | Red Dot: ${setup.redDot} | 2x: ${setup.scope2x} | 4x: ${setup.scope4x} | Sniper: ${setup.sniperScope} | Free Look: ${setup.freeLook}`,
      `Fire Button: ${setup.fireButtonPct}% | Gliding Cursor: ${setup.glidingCursor} | Tracking: ${setup.trackingSensitivity}`,
      `AssistiveTouch: ${setup.assistiveTouch} | Haptic: ${setup.hapticTouch}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedId(setup.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteSetup(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Saved Cloud Vault
          </h2>
          <p className="text-xs text-zinc-400">
            Synced iPhone setups stored in your private Firestore vault.
          </p>
        </div>
        <span className="font-mono text-xs text-zinc-400 tabular-nums">
          {setups.length} saved
        </span>
      </div>

      {loading ? (
        <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-6 text-xs text-zinc-400">
          Loading saved vault setups...
        </div>
      ) : setups.length === 0 ? (
        <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-6 space-y-2">
          <p className="text-sm font-semibold text-white">No saved setups yet</p>
          <p className="text-xs text-zinc-400">
            Configure your iPhone model in the Generator tab and tap Save to Vault to store it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {setups.map((setup) => {
            const styleLabel =
              PLAYSTYLES.find((p) => p.id === setup.playstyle)?.label ?? setup.playstyle;
            const clawLabel =
              CLAW_STYLES.find((c) => c.id === setup.clawStyle)?.short ?? setup.clawStyle;

            return (
              <div
                key={setup.id}
                className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{setup.label}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {setup.deviceName} · {setup.refreshRate}Hz · {styleLabel} · {clawLabel}
                    </p>
                  </div>
                  <div className="font-mono text-sm font-bold text-[#C40C14] tabular-nums shrink-0">
                    {setup.fireButtonPct}% Fire
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-black border border-[#222222] rounded-lg p-2.5 text-center">
                  {[
                    { k: 'GEN', v: setup.general },
                    { k: 'RED', v: setup.redDot },
                    { k: '2X', v: setup.scope2x },
                    { k: '4X', v: setup.scope4x },
                    { k: 'AWM', v: setup.sniperScope },
                    { k: 'LOOK', v: setup.freeLook },
                  ].map((m) => (
                    <div key={m.k}>
                      <div className="text-[10px] text-zinc-500">{m.k}</div>
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        {m.v}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-[11px] text-zinc-400 flex flex-wrap gap-x-3 gap-y-1">
                  <span>Gliding: {setup.glidingCursor}</span>
                  <span>Tracking: {setup.trackingSensitivity}</span>
                  <span>Haptic: {setup.hapticTouch}</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy(setup)}
                    className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copiedId === setup.id ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === setup.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLoadSetup(setup)}
                    className="flex-1 min-h-[40px] px-3 rounded-lg border border-[#222222] bg-black hover:border-white text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Load</span>
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === setup.id}
                    onClick={() => void handleDelete(setup.id)}
                    aria-label="Delete setup"
                    className="min-h-[40px] min-w-[40px] rounded-lg border border-[#222222] bg-black hover:border-[#C40C14] text-zinc-400 hover:text-[#C40C14] flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
