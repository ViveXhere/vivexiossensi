import React, { useState } from 'react';
import { Copy, Check, Lock } from 'lucide-react';
import type { PresetConfig, ViveXPresetItem } from '../types/app';

interface ViveXPresetsTabProps {
  presets: PresetConfig;
  isPro: boolean;
  onOpenUnlock: () => void;
}

export const ViveXPresetsTab: React.FC<ViveXPresetsTabProps> = ({
  presets,
  isPro,
  onOpenUnlock,
}) => {
  const [activeKey, setActiveKey] = useState<'freestyle' | 'defaultPreset'>('freestyle');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const activePreset: ViveXPresetItem =
    activeKey === 'freestyle' ? presets.freestyle : presets.defaultPreset;

  const handleCopy = async (text: string, fieldId: string) => {
    if (!isPro) {
      onOpenUnlock();
      return;
    }
    await navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleCopyFullPreset = async () => {
    const summary = [
      `${activePreset.title}`,
      `HUD Code: ${activePreset.hudCode}`,
      `General: ${activePreset.general} | Red Dot: ${activePreset.redDot} | 2x: ${activePreset.scope2x} | 4x: ${activePreset.scope4x} | Sniper: ${activePreset.sniperScope} | Free Look: ${activePreset.freeLook}`,
      `Fire Button: ${activePreset.fireButtonPct}% | Gliding Cursor: ${activePreset.glidingCursor} | Tracking: ${activePreset.trackingSensitivity}`,
    ].join('\n');
    await handleCopy(summary, 'all');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            ViveX Personal Sensi & HUD Code
          </h2>
          <p className="text-xs text-zinc-400">
            Official owner-maintained presets for Freestyle and Default iOS gameplay.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#0A0A0A] border border-[#222222] rounded-lg p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveKey('freestyle')}
            className={`min-h-[40px] px-4 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
              activeKey === 'freestyle'
                ? 'bg-[#C40C14] text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Freestyle Preset
          </button>
          <button
            type="button"
            onClick={() => setActiveKey('defaultPreset')}
            className={`min-h-[40px] px-4 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
              activeKey === 'defaultPreset'
                ? 'bg-[#C40C14] text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Default Preset
          </button>
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222222] pb-4">
          <div>
            <h3 className="font-display text-xl font-bold text-white">{activePreset.title}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">{activePreset.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyFullPreset()}
            className="min-h-[44px] px-4 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            {!isPro ? (
              <Lock className="w-4 h-4" />
            ) : copiedField === 'all' ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>
              {!isPro
                ? 'Unlock Pro to Copy'
                : copiedField === 'all'
                ? 'Copied Preset'
                : 'Copy Full Preset'}
            </span>
          </button>
        </div>

        {/* HUD Code Block */}
        <div className="bg-black border border-[#222222] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs text-zinc-400">Free Fire Custom HUD Share Code</div>
            <div className="font-mono text-base sm:text-lg font-bold text-white tracking-wide break-all">
              {isPro ? activePreset.hudCode : '••••••-VIVEX-••••-PRO'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleCopy(activePreset.hudCode, 'hud')}
            className="min-h-[44px] px-4 rounded-lg border border-[#222222] bg-[#121212] hover:border-[#C40C14] text-xs font-semibold text-white flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            {!isPro ? (
              <Lock className="w-3.5 h-3.5 text-[#C40C14]" />
            ) : copiedField === 'hud' ? (
              <Check className="w-3.5 h-3.5 text-[#C40C14]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{!isPro ? 'Pro Locked' : copiedField === 'hud' ? 'Copied' : 'Copy HUD Code'}</span>
          </button>
        </div>

        {/* Numbers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'General', val: activePreset.general },
            { label: 'Red Dot', val: activePreset.redDot },
            { label: '2x Scope', val: activePreset.scope2x },
            { label: '4x Scope', val: activePreset.scope4x },
            { label: 'Sniper', val: activePreset.sniperScope },
            { label: 'Free Look', val: activePreset.freeLook },
          ].map((stat) => (
            <div key={stat.label} className="bg-black border border-[#222222] rounded-lg p-3">
              <div className="text-xs text-zinc-400">{stat.label}</div>
              <div className="font-mono text-2xl font-bold text-white tabular-nums mt-0.5">
                {isPro ? stat.val : '•••'}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">Fire Button %</div>
            <div className="font-mono text-lg font-bold text-[#C40C14] tabular-nums mt-0.5">
              {isPro ? `${activePreset.fireButtonPct}%` : '••%'}
            </div>
          </div>
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">Gliding Cursor</div>
            <div className="font-mono text-lg font-bold text-white tabular-nums mt-0.5">
              {isPro ? activePreset.glidingCursor : 'Locked'}
            </div>
          </div>
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">Tracking Sensitivity</div>
            <div className="font-mono text-lg font-bold text-white tabular-nums mt-0.5">
              {isPro ? `${activePreset.trackingSensitivity} / 100` : '•• / 100'}
            </div>
          </div>
        </div>

        <div className="border-t border-[#222222] pt-3 text-xs text-zinc-300 leading-relaxed">
          <span className="text-zinc-400 font-semibold">Owner Note: </span>
          {activePreset.notes}
        </div>
      </div>
    </div>
  );
};
