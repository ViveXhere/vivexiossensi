import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  BookmarkPlus,
  Lock,
  Crosshair,
  Sliders,
  Target,
  Cpu,
} from 'lucide-react';
import {
  CLAW_STYLES,
  IPHONE_MODELS,
  PLAYSTYLES,
  generateSensiProfile,
} from '../lib/sensiEngine';
import type { ClawStyleId, PlaystyleId } from '../types/app';

interface SensiGeneratorTabProps {
  selectedDeviceId: string;
  setSelectedDeviceId: (id: string) => void;
  selectedPlaystyle: PlaystyleId;
  setSelectedPlaystyle: (p: PlaystyleId) => void;
  selectedClaw: ClawStyleId;
  setSelectedClaw: (c: ClawStyleId) => void;
  isPro: boolean;
  onSaveToVault: (label: string) => Promise<void>;
  onOpenUnlock: () => void;
  savingVault: boolean;
}

export const SensiGeneratorTab: React.FC<SensiGeneratorTabProps> = ({
  selectedDeviceId,
  setSelectedDeviceId,
  selectedPlaystyle,
  setSelectedPlaystyle,
  selectedClaw,
  setSelectedClaw,
  isPro,
  onSaveToVault,
  onOpenUnlock,
  savingVault,
}) => {
  const [hzFilter, setHzFilter] = useState<'all' | 60 | 120>('all');
  const [copied, setCopied] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const filteredDevices = useMemo(() => {
    if (hzFilter === 'all') return IPHONE_MODELS;
    return IPHONE_MODELS.filter((d) => d.refreshRate === hzFilter);
  }, [hzFilter]);

  const profile = useMemo(
    () => generateSensiProfile(selectedDeviceId, selectedPlaystyle, selectedClaw),
    [selectedDeviceId, selectedPlaystyle, selectedClaw]
  );

  const handleCopyAll = async () => {
    const text = [
      `ViveX SENSI iOS — ${profile.device.name} (${profile.device.refreshRate}Hz)`,
      `Playstyle: ${PLAYSTYLES.find((p) => p.id === profile.playstyle)?.label} · ${CLAW_STYLES.find((c) => c.id === profile.clawStyle)?.short}`,
      `General: ${profile.sensitivity.general} | Red Dot: ${profile.sensitivity.redDot} | 2x: ${profile.sensitivity.scope2x} | 4x: ${profile.sensitivity.scope4x} | Sniper: ${profile.sensitivity.sniperScope} | Free Look: ${profile.sensitivity.freeLook}`,
      `Fire Button: ${profile.fireButtonPct}%`,
      `Gliding Cursor: ${profile.iosSettings.glidingCursor} | Tracking: ${profile.iosSettings.trackingSensitivity}`,
      `AssistiveTouch: ${profile.iosSettings.assistiveTouch} | Haptic Touch: ${profile.iosSettings.hapticTouch}`,
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleTriggerSave = async () => {
    if (!isPro) {
      onOpenUnlock();
      return;
    }
    const defaultLabel = `${profile.device.name} · ${CLAW_STYLES.find((c) => c.id === profile.clawStyle)?.short}`;
    setSaveLabel(defaultLabel);
    setShowSavePrompt(true);
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = saveLabel.trim().slice(0, 80);
    if (!clean) return;
    await onSaveToVault(clean);
    setShowSavePrompt(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Controls */}
      <section className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white tracking-tight">
              01. iPhone & Style Configuration
            </h2>
            <p className="text-xs text-zinc-400">
              Select your exact iPhone panel refresh rate, combat role, and finger claw layout.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-black border border-[#222222] rounded-lg p-1 self-start">
            {(['all', 60, 120] as const).map((hz) => (
              <button
                key={String(hz)}
                type="button"
                onClick={() => setHzFilter(hz)}
                className={`min-h-[36px] px-3 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  hzFilter === hz
                    ? 'bg-[#C40C14] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {hz === 'all' ? 'All Models' : `${hz}Hz`}
              </button>
            ))}
          </div>
        </div>

        {/* iPhone Model Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>iPhone Model</span>
            <span className="font-mono text-white">
              {profile.device.name} · {profile.device.refreshRate}Hz {profile.device.panelType}
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
            {filteredDevices.map((device) => {
              const active = device.id === selectedDeviceId;
              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => setSelectedDeviceId(device.id)}
                  className={`min-h-[48px] px-2 py-2 rounded-lg border text-left transition-colors flex flex-col justify-between ${
                    active
                      ? 'bg-[#C40C14] border-[#C40C14] text-white'
                      : 'bg-black border-[#222222] text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  <span className="text-xs font-bold leading-tight truncate">
                    {device.shortName}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/90' : 'text-zinc-500'
                    }`}
                  >
                    {device.refreshRate}Hz
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Playstyle & Claw Style */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
          <div className="lg:col-span-7 space-y-2">
            <span className="text-xs text-zinc-400 block">Playstyle</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PLAYSTYLES.map((style) => {
                const active = style.id === selectedPlaystyle;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedPlaystyle(style.id)}
                    className={`min-h-[48px] px-3 py-2 rounded-lg border text-left transition-colors ${
                      active
                        ? 'bg-[#121212] border-[#C40C14] text-white'
                        : 'bg-black border-[#222222] text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <div className="text-xs font-semibold">{style.label}</div>
                    <div className="text-[11px] text-zinc-400 truncate">{style.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <span className="text-xs text-zinc-400 block">Claw Style</span>
            <div className="grid grid-cols-3 gap-2">
              {CLAW_STYLES.map((claw) => {
                const active = claw.id === selectedClaw;
                return (
                  <button
                    key={claw.id}
                    type="button"
                    onClick={() => setSelectedClaw(claw.id)}
                    className={`min-h-[48px] px-2.5 py-2 rounded-lg border text-center transition-colors flex flex-col items-center justify-center ${
                      active
                        ? 'bg-[#C40C14] border-[#C40C14] text-white'
                        : 'bg-black border-[#222222] text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <span className="text-xs font-bold whitespace-nowrap">{claw.short}</span>
                    <span className={`text-[11px] ${active ? 'text-white/85' : 'text-zinc-500'}`}>
                      {claw.id === '2_finger' ? 'Thumb' : claw.id === '3_finger' ? 'Hybrid' : 'Full'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-zinc-400">
          <span className="text-white font-semibold">{profile.device.name}</span>
          <span className="mx-1.5">·</span>
          <span>{profile.device.screenInches}&quot; {profile.device.chipset}</span>
          <span className="mx-1.5">·</span>
          <span>{profile.device.refreshRate}Hz</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => void handleCopyAll()}
            className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-lg border border-[#222222] bg-[#0A0A0A] hover:border-white text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-[#C40C14]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Setup' : 'Copy All'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleTriggerSave()}
            disabled={savingVault}
            className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            {isPro ? (
              <BookmarkPlus className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>
              {saveSuccess
                ? 'Saved to Vault'
                : isPro
                ? 'Save to Vault'
                : 'Save (Pro)'}
            </span>
          </button>
        </div>
      </div>

      {/* Save Prompt Modal */}
      {showSavePrompt && (
        <form
          onSubmit={(e) => void handleConfirmSave(e)}
          className="bg-[#0A0A0A] border border-[#C40C14] rounded-xl p-4 space-y-3"
        >
          <label className="block text-xs font-semibold text-white">
            Cloud Vault Setup Name
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={80}
              required
              value={saveLabel}
              onChange={(e) => setSaveLabel(e.target.value)}
              placeholder="e.g. 15 Pro Max · One-Tap"
              className="flex-1 min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] focus:border-[#C40C14] outline-none text-sm text-white"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingVault}
                className="min-h-[44px] px-4 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-xs font-semibold whitespace-nowrap"
              >
                {savingVault ? 'Saving...' : 'Confirm Save'}
              </button>
              <button
                type="button"
                onClick={() => setShowSavePrompt(false)}
                className="min-h-[44px] px-4 rounded-lg border border-[#222222] bg-black text-zinc-300 text-xs font-semibold whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Primary Outputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Free Fire Sensitivity + Fire Button */}
        <section className="lg:col-span-7 bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-[#C40C14]" />
              <h3 className="font-display text-lg font-bold text-white tracking-tight">
                Free Fire Sensitivity (OB46+ 200 Scale)
              </h3>
            </div>
            <span className="font-mono text-xs text-zinc-400 tabular-nums">0–200</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { label: 'General', val: profile.sensitivity.general },
              { label: 'Red Dot', val: profile.sensitivity.redDot },
              { label: '2x Scope', val: profile.sensitivity.scope2x },
              { label: '4x Scope', val: profile.sensitivity.scope4x },
              { label: 'Sniper Scope', val: profile.sensitivity.sniperScope },
              { label: 'Free Look', val: profile.sensitivity.freeLook },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-black border border-[#222222] rounded-lg p-3 space-y-1"
              >
                <div className="text-xs text-zinc-400">{item.label}</div>
                <div className="font-mono text-2xl font-bold text-white tabular-nums">
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#222222] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-zinc-400">Fire Button Size & Placement</div>
              <p className="text-xs text-zinc-300 mt-0.5">{profile.fireButtonPlacement}</p>
            </div>
            <div className="bg-black border border-[#C40C14] rounded-lg px-4 py-2 text-center shrink-0">
              <div className="text-[11px] text-zinc-400">Fire Size</div>
              <div className="font-mono text-2xl font-bold text-[#C40C14] tabular-nums">
                {profile.fireButtonPct}%
              </div>
            </div>
          </div>
        </section>

        {/* iOS Accessibility Calibration */}
        <section className="lg:col-span-5 bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#C40C14]" />
            <h3 className="font-display text-lg font-bold text-white tracking-tight">
              iOS Pointer & Touch Calibration
            </h3>
          </div>

          <div className="divide-y divide-[#222222] text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">Gliding Cursor</span>
              <span className="font-mono text-xs font-bold text-white tabular-nums text-right">
                {profile.iosSettings.glidingCursor}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">Tracking Sensitivity</span>
              <span className="font-mono text-xs font-bold text-white tabular-nums">
                {profile.iosSettings.trackingSensitivity} / 100
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">AssistiveTouch</span>
              <span className="text-xs font-medium text-white text-right">
                {profile.iosSettings.assistiveTouch}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">Haptic Touch</span>
              <span className="font-mono text-xs font-bold text-white">
                {profile.iosSettings.hapticTouch}
              </span>
            </div>
            <div className="pt-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">Touch Accommodations</span>
              <span className="text-xs font-medium text-zinc-300 text-right">
                {profile.iosSettings.touchAccommodations}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Aim & Headshot Fixer + Gun Drag Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#C40C14]" />
            <h3 className="font-display text-lg font-bold text-white tracking-tight">
              Aim & Headshot Fixer
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-black border border-[#222222] rounded-lg p-3 space-y-1">
              <div className="font-semibold text-white">Over-Drag Fix (Shots Above Head)</div>
              <p className="text-zinc-400 leading-relaxed">{profile.aimFixer.overDragFix}</p>
            </div>
            <div className="bg-black border border-[#222222] rounded-lg p-3 space-y-1">
              <div className="font-semibold text-white">Chest-Lock Fix (Stuck on Body)</div>
              <p className="text-zinc-400 leading-relaxed">{profile.aimFixer.chestLockFix}</p>
            </div>
            <div className="bg-black border border-[#222222] rounded-lg p-3 space-y-1">
              <div className="font-semibold text-white">Scope Recoil Control</div>
              <p className="text-zinc-400 leading-relaxed">{profile.aimFixer.recoilControl}</p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white tracking-tight">
              Gun Drag Guide
            </h3>
            <span className="text-xs text-zinc-400">Calibrated for {profile.fireButtonPct}% Fire Button</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {profile.gunDragGuide.map((item) => (
              <div
                key={item.gunClass}
                className="bg-black border border-[#222222] rounded-lg p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{item.gunClass}</span>
                  <span className="text-[11px] font-mono text-[#C40C14]">{item.dragType}</span>
                </div>
                <div className="text-[11px] text-zinc-500">{item.weapons}</div>
                <p className="text-xs text-zinc-300 leading-relaxed pt-1">{item.tip}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Lag-Free Graphics Blueprint */}
      <section className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#C40C14]" />
          <h3 className="font-display text-lg font-bold text-white tracking-tight">
            Lag-Free Graphics Blueprint ({profile.device.name})
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">Graphics</div>
            <div className="text-sm font-bold text-white mt-0.5">{profile.graphicsBlueprint.graphics}</div>
          </div>
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">High FPS</div>
            <div className="text-sm font-bold text-white mt-0.5">{profile.graphicsBlueprint.highFps}</div>
          </div>
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">Shadow</div>
            <div className="text-sm font-bold text-white mt-0.5">{profile.graphicsBlueprint.shadow}</div>
          </div>
          <div className="bg-black border border-[#222222] rounded-lg p-3">
            <div className="text-xs text-zinc-400">Auto-Scale</div>
            <div className="text-sm font-bold text-white mt-0.5">{profile.graphicsBlueprint.autoScale}</div>
          </div>
        </div>

        <ul className="space-y-1.5 text-xs text-zinc-300 border-t border-[#222222] pt-3">
          {profile.graphicsBlueprint.iosThermalTips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-mono text-[#C40C14]">0{idx + 1}.</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
