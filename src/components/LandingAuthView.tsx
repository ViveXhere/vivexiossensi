import React, { useState } from 'react';
import { Smartphone, Download, ShieldCheck, ArrowRight } from 'lucide-react';
import type { PublicAppConfig } from '../types/app';
import { SafariTipCard } from './PWAInstallControls';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface LandingAuthViewProps {
  onGoogleSignIn: () => Promise<void>;
  signingIn: boolean;
  authError: string | null;
  publicConfig: PublicAppConfig;
}

export const LandingAuthView: React.FC<LandingAuthViewProps> = ({
  onGoogleSignIn,
  signingIn,
  authError,
  publicConfig,
}) => {
  const { isInstallable, install } = usePWAInstall();
  const [apkNotice, setApkNotice] = useState(false);

  const hasApkUrl = publicConfig.apkDownloadUrl.trim().length > 0;

  const handleApkClick = () => {
    if (hasApkUrl) {
      window.location.assign(publicConfig.apkDownloadUrl.trim());
    } else if (isInstallable) {
      void install();
    } else {
      setApkNotice(true);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between">
      <header className="border-b border-[#222222] px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#C40C14] flex items-center justify-center font-display font-bold text-lg text-white">
              V
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
              ViveX SENSI iOS
            </span>
          </div>
          <span className="text-xs text-zinc-400 whitespace-nowrap">
            iOS 60Hz · 120Hz ProMotion
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-mono tracking-wider text-[#C40C14] uppercase">
                Free Fire iPhone Calibration
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.02] text-balance">
                Exact iPhone Sensitivity & iOS Cursor Control
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                Hardware-tuned sensitivity profiles for iPhone XR through 16 Pro Max. Generate exact Fire Button %, Gliding Cursor, Tracking Sensitivity, Aim Fixer, and save setups to your Cloud Vault.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 space-y-1">
                <p className="font-mono text-lg font-bold text-white tabular-nums">15 Models</p>
                <p className="text-xs text-zinc-400">iPhone XR–16 (60Hz) & 13–16 Pro Max (120Hz)</p>
              </div>
              <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 space-y-1">
                <p className="font-mono text-lg font-bold text-white tabular-nums">2/3/4 Claw</p>
                <p className="text-xs text-zinc-400">Gliding Cursor, AssistiveTouch & Haptic Touch</p>
              </div>
              <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 space-y-1">
                <p className="font-mono text-lg font-bold text-white tabular-nums">Cloud Vault</p>
                <p className="text-xs text-zinc-400">ViveX Freestyle & Default HUD presets synced</p>
              </div>
            </div>
          </div>

          {/* Right Auth & Install Card */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
            <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  Sign in to Continue
                </h2>
                <p className="text-xs text-zinc-400">
                  Sync your Cloud Vault, Pro membership, and ViveX HUD codes across devices.
                </p>
              </div>

              {authError && (
                <div className="border border-[#C40C14] bg-black rounded-lg p-3 text-xs text-white">
                  {authError}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={() => void onGoogleSignIn()}
                className="w-full min-h-[48px] px-4 rounded-lg bg-[#C40C14] hover:bg-[#A30910] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="border-t border-[#222222] pt-4 space-y-3">
                <button
                  type="button"
                  onClick={handleApkClick}
                  className="w-full min-h-[44px] px-4 rounded-lg border border-[#222222] bg-[#121212] hover:border-white text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4 text-[#C40C14]" />
                  <span>Download Android APK</span>
                </button>
                {apkNotice && (
                  <p className="text-xs text-zinc-400 text-center">
                    Android APK package is not linked yet. iPhone and Android users can install this PWA directly from the browser menu.
                  </p>
                )}
              </div>
            </div>

            <SafariTipCard />

            <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
              <span className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                Mobile-First OLED PWA
              </span>
              <span>One-Time Pro Unlock</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
