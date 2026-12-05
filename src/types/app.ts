import type { Timestamp } from 'firebase/firestore';

export const OWNER_EMAILS = ['vivexhere@gmail.com', 'vivexlabs@gmail.com'] as const;

export const VALIDATION_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  CODE_REGEX: /^[A-Z0-9_-]+$/,
  UTR_REGEX: /^[a-zA-Z0-9_-]+$/,
  MAX_LABEL: 80,
  MAX_SENDER_NAME: 100,
  MIN_SENDER_NAME: 2,
  MIN_UTR: 6,
  MAX_UTR: 40,
  MIN_CODE: 4,
  MAX_CODE: 32,
  MAX_NOTE: 200,
  MAX_CODE_NOTE: 100,
  MAX_UPI_ID: 100,
  MAX_PAYEE_NAME: 80,
  MAX_APK_URL: 500,
  MAX_PRESET_TITLE: 60,
  MAX_PRESET_SUBTITLE: 120,
  MAX_HUD_CODE: 120,
  MAX_PRESET_NOTES: 300,
} as const;

export type PlaystyleId =
  | 'one_tap'
  | 'aggressive_rush'
  | 'mid_range'
  | 'sniper_support'
  | 'all_rounder';

export type ClawStyleId = '2_finger' | '3_finger' | '4_finger';

export type PaymentAppId = 'gpay' | 'phonepe' | 'paytm' | 'bhim' | 'fampay' | 'qr';

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export type ProSource = 'none' | 'upi_approved' | 'redeem_code' | 'admin_grant';

export interface IPhoneModel {
  id: string;
  name: string;
  shortName: string;
  refreshRate: 60 | 120;
  screenInches: number;
  chipset: string;
  panelType: 'LCD' | 'OLED';
}

export interface GeneratedSensiProfile {
  device: IPhoneModel;
  playstyle: PlaystyleId;
  clawStyle: ClawStyleId;
  sensitivity: {
    general: number;
    redDot: number;
    scope2x: number;
    scope4x: number;
    sniperScope: number;
    freeLook: number;
  };
  fireButtonPct: number;
  fireButtonPlacement: string;
  iosSettings: {
    glidingCursor: string;
    glidingCursorSpeed: number;
    trackingSensitivity: number;
    assistiveTouch: string;
    assistiveTouchOpacity: string;
    hapticTouch: string;
    touchAccommodations: string;
  };
  aimFixer: {
    overDragFix: string;
    chestLockFix: string;
    recoilControl: string;
  };
  gunDragGuide: {
    gunClass: string;
    weapons: string;
    dragType: string;
    tip: string;
  }[];
  graphicsBlueprint: {
    graphics: string;
    highFps: string;
    shadow: string;
    autoScale: string;
    iosThermalTips: string[];
  };
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  isPro: boolean;
  proSource: ProSource;
  proCode?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface VaultSetup {
  id: string;
  ownerId: string;
  label: string;
  deviceId: string;
  deviceName: string;
  refreshRate: 60 | 120;
  playstyle: PlaystyleId;
  clawStyle: ClawStyleId;
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniperScope: number;
  freeLook: number;
  fireButtonPct: number;
  glidingCursor: string;
  glidingCursorSpeed: number;
  trackingSensitivity: number;
  assistiveTouch: string;
  hapticTouch: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentRequest {
  id: string;
  uid: string;
  userEmail: string;
  userName: string;
  senderName: string;
  utrId: string;
  paymentApp: PaymentAppId;
  amountInr: number;
  upiIdUsed: string;
  status: PaymentStatus;
  adminNote?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RedeemCodeDoc {
  code: string;
  active: boolean;
  maxUses: number;
  usedCount: number;
  note?: string;
  createdBy: string;
  createdAt?: Timestamp;
}

export interface PublicAppConfig {
  upiId: string;
  payeeName: string;
  proPriceInr: number;
  originalPriceInr: number;
  apkDownloadUrl: string;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface ViveXPresetItem {
  title: string;
  subtitle: string;
  hudCode: string;
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniperScope: number;
  freeLook: number;
  fireButtonPct: number;
  glidingCursor: string;
  trackingSensitivity: number;
  notes: string;
}

export interface PresetConfig {
  freestyle: ViveXPresetItem;
  defaultPreset: ViveXPresetItem;
  updatedAt?: Timestamp;
  updatedBy?: string;
}
