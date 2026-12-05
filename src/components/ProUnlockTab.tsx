import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  ExternalLink,
  Clock,
} from 'lucide-react';
import {
  VALIDATION_LIMITS,
  type PaymentAppId,
  type PaymentRequest,
  type PublicAppConfig,
  type UserProfile,
} from '../types/app';

interface ProUnlockTabProps {
  userProfile: UserProfile;
  publicConfig: PublicAppConfig;
  myRequests: PaymentRequest[];
  onSubmitPayment: (payload: {
    senderName: string;
    utrId: string;
    paymentApp: PaymentAppId;
  }) => Promise<void>;
  onRedeemCode: (code: string) => Promise<{ ok: boolean; message: string }>;
}

const UPI_APPS: { id: PaymentAppId; label: string; schemePrefix: string; primary?: boolean }[] = [
  { id: 'gpay', label: 'Google Pay', schemePrefix: 'tez://upi/pay', primary: true },
  { id: 'phonepe', label: 'PhonePe', schemePrefix: 'phonepe://pay' },
  { id: 'paytm', label: 'Paytm', schemePrefix: 'paytmmp://pay' },
  { id: 'bhim', label: 'BHIM UPI', schemePrefix: 'upi://pay' },
  { id: 'fampay', label: 'FamPay', schemePrefix: 'upi://pay' },
];

export const ProUnlockTab: React.FC<ProUnlockTabProps> = ({
  userProfile,
  publicConfig,
  myRequests,
  onSubmitPayment,
  onRedeemCode,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [selectedApp, setSelectedApp] = useState<PaymentAppId>('gpay');
  const [senderName, setSenderName] = useState('');
  const [utrId, setUtrId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDone, setSubmitDone] = useState(false);

  const [redeemInput, setRedeemInput] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemFeedback, setRedeemFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const upiQuery = `pa=${encodeURIComponent(publicConfig.upiId)}&pn=${encodeURIComponent(
    publicConfig.payeeName
  )}&am=${publicConfig.proPriceInr}&cu=INR&tn=${encodeURIComponent('ViveX SENSI Pro')}`;

  const standardUpiUri = `upi://pay?${upiQuery}`;

  const handleCopyUpi = async () => {
    await navigator.clipboard.writeText(publicConfig.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleOpenAppTile = (appId: PaymentAppId, schemePrefix: string) => {
    setSelectedApp(appId);
    const url = `${schemePrefix}?${upiQuery}`;
    window.location.href = url;
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const cleanSender = senderName.trim();
    const cleanUtr = utrId.trim();

    if (
      cleanSender.length < VALIDATION_LIMITS.MIN_SENDER_NAME ||
      cleanSender.length > VALIDATION_LIMITS.MAX_SENDER_NAME
    ) {
      setSubmitError('Sender Name must be between 2 and 100 characters.');
      return;
    }

    if (
      cleanUtr.length < VALIDATION_LIMITS.MIN_UTR ||
      cleanUtr.length > VALIDATION_LIMITS.MAX_UTR ||
      !VALIDATION_LIMITS.UTR_REGEX.test(cleanUtr)
    ) {
      setSubmitError(
        'UTR / FamPay ID must be 6–40 characters using letters, numbers, hyphens, or underscores.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitPayment({
        senderName: cleanSender,
        utrId: cleanUtr,
        paymentApp: selectedApp,
      });
      setSenderName('');
      setUtrId('');
      setSubmitDone(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit payment request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = redeemInput.trim().toUpperCase();
    if (
      normalized.length < VALIDATION_LIMITS.MIN_CODE ||
      normalized.length > VALIDATION_LIMITS.MAX_CODE ||
      !VALIDATION_LIMITS.CODE_REGEX.test(normalized)
    ) {
      setRedeemFeedback({
        ok: false,
        message: 'Enter a valid code (4–32 uppercase letters, numbers, - or _).',
      });
      return;
    }
    setRedeeming(true);
    setRedeemFeedback(null);
    try {
      const res = await onRedeemCode(normalized);
      setRedeemFeedback(res);
      if (res.ok) {
        setRedeemInput('');
      }
    } finally {
      setRedeeming(false);
    }
  };

  if (userProfile.isPro) {
    return (
      <div className="bg-[#0A0A0A] border border-[#C40C14] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#C40C14] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              Pro Access Active
            </h2>
            <p className="text-xs text-zinc-400">
              Your account ({userProfile.email}) has lifetime access to Cloud Vault and ViveX HUD Codes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Pricing Summary */}
      <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#C40C14] uppercase">One-Time Lifetime Unlock</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Unlock ViveX SENSI Pro
          </h2>
          <p className="text-xs text-zinc-400">
            Includes Cloud Vault sync, ViveX Freestyle & Default HUD Codes, and lifetime preset updates.
          </p>
        </div>

        <div className="flex items-baseline gap-2.5 bg-black border border-[#222222] rounded-lg px-4 py-3 shrink-0 self-start sm:self-auto">
          <span className="font-mono text-3xl font-bold text-white tabular-nums">
            ₹{publicConfig.proPriceInr}
          </span>
          {publicConfig.originalPriceInr > publicConfig.proPriceInr && (
            <span className="font-mono text-sm text-zinc-500 line-through tabular-nums">
              ₹{publicConfig.originalPriceInr}
            </span>
          )}
        </div>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-2 gap-2 bg-[#0A0A0A] border border-[#222222] rounded-xl p-1.5">
        <button
          type="button"
          onClick={() => setStep(1)}
          className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors ${
            step === 1 ? 'bg-[#C40C14] text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Step 1 · Pay via UPI or Code
        </button>
        <button
          type="button"
          onClick={() => setStep(2)}
          className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors ${
            step === 2 ? 'bg-[#C40C14] text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Step 2 · Submit UTR Proof
        </button>
      </div>

      {step === 1 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: QR + UPI ID */}
          <div className="lg:col-span-5 bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 flex flex-col items-center text-center space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-white">Scan UPI QR Code</h3>
              <p className="text-xs text-zinc-400">
                Pay ₹{publicConfig.proPriceInr} to {publicConfig.payeeName}
              </p>
            </div>

            <div className="bg-white p-3.5 rounded-xl">
              <QRCodeSVG
                value={standardUpiUri}
                size={184}
                bgColor="#FFFFFF"
                fgColor="#000000"
                level="M"
              />
            </div>

            <div className="w-full bg-black border border-[#222222] rounded-lg p-3 flex items-center justify-between gap-2">
              <div className="text-left min-w-0">
                <div className="text-[11px] text-zinc-500">UPI ID</div>
                <div className="font-mono text-xs sm:text-sm font-semibold text-white truncate">
                  {publicConfig.upiId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyUpi()}
                className="min-h-[40px] px-3 rounded-lg bg-[#121212] border border-[#222222] hover:border-[#C40C14] text-xs font-semibold text-white flex items-center gap-1.5 shrink-0 transition-colors"
              >
                {copiedUpi ? (
                  <Check className="w-3.5 h-3.5 text-[#C40C14]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Right: App Tiles + Proceed + Redeem Code */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-white">
                  Pay Using UPI App
                </h3>
                <p className="text-xs text-zinc-400">
                  Tap an app below on mobile or scan the QR code, then proceed to Step 2.
                </p>
              </div>

              {/* GPay Main Tile */}
              <button
                type="button"
                onClick={() => handleOpenAppTile('gpay', 'tez://upi/pay')}
                className="w-full min-h-[52px] px-4 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-sm font-semibold flex items-center justify-between transition-colors"
              >
                <span>Pay ₹{publicConfig.proPriceInr} with Google Pay (Main)</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              {/* Secondary App Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {UPI_APPS.filter((a) => !a.primary).map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleOpenAppTile(app.id, app.schemePrefix)}
                    className="min-h-[44px] px-3 rounded-lg border border-[#222222] bg-black hover:border-white text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{app.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full min-h-[48px] px-4 rounded-lg border border-white bg-black hover:bg-white hover:text-black text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <span>I Have Paid — Proceed to Step 2</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Redeem Code Option */}
            <form
              onSubmit={(e) => void handleRedeem(e)}
              className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#C40C14]" />
                <h3 className="font-display text-lg font-bold text-white">Have a Redeem Code?</h3>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={redeemInput}
                  onChange={(e) => setRedeemInput(e.target.value.toUpperCase())}
                  maxLength={VALIDATION_LIMITS.MAX_CODE}
                  placeholder="ENTER CODE"
                  className="flex-1 min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] focus:border-[#C40C14] outline-none font-mono text-sm text-white uppercase"
                />
                <button
                  type="submit"
                  disabled={redeeming}
                  className="min-h-[44px] px-5 rounded-lg bg-[#121212] border border-[#222222] hover:border-[#C40C14] text-white text-xs font-semibold whitespace-nowrap transition-colors"
                >
                  {redeeming ? 'Verifying...' : 'Redeem Code'}
                </button>
              </div>

              {redeemFeedback && (
                <p
                  className={`text-xs ${
                    redeemFeedback.ok ? 'text-white font-semibold' : 'text-[#C40C14]'
                  }`}
                >
                  {redeemFeedback.message}
                </p>
              )}
            </form>
          </div>
        </div>
      ) : (
        /* Step 2: Submit Sender Name + UTR/FamPay ID */
        <form
          onSubmit={(e) => void handleStep2Submit(e)}
          className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-4 max-w-2xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Step 2 · Payment Verification
              </h3>
              <p className="text-xs text-zinc-400">
                Enter the exact Sender Name and 12-digit UTR or FamPay Transaction ID.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[40px] px-3 rounded-lg border border-[#222222] bg-black text-xs text-zinc-300 hover:text-white flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-zinc-400">Payment App Used</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[...UPI_APPS, { id: 'qr' as PaymentAppId, label: 'UPI QR' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedApp(item.id)}
                  className={`min-h-[40px] px-2 rounded-lg border text-xs font-semibold transition-colors ${
                    selectedApp === item.id
                      ? 'bg-[#C40C14] border-[#C40C14] text-white'
                      : 'bg-black border-[#222222] text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-400" htmlFor="sender-name">
                Sender Name (on UPI Account)
              </label>
              <input
                id="sender-name"
                type="text"
                required
                minLength={VALIDATION_LIMITS.MIN_SENDER_NAME}
                maxLength={VALIDATION_LIMITS.MAX_SENDER_NAME}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] focus:border-[#C40C14] outline-none text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-400" htmlFor="utr-id">
                UTR / FamPay Transaction ID
              </label>
              <input
                id="utr-id"
                type="text"
                required
                minLength={VALIDATION_LIMITS.MIN_UTR}
                maxLength={VALIDATION_LIMITS.MAX_UTR}
                value={utrId}
                onChange={(e) => setUtrId(e.target.value)}
                placeholder="e.g. 432910482910"
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] focus:border-[#C40C14] outline-none font-mono text-sm text-white"
              />
            </div>
          </div>

          {submitError && (
            <div className="border border-[#C40C14] bg-black rounded-lg p-3 text-xs text-white">
              {submitError}
            </div>
          )}

          {submitDone && (
            <div className="border border-white bg-black rounded-lg p-3 text-xs text-white">
              Payment proof submitted. Owner verification usually completes shortly; Pro activates automatically once approved.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-lg bg-[#C40C14] hover:bg-[#A30910] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {submitting ? 'Submitting Proof...' : `Submit ₹${publicConfig.proPriceInr} Payment Proof`}
          </button>
        </form>
      )}

      {/* User's Payment Verification History */}
      {myRequests.length > 0 && (
        <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#C40C14]" />
            <h3 className="font-display text-lg font-bold text-white">
              Your Verification Requests
            </h3>
          </div>
          <div className="divide-y divide-[#222222]">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="text-white font-semibold">
                    {req.senderName} · <span className="font-mono">UTR: {req.utrId}</span>
                  </div>
                  <div className="text-zinc-400">
                    ₹{req.amountInr} via {req.paymentApp.toUpperCase()}
                    {req.adminNote ? ` · Note: ${req.adminNote}` : ''}
                  </div>
                </div>
                <div
                  className={`font-mono font-bold uppercase ${
                    req.status === 'approved'
                      ? 'text-white'
                      : req.status === 'rejected'
                      ? 'text-[#C40C14]'
                      : 'text-zinc-400'
                  }`}
                >
                  {req.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
