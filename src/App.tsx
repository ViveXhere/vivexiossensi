import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Sliders,
  Sparkles,
  Cloud,
  Crown,
  Shield,
  LogOut,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { DEFAULT_PRESET_CONFIG, DEFAULT_PUBLIC_CONFIG } from './lib/defaults';
import { generateSensiProfile } from './lib/sensiEngine';
import {
  OWNER_EMAILS,
  VALIDATION_LIMITS,
  type ClawStyleId,
  type PaymentAppId,
  type PaymentRequest,
  type PlaystyleId,
  type PresetConfig,
  type PublicAppConfig,
  type RedeemCodeDoc,
  type UserProfile,
  type VaultSetup,
} from './types/app';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingAuthView } from './components/LandingAuthView';
import { SensiGeneratorTab } from './components/SensiGeneratorTab';
import { ViveXPresetsTab } from './components/ViveXPresetsTab';
import { CloudVaultTab } from './components/CloudVaultTab';
import { ProUnlockTab } from './components/ProUnlockTab';
import { AdminPanelTab } from './components/AdminPanelTab';
import {
  OfflineIndicator,
  PWAInstallButton,
  SafariTipCard,
} from './components/PWAInstallControls';

type MainTab = 'generator' | 'presets' | 'vault' | 'pro' | 'admin';

function MainApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<MainTab>('generator');

  // Sensi Generator State
  const [selectedDeviceId, setSelectedDeviceId] = useState('iphone_15_pro');
  const [selectedPlaystyle, setSelectedPlaystyle] = useState<PlaystyleId>('one_tap');
  const [selectedClaw, setSelectedClaw] = useState<ClawStyleId>('4_finger');

  // Config & Presets
  const [publicConfig, setPublicConfig] = useState<PublicAppConfig>(DEFAULT_PUBLIC_CONFIG);
  const [presets, setPresets] = useState<PresetConfig>(DEFAULT_PRESET_CONFIG);

  // User Vault & Payment Requests
  const [vaultSetups, setVaultSetups] = useState<VaultSetup[]>([]);
  const [loadingVault, setLoadingVault] = useState(false);
  const [savingVault, setSavingVault] = useState(false);
  const [myRequests, setMyRequests] = useState<PaymentRequest[]>([]);

  // Admin Collections
  const [allPayments, setAllPayments] = useState<PaymentRequest[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allCodes, setAllCodes] = useState<RedeemCodeDoc[]>([]);

  const isOwnerAdmin =
    !!firebaseUser?.emailVerified &&
    !!firebaseUser?.email &&
    (OWNER_EMAILS as readonly string[]).includes(firebaseUser.email);

  const effectiveIsPro = Boolean(userProfile?.isPro || isOwnerAdmin);

  // Load public app config (UPI ID, pricing, APK URL)
  useEffect(() => {
    const loadPublicConfig = async () => {
      try {
        const snap = await getDoc(doc(db, 'appConfig', 'public'));
        if (snap.exists()) {
          setPublicConfig(snap.data() as PublicAppConfig);
        }
      } catch {
        // Default config stays active until admin saves one
      }
    };
    void loadPublicConfig();
  }, []);

  // Auth listener & User Profile bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setUserProfile(null);
        setVaultSetups([]);
        setMyRequests([]);
        return;
      }

      const userRef = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const initialProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: (user.displayName || 'Player').slice(0, 120),
            ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 500) } : {}),
            isPro: false,
            proSource: 'none',
            createdAt: serverTimestamp() as UserProfile['createdAt'],
            updatedAt: serverTimestamp() as UserProfile['updatedAt'],
          };
          await setDoc(userRef, initialProfile);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    });
    return unsub;
  }, []);

  // Live sync user profile, presets, and user's payment requests
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const loadPresets = async () => {
      try {
        const snap = await getDoc(doc(db, 'appConfig', 'presets'));
        if (snap.exists()) {
          setPresets(snap.data() as PresetConfig);
        }
      } catch {
        // Keep defaults if not yet created by owner
      }
    };
    void loadPresets();

    const unsubConfig = onSnapshot(
      doc(db, 'appConfig', 'public'),
      (snap) => {
        if (snap.exists()) {
          setPublicConfig(snap.data() as PublicAppConfig);
        }
      },
      () => {
        // Ignore if not seeded yet
      }
    );

    const reqQuery = query(
      collection(db, 'paymentRequests'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsubRequests = onSnapshot(
      reqQuery,
      (snap) => {
        setMyRequests(snap.docs.map((d) => d.data() as PaymentRequest));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'paymentRequests')
    );

    return () => {
      unsubUser();
      unsubConfig();
      unsubRequests();
    };
  }, [authReady, firebaseUser]);

  // Live sync Cloud Vault when user is Pro or Admin
  useEffect(() => {
    if (!authReady || !firebaseUser || !effectiveIsPro) {
      setVaultSetups([]);
      return;
    }
    const uid = firebaseUser.uid;
    setLoadingVault(true);
    const vaultQuery = query(
      collection(db, 'users', uid, 'vault'),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const unsubVault = onSnapshot(
      vaultQuery,
      (snap) => {
        setVaultSetups(snap.docs.map((d) => d.data() as VaultSetup));
        setLoadingVault(false);
      },
      (err) => {
        setLoadingVault(false);
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/vault`);
      }
    );
    return unsubVault;
  }, [authReady, firebaseUser, effectiveIsPro]);

  // Admin listeners (only mounted for verified Owner Admins)
  useEffect(() => {
    if (!authReady || !firebaseUser || !isOwnerAdmin) return;

    const paymentsQ = query(
      collection(db, 'paymentRequests'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubPayments = onSnapshot(
      paymentsQ,
      (snap) => setAllPayments(snap.docs.map((d) => d.data() as PaymentRequest)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'paymentRequests')
    );

    const codesQ = query(
      collection(db, 'redeemCodes'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubCodes = onSnapshot(
      codesQ,
      (snap) => setAllCodes(snap.docs.map((d) => d.data() as RedeemCodeDoc)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'redeemCodes')
    );

    const loadUsers = async () => {
      try {
        const usersQ = query(collection(db, 'users'), limit(100));
        const snap = await getDocs(usersQ);
        setAllUsers(snap.docs.map((d) => d.data() as UserProfile));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
    };
    void loadUsers();

    return () => {
      unsubPayments();
      unsubCodes();
    };
  }, [authReady, firebaseUser, isOwnerAdmin]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveToVault = async (label: string) => {
    if (!firebaseUser || !effectiveIsPro) return;
    const uid = firebaseUser.uid;
    const setupId = `setup_${Date.now()}`;
    const generated = generateSensiProfile(
      selectedDeviceId,
      selectedPlaystyle,
      selectedClaw
    );

    setSavingVault(true);
    try {
      await setDoc(doc(db, 'users', uid, 'vault', setupId), {
        id: setupId,
        ownerId: uid,
        label: label.slice(0, VALIDATION_LIMITS.MAX_LABEL),
        deviceId: generated.device.id,
        deviceName: generated.device.name,
        refreshRate: generated.device.refreshRate,
        playstyle: generated.playstyle,
        clawStyle: generated.clawStyle,
        general: generated.sensitivity.general,
        redDot: generated.sensitivity.redDot,
        scope2x: generated.sensitivity.scope2x,
        scope4x: generated.sensitivity.scope4x,
        sniperScope: generated.sensitivity.sniperScope,
        freeLook: generated.sensitivity.freeLook,
        fireButtonPct: generated.fireButtonPct,
        glidingCursor: generated.iosSettings.glidingCursor,
        glidingCursorSpeed: generated.iosSettings.glidingCursorSpeed,
        trackingSensitivity: generated.iosSettings.trackingSensitivity,
        assistiveTouch: generated.iosSettings.assistiveTouch,
        hapticTouch: generated.iosSettings.hapticTouch,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}/vault/${setupId}`);
    } finally {
      setSavingVault(false);
    }
  };

  const handleDeleteVaultSetup = async (setupId: string) => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;
    try {
      await deleteDoc(doc(db, 'users', uid, 'vault', setupId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/vault/${setupId}`);
    }
  };

  const handleLoadVaultSetup = (setup: VaultSetup) => {
    setSelectedDeviceId(setup.deviceId);
    setSelectedPlaystyle(setup.playstyle);
    setSelectedClaw(setup.clawStyle);
    setActiveTab('generator');
  };

  const handleSubmitPayment = async (payload: {
    senderName: string;
    utrId: string;
    paymentApp: PaymentAppId;
  }) => {
    if (!firebaseUser) return;
    const requestId = `pay_${Date.now()}_${firebaseUser.uid.slice(0, 6)}`;
    try {
      await setDoc(doc(db, 'paymentRequests', requestId), {
        id: requestId,
        uid: firebaseUser.uid,
        userEmail: firebaseUser.email || 'user@example.com',
        userName: (firebaseUser.displayName || 'Player').slice(0, 120),
        senderName: payload.senderName,
        utrId: payload.utrId,
        paymentApp: payload.paymentApp,
        amountInr: publicConfig.proPriceInr,
        upiIdUsed: publicConfig.upiId,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `paymentRequests/${requestId}`);
    }
  };

  const handleRedeemCode = async (
    code: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!firebaseUser) return { ok: false, message: 'Sign in required.' };
    const uid = firebaseUser.uid;
    const codeRef = doc(db, 'redeemCodes', code);
    const redemptionRef = doc(db, 'codeRedemptions', `${code}_${uid}`);
    const userRef = doc(db, 'users', uid);

    try {
      await runTransaction(db, async (tx) => {
        const codeSnap = await tx.get(codeRef);
        if (!codeSnap.exists()) {
          throw new Error('CODE_NOT_FOUND');
        }
        const codeData = codeSnap.data() as RedeemCodeDoc;
        if (!codeData.active) {
          throw new Error('CODE_INACTIVE');
        }
        if (codeData.usedCount >= codeData.maxUses) {
          throw new Error('CODE_EXHAUSTED');
        }
        const redemptionSnap = await tx.get(redemptionRef);
        if (redemptionSnap.exists()) {
          throw new Error('ALREADY_REDEEMED');
        }

        tx.set(redemptionRef, {
          uid,
          code,
          redeemedAt: serverTimestamp(),
        });
        tx.update(codeRef, {
          usedCount: codeData.usedCount + 1,
        });
        tx.update(userRef, {
          isPro: true,
          proSource: 'redeem_code',
          proCode: code,
          updatedAt: serverTimestamp(),
        });
      });

      return { ok: true, message: 'Pro access unlocked via redeem code.' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'CODE_NOT_FOUND') {
        return { ok: false, message: 'Invalid redeem code.' };
      }
      if (msg === 'CODE_INACTIVE') {
        return { ok: false, message: 'This redeem code is currently paused.' };
      }
      if (msg === 'CODE_EXHAUSTED') {
        return { ok: false, message: 'This redeem code has reached its usage limit.' };
      }
      if (msg === 'ALREADY_REDEEMED') {
        return { ok: false, message: 'You have already redeemed this code.' };
      }
      handleFirestoreError(err, OperationType.WRITE, `redeemCodes/${code}`);
    }
  };

  // Admin Handlers
  const handleApprovePayment = async (req: PaymentRequest) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'paymentRequests', req.id), {
        status: 'approved',
        adminNote: 'Verified and Pro activated',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', req.uid), {
        isPro: true,
        proSource: 'upi_approved',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setAllUsers((prev) =>
        prev.map((u) =>
          u.uid === req.uid ? { ...u, isPro: true, proSource: 'upi_approved' } : u
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `paymentRequests/${req.id}`);
    }
  };

  const handleRejectPayment = async (req: PaymentRequest, note: string) => {
    try {
      await updateDoc(doc(db, 'paymentRequests', req.id), {
        status: 'rejected',
        adminNote: note.slice(0, 200),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `paymentRequests/${req.id}`);
    }
  };

  const handleToggleUserPro = async (user: UserProfile, grant: boolean) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isPro: grant,
        proSource: grant ? 'admin_grant' : 'none',
        updatedAt: serverTimestamp(),
      });
      setAllUsers((prev) =>
        prev.map((u) =>
          u.uid === user.uid
            ? { ...u, isPro: grant, proSource: grant ? 'admin_grant' : 'none' }
            : u
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleCreateRedeemCode = async (payload: {
    code: string;
    maxUses: number;
    note: string;
  }) => {
    if (!firebaseUser) return;
    try {
      await setDoc(doc(db, 'redeemCodes', payload.code), {
        code: payload.code,
        active: true,
        maxUses: payload.maxUses,
        usedCount: 0,
        ...(payload.note ? { note: payload.note } : {}),
        createdBy: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `redeemCodes/${payload.code}`);
    }
  };

  const handleToggleRedeemCode = async (codeDoc: RedeemCodeDoc) => {
    try {
      await updateDoc(doc(db, 'redeemCodes', codeDoc.code), {
        active: !codeDoc.active,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `redeemCodes/${codeDoc.code}`);
    }
  };

  const handleDeleteRedeemCode = async (code: string) => {
    try {
      await deleteDoc(doc(db, 'redeemCodes', code));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `redeemCodes/${code}`);
    }
  };

  const handleSavePublicConfig = async (
    config: Omit<PublicAppConfig, 'updatedAt' | 'updatedBy'>
  ) => {
    if (!firebaseUser) return;
    try {
      await setDoc(doc(db, 'appConfig', 'public'), {
        ...config,
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser.uid,
      });
      setPublicConfig({ ...config });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'appConfig/public');
    }
  };

  const handleSavePresets = async (
    nextPresets: Omit<PresetConfig, 'updatedAt' | 'updatedBy'>
  ) => {
    if (!firebaseUser) return;
    try {
      await setDoc(doc(db, 'appConfig', 'presets'), {
        ...nextPresets,
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser.uid,
      });
      setPresets({ ...nextPresets });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'appConfig/presets');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-xs font-mono text-zinc-400">Initializing ViveX SENSI iOS...</div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <>
        <LandingAuthView
          onGoogleSignIn={handleGoogleSignIn}
          signingIn={signingIn}
          authError={authError}
          publicConfig={publicConfig}
        />
        <OfflineIndicator />
      </>
    );
  }

  const navItems: { id: MainTab; label: string; icon: typeof Sliders }[] = [
    { id: 'generator', label: 'Sensi', icon: Sliders },
    { id: 'presets', label: 'ViveX', icon: Sparkles },
    { id: 'vault', label: 'Vault', icon: Cloud },
    ...(!effectiveIsPro ? [{ id: 'pro' as MainTab, label: 'Pro', icon: Crown }] : []),
    ...(isOwnerAdmin ? [{ id: 'admin' as MainTab, label: 'Admin', icon: Shield }] : []),
  ];

  const currentProfileForUnlock: UserProfile = userProfile ?? {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: firebaseUser.displayName || 'Player',
    isPro: effectiveIsPro,
    proSource: 'none',
  };

  return (
    <div className="min-h-screen bg-black text-white pb-24 sm:pb-10">
      {/* Top Bar Contract: Brand — Nav Links — Primary Action */}
      <header className="sticky top-0 z-30 bg-black border-b border-[#222222] px-4 sm:px-6 py-3 pt-safe">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <div className="w-6 h-6 bg-[#C40C14] flex items-center justify-center font-display font-bold text-base text-white">
              V
            </div>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
              ViveX SENSI iOS
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activeTab === item.id
                    ? 'border-[#C40C14] text-white'
                    : 'border-transparent text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            {!effectiveIsPro && (
              <button
                type="button"
                onClick={() => setActiveTab('pro')}
                className="min-h-[38px] px-3 rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                Unlock Pro
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
              className="min-h-[38px] min-w-[38px] rounded-lg border border-[#222222] bg-[#0A0A0A] hover:border-white text-zinc-300 hover:text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Account & Status Row (Unboxed Metadata) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 border-b border-[#222222] pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-white font-semibold truncate">{firebaseUser.displayName}</span>
            <span>·</span>
            <span className="truncate">{firebaseUser.email}</span>
          </div>
          <div className="font-mono text-xs">
            <span className={effectiveIsPro ? 'text-white font-bold' : 'text-zinc-400'}>
              {isOwnerAdmin ? 'OWNER ADMIN' : effectiveIsPro ? 'PRO MEMBER' : 'FREE PLAN'}
            </span>
          </div>
        </div>

        {activeTab === 'generator' && (
          <>
            <SensiGeneratorTab
              selectedDeviceId={selectedDeviceId}
              setSelectedDeviceId={setSelectedDeviceId}
              selectedPlaystyle={selectedPlaystyle}
              setSelectedPlaystyle={setSelectedPlaystyle}
              selectedClaw={selectedClaw}
              setSelectedClaw={setSelectedClaw}
              isPro={effectiveIsPro}
              onSaveToVault={handleSaveToVault}
              onOpenUnlock={() => setActiveTab('pro')}
              savingVault={savingVault}
            />
            <SafariTipCard />
          </>
        )}

        {activeTab === 'presets' && (
          <ViveXPresetsTab
            presets={presets}
            isPro={effectiveIsPro}
            onOpenUnlock={() => setActiveTab('pro')}
          />
        )}

        {activeTab === 'vault' && (
          <CloudVaultTab
            isPro={effectiveIsPro}
            setups={vaultSetups}
            loading={loadingVault}
            onDeleteSetup={handleDeleteVaultSetup}
            onLoadSetup={handleLoadVaultSetup}
            onOpenUnlock={() => setActiveTab('pro')}
          />
        )}

        {activeTab === 'pro' && (
          <ProUnlockTab
            userProfile={{ ...currentProfileForUnlock, isPro: effectiveIsPro }}
            publicConfig={publicConfig}
            myRequests={myRequests}
            onSubmitPayment={handleSubmitPayment}
            onRedeemCode={handleRedeemCode}
          />
        )}

        {activeTab === 'admin' && isOwnerAdmin && (
          <AdminPanelTab
            paymentRequests={allPayments}
            usersList={allUsers}
            redeemCodes={allCodes}
            publicConfig={publicConfig}
            presets={presets}
            onApprovePayment={handleApprovePayment}
            onRejectPayment={handleRejectPayment}
            onToggleUserPro={handleToggleUserPro}
            onCreateRedeemCode={handleCreateRedeemCode}
            onToggleRedeemCode={handleToggleRedeemCode}
            onDeleteRedeemCode={handleDeleteRedeemCode}
            onSavePublicConfig={handleSavePublicConfig}
            onSavePresets={handleSavePresets}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black border-t border-[#222222] pb-safe">
        <div
          className="grid items-center h-16"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#C40C14]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
