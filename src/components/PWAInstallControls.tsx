import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#222222] bg-[#0A0A0A] hover:border-[#C40C14] text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
      >
        <Download className="w-3.5 h-3.5 text-[#C40C14]" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#222222] bg-[#0A0A0A] hover:border-[#C40C14] text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <Share className="w-3.5 h-3.5 text-[#C40C14]" />
          Add to Home
        </button>

        {showIOSGuide && (
          <IOSInstallModal onClose={() => setShowIOSGuide(false)} />
        )}
      </>
    );
  }

  return null;
};

export const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-sm bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white tracking-tight">
            Add to Home Screen (iPhone)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ol className="space-y-3 text-sm text-zinc-300">
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold text-[#C40C14] pt-0.5">01</span>
            <span>
              Open this page in <strong className="text-white">Safari</strong> on your iPhone.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold text-[#C40C14] pt-0.5">02</span>
            <span className="flex items-center gap-1.5 flex-wrap">
              Tap the <Share className="w-4 h-4 text-white inline" />{' '}
              <strong className="text-white">Share</strong> button in the bottom Safari bar.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono text-xs font-bold text-[#C40C14] pt-0.5">03</span>
            <span className="flex items-center gap-1.5 flex-wrap">
              Scroll down and tap <PlusSquare className="w-4 h-4 text-white inline" />{' '}
              <strong className="text-white">Add to Home Screen</strong>.
            </span>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-sm font-semibold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export const SafariTipCard: React.FC = () => {
  const { isInstalled } = usePWAInstall();
  const [open, setOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-white">Add to Home Screen (iPhone)</p>
          <p className="text-xs text-zinc-400">
            Install as a full-screen iOS app via Safari Share menu for instant access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[44px] px-3.5 rounded-lg border border-[#222222] bg-[#121212] hover:border-[#C40C14] text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
        >
          How to Add
        </button>
      </div>
      {open && <IOSInstallModal onClose={() => setOpen(false)} />}
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto z-50 flex items-center gap-2 rounded-lg bg-[#C40C14] px-3.5 py-2 text-xs font-semibold text-white border border-white/20">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Mode — Cached calculator tools remain active.</span>
    </div>
  );
};
