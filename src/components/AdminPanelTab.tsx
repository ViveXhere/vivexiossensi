import React, { useState } from 'react';
import {
  Check,
  X,
  Plus,
  Trash2,
  ShieldCheck,
  UserX,
  UserCheck,
  Save,
} from 'lucide-react';
import {
  VALIDATION_LIMITS,
  type PaymentRequest,
  type PresetConfig,
  type PublicAppConfig,
  type RedeemCodeDoc,
  type UserProfile,
  type ViveXPresetItem,
} from '../types/app';

interface AdminPanelTabProps {
  paymentRequests: PaymentRequest[];
  usersList: UserProfile[];
  redeemCodes: RedeemCodeDoc[];
  publicConfig: PublicAppConfig;
  presets: PresetConfig;
  onApprovePayment: (req: PaymentRequest) => Promise<void>;
  onRejectPayment: (req: PaymentRequest, note: string) => Promise<void>;
  onToggleUserPro: (user: UserProfile, grant: boolean) => Promise<void>;
  onCreateRedeemCode: (payload: { code: string; maxUses: number; note: string }) => Promise<void>;
  onToggleRedeemCode: (codeDoc: RedeemCodeDoc) => Promise<void>;
  onDeleteRedeemCode: (code: string) => Promise<void>;
  onSavePublicConfig: (config: Omit<PublicAppConfig, 'updatedAt' | 'updatedBy'>) => Promise<void>;
  onSavePresets: (presets: Omit<PresetConfig, 'updatedAt' | 'updatedBy'>) => Promise<void>;
}

type AdminSection = 'payments' | 'members' | 'codes' | 'presets' | 'upi';

export const AdminPanelTab: React.FC<AdminPanelTabProps> = ({
  paymentRequests,
  usersList,
  redeemCodes,
  publicConfig,
  presets,
  onApprovePayment,
  onRejectPayment,
  onToggleUserPro,
  onCreateRedeemCode,
  onToggleRedeemCode,
  onDeleteRedeemCode,
  onSavePublicConfig,
  onSavePresets,
}) => {
  const [section, setSection] = useState<AdminSection>('payments');
  const [paymentFilter, setPaymentFilter] = useState<'pending' | 'all'>('pending');
  const [memberSearch, setMemberSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Redeem Code Form
  const [newCode, setNewCode] = useState('');
  const [newCodeUses, setNewCodeUses] = useState(1);
  const [newCodeNote, setNewCodeNote] = useState('');

  // UPI & Pricing Form
  const [upiForm, setUpiForm] = useState({
    upiId: publicConfig.upiId,
    payeeName: publicConfig.payeeName,
    proPriceInr: publicConfig.proPriceInr,
    originalPriceInr: publicConfig.originalPriceInr,
    apkDownloadUrl: publicConfig.apkDownloadUrl,
  });

  // Presets Editor Form
  const [freestyleForm, setFreestyleForm] = useState<ViveXPresetItem>(presets.freestyle);
  const [defaultForm, setDefaultForm] = useState<ViveXPresetItem>(presets.defaultPreset);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const filteredPayments =
    paymentFilter === 'pending'
      ? paymentRequests.filter((p) => p.status === 'pending')
      : paymentRequests;

  const filteredUsers = usersList.filter((u) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.email.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q)
    );
  });

  const handleApprove = async (req: PaymentRequest) => {
    setBusyId(req.id);
    try {
      await onApprovePayment(req);
      flashStatus(`Approved ${req.userEmail} (${req.utrId}).`);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (req: PaymentRequest) => {
    setBusyId(req.id);
    try {
      await onRejectPayment(req, 'UTR not found in statement');
      flashStatus(`Rejected ${req.utrId}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCode.trim().toUpperCase();
    if (!VALIDATION_LIMITS.CODE_REGEX.test(cleaned) || cleaned.length < 4) {
      flashStatus('Code must be 4–32 uppercase letters/numbers.');
      return;
    }
    setBusyId('create-code');
    try {
      await onCreateRedeemCode({
        code: cleaned,
        maxUses: Math.max(1, Math.min(10000, Number(newCodeUses) || 1)),
        note: newCodeNote.trim().slice(0, 100),
      });
      setNewCode('');
      setNewCodeNote('');
      setNewCodeUses(1);
      flashStatus(`Created redeem code ${cleaned}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('save-upi');
    try {
      await onSavePublicConfig({
        upiId: upiForm.upiId.trim(),
        payeeName: upiForm.payeeName.trim(),
        proPriceInr: Math.max(1, Number(upiForm.proPriceInr) || 149),
        originalPriceInr: Math.max(1, Number(upiForm.originalPriceInr) || 299),
        apkDownloadUrl: upiForm.apkDownloadUrl.trim(),
      });
      flashStatus('Saved UPI ID, pricing, and APK link.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSavePresets = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('save-presets');
    try {
      await onSavePresets({
        freestyle: freestyleForm,
        defaultPreset: defaultForm,
      });
      flashStatus('Updated ViveX Freestyle & Default presets.');
    } finally {
      setBusyId(null);
    }
  };

  const renderPresetFields = (
    label: string,
    form: ViveXPresetItem,
    setForm: React.Dispatch<React.SetStateAction<ViveXPresetItem>>
  ) => (
    <div className="bg-black border border-[#222222] rounded-xl p-4 space-y-3">
      <h4 className="font-display text-lg font-bold text-white">{label}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block text-zinc-400 mb-1">Title</label>
          <input
            type="text"
            maxLength={60}
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg bg-[#0A0A0A] border border-[#222222] text-white"
          />
        </div>
        <div>
          <label className="block text-zinc-400 mb-1">HUD Code</label>
          <input
            type="text"
            maxLength={120}
            required
            value={form.hudCode}
            onChange={(e) => setForm({ ...form, hudCode: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg bg-[#0A0A0A] border border-[#222222] font-mono text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-zinc-400 mb-1">Subtitle</label>
          <input
            type="text"
            maxLength={120}
            required
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg bg-[#0A0A0A] border border-[#222222] text-white"
          />
        </div>
        {(
          [
            ['general', 'General'],
            ['redDot', 'Red Dot'],
            ['scope2x', '2x Scope'],
            ['scope4x', '4x Scope'],
            ['sniperScope', 'Sniper'],
            ['freeLook', 'Free Look'],
            ['fireButtonPct', 'Fire %'],
            ['trackingSensitivity', 'Tracking'],
          ] as const
        ).map(([key, name]) => (
          <div key={key}>
            <label className="block text-zinc-400 mb-1">{name}</label>
            <input
              type="number"
              min={0}
              max={200}
              required
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#0A0A0A] border border-[#222222] font-mono text-white"
            />
          </div>
        ))}
        <div className="sm:col-span-2">
          <label className="block text-zinc-400 mb-1">Gliding Cursor</label>
          <input
            type="text"
            maxLength={40}
            required
            value={form.glidingCursor}
            onChange={(e) => setForm({ ...form, glidingCursor: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg bg-[#0A0A0A] border border-[#222222] font-mono text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-zinc-400 mb-1">Owner Notes</label>
          <textarea
            rows={2}
            maxLength={300}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full p-3 rounded-lg bg-[#0A0A0A] border border-[#222222] text-white"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Owner Admin Panel
          </h2>
          <p className="text-xs text-zinc-400">
            Manage UPI approvals, Pro members, redeem codes, ViveX presets, and pricing.
          </p>
        </div>
        {statusMessage && (
          <div className="border border-[#C40C14] bg-[#0A0A0A] px-3 py-1.5 rounded-lg text-xs text-white">
            {statusMessage}
          </div>
        )}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#0A0A0A] border border-[#222222] rounded-xl p-1.5">
        {(
          [
            ['payments', `Payments (${paymentRequests.filter((p) => p.status === 'pending').length})`],
            ['members', `Members (${usersList.length})`],
            ['codes', `Codes (${redeemCodes.length})`],
            ['presets', 'ViveX Presets'],
            ['upi', 'UPI & Pricing'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSection(key)}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              section === key
                ? 'bg-[#C40C14] text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. Payment Requests */}
      {section === 'payments' && (
        <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">UPI Payment Queue</h3>
            <div className="flex gap-1 bg-black border border-[#222222] rounded-lg p-1">
              {(['pending', 'all'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setPaymentFilter(f)}
                  className={`min-h-[32px] px-3 rounded text-xs font-semibold capitalize ${
                    paymentFilter === f ? 'bg-[#C40C14] text-white' : 'text-zinc-400'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredPayments.length === 0 ? (
            <p className="text-xs text-zinc-400 py-4">No payment requests in this view.</p>
          ) : (
            <div className="divide-y divide-[#222222]">
              {filteredPayments.map((req) => (
                <div
                  key={req.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">{req.senderName}</span>
                      <span className="text-zinc-500">·</span>
                      <span className="font-mono text-[#C40C14]">UTR: {req.utrId}</span>
                      <span className="text-zinc-500">·</span>
                      <span className="font-mono text-white">₹{req.amountInr}</span>
                    </div>
                    <div className="text-zinc-400">
                      {req.userEmail} · {req.paymentApp.toUpperCase()} · Status:{' '}
                      <span className="uppercase font-mono text-white">{req.status}</span>
                    </div>
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => void handleApprove(req)}
                        className="min-h-[40px] px-3.5 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => void handleReject(req)}
                        className="min-h-[40px] px-3.5 rounded-lg border border-[#222222] bg-black hover:border-white text-zinc-300 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Members Grant/Revoke */}
      {section === 'members' && (
        <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-white">Member Management</h3>
            <input
              type="search"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="Filter by email or name..."
              className="min-h-[40px] px-3 rounded-lg bg-black border border-[#222222] text-xs text-white sm:w-64 outline-none focus:border-[#C40C14]"
            />
          </div>

          <div className="divide-y divide-[#222222]">
            {filteredUsers.map((u) => (
              <div
                key={u.uid}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-semibold text-white truncate">{u.displayName}</div>
                  <div className="text-zinc-400 truncate">
                    {u.email} · {u.isPro ? `Pro (${u.proSource})` : 'Free'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busyId === u.uid}
                  onClick={() => void onToggleUserPro(u, !u.isPro)}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
                    u.isPro
                      ? 'border border-[#222222] bg-black hover:border-[#C40C14] text-zinc-200'
                      : 'bg-[#C40C14] hover:bg-[#A30910] text-white'
                  }`}
                >
                  {u.isPro ? (
                    <>
                      <UserX className="w-3.5 h-3.5" />
                      Revoke Pro
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      Grant Pro
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Redeem Codes */}
      {section === 'codes' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => void handleCreateCode(e)}
            className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 space-y-3"
          >
            <h3 className="font-display text-lg font-bold text-white">Create Redeem Code</h3>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
              <input
                type="text"
                required
                maxLength={32}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="CODE (E.G. VIVEX2026)"
                className="sm:col-span-4 min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] font-mono text-white uppercase"
              />
              <input
                type="number"
                min={1}
                max={10000}
                required
                value={newCodeUses}
                onChange={(e) => setNewCodeUses(Number(e.target.value))}
                placeholder="Max uses"
                className="sm:col-span-2 min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] font-mono text-white"
              />
              <input
                type="text"
                maxLength={100}
                value={newCodeNote}
                onChange={(e) => setNewCodeNote(e.target.value)}
                placeholder="Optional note (e.g. Giveaway)"
                className="sm:col-span-4 min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] text-white"
              />
              <button
                type="submit"
                disabled={busyId === 'create-code'}
                className="sm:col-span-2 min-h-[44px] px-3 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Create
              </button>
            </div>
          </form>

          <div className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-4 sm:p-5 divide-y divide-[#222222]">
            {redeemCodes.length === 0 ? (
              <p className="text-xs text-zinc-400">No redeem codes created yet.</p>
            ) : (
              redeemCodes.map((c) => (
                <div
                  key={c.code}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-mono text-sm font-bold text-white">
                      {c.code}{' '}
                      <span className="text-xs font-normal text-zinc-400">
                        · {c.usedCount}/{c.maxUses} used · {c.active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    {c.note && <div className="text-zinc-500">{c.note}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void onToggleRedeemCode(c)}
                      className="min-h-[36px] px-3 rounded-lg border border-[#222222] bg-black text-white font-semibold"
                    >
                      {c.active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteRedeemCode(c.code)}
                      aria-label="Delete code"
                      className="min-h-[36px] min-w-[36px] rounded-lg border border-[#222222] bg-black text-zinc-400 hover:text-[#C40C14] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. ViveX Presets Editor */}
      {section === 'presets' && (
        <form onSubmit={(e) => void handleSavePresets(e)} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {renderPresetFields('Freestyle Preset', freestyleForm, setFreestyleForm)}
            {renderPresetFields('Default Preset', defaultForm, setDefaultForm)}
          </div>
          <button
            type="submit"
            disabled={busyId === 'save-presets'}
            className="min-h-[48px] px-6 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-sm font-semibold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{busyId === 'save-presets' ? 'Saving Presets...' : 'Save ViveX Presets'}</span>
          </button>
        </form>
      )}

      {/* 5. UPI ID & Pricing */}
      {section === 'upi' && (
        <form
          onSubmit={(e) => void handleSaveUpi(e)}
          className="bg-[#0A0A0A] border border-[#222222] rounded-xl p-5 space-y-4 max-w-2xl"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C40C14]" />
            <h3 className="font-display text-lg font-bold text-white">
              UPI Payment, Pricing & Android APK Settings
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Owner UPI ID</label>
              <input
                type="text"
                required
                maxLength={100}
                value={upiForm.upiId}
                onChange={(e) => setUpiForm({ ...upiForm, upiId: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Payee Display Name</label>
              <input
                type="text"
                required
                maxLength={80}
                value={upiForm.payeeName}
                onChange={(e) => setUpiForm({ ...upiForm, payeeName: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Pro Price (INR ₹)</label>
              <input
                type="number"
                min={1}
                max={50000}
                required
                value={upiForm.proPriceInr}
                onChange={(e) => setUpiForm({ ...upiForm, proPriceInr: Number(e.target.value) })}
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Strike-Through Original Price (INR ₹)</label>
              <input
                type="number"
                min={1}
                max={50000}
                required
                value={upiForm.originalPriceInr}
                onChange={(e) =>
                  setUpiForm({ ...upiForm, originalPriceInr: Number(e.target.value) })
                }
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] font-mono text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-zinc-400 mb-1">
                Optional Android APK Download URL (on Landing Screen)
              </label>
              <input
                type="url"
                maxLength={500}
                value={upiForm.apkDownloadUrl}
                onChange={(e) => setUpiForm({ ...upiForm, apkDownloadUrl: e.target.value })}
                placeholder="https://example.com/vivex-sensi.apk"
                className="w-full min-h-[44px] px-3 rounded-lg bg-black border border-[#222222] text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busyId === 'save-upi'}
            className="min-h-[48px] px-6 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-sm font-semibold"
          >
            {busyId === 'save-upi' ? 'Saving Settings...' : 'Save UPI & Pricing'}
          </button>
        </form>
      )}
    </div>
  );
};
