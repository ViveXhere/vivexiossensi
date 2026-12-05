import type { PresetConfig, PublicAppConfig } from '../types/app';

export const DEFAULT_PUBLIC_CONFIG: PublicAppConfig = {
  upiId: 'vivexhere@okaxis',
  payeeName: 'ViveX SENSI iOS',
  proPriceInr: 149,
  originalPriceInr: 299,
  apkDownloadUrl: '',
};

export const DEFAULT_PRESET_CONFIG: PresetConfig = {
  freestyle: {
    title: 'ViveX Freestyle Claw',
    subtitle: '4-Finger Aggressive Movement · One-Tap & SMG Switch',
    hudCode: '#FFHUD-VIVEX-FREE-4F-9842',
    general: 196,
    redDot: 188,
    scope2x: 174,
    scope4x: 162,
    sniperScope: 118,
    freeLook: 168,
    fireButtonPct: 44,
    glidingCursor: 'Single · 116',
    trackingSensitivity: 88,
    notes: 'Left index on Jump + Gloo Wall crouch, right thumb fast J-curve drag. Best on 120Hz ProMotion.',
  },
  defaultPreset: {
    title: 'ViveX Default Precision',
    subtitle: '2/3-Finger Stable Ranked · Zero Over-Drag Control',
    hudCode: '#FFHUD-VIVEX-DEF-2F-4109',
    general: 184,
    redDot: 176,
    scope2x: 164,
    scope4x: 152,
    sniperScope: 108,
    freeLook: 150,
    fireButtonPct: 49,
    glidingCursor: 'Refined · 104',
    trackingSensitivity: 76,
    notes: 'Balanced head-level lock for Clash Squad and Ranked BR. Works cleanly on both 60Hz and 120Hz iPhones.',
  },
};
