import type {
  ClawStyleId,
  GeneratedSensiProfile,
  IPhoneModel,
  PlaystyleId,
} from '../types/app';

export const IPHONE_MODELS: IPhoneModel[] = [
  // 60Hz Lineup
  { id: 'iphone_xr', name: 'iPhone XR', shortName: 'XR', refreshRate: 60, screenInches: 6.1, chipset: 'A12 Bionic', panelType: 'LCD' },
  { id: 'iphone_11', name: 'iPhone 11', shortName: '11', refreshRate: 60, screenInches: 6.1, chipset: 'A13 Bionic', panelType: 'LCD' },
  { id: 'iphone_12', name: 'iPhone 12', shortName: '12', refreshRate: 60, screenInches: 6.1, chipset: 'A14 Bionic', panelType: 'OLED' },
  { id: 'iphone_13', name: 'iPhone 13', shortName: '13', refreshRate: 60, screenInches: 6.1, chipset: 'A15 Bionic', panelType: 'OLED' },
  { id: 'iphone_14', name: 'iPhone 14', shortName: '14', refreshRate: 60, screenInches: 6.1, chipset: 'A15 Bionic', panelType: 'OLED' },
  { id: 'iphone_15', name: 'iPhone 15', shortName: '15', refreshRate: 60, screenInches: 6.1, chipset: 'A16 Bionic', panelType: 'OLED' },
  { id: 'iphone_16', name: 'iPhone 16', shortName: '16', refreshRate: 60, screenInches: 6.1, chipset: 'A18', panelType: 'OLED' },
  // 120Hz ProMotion Lineup
  { id: 'iphone_13_pro', name: 'iPhone 13 Pro', shortName: '13 Pro', refreshRate: 120, screenInches: 6.1, chipset: 'A15 Bionic', panelType: 'OLED' },
  { id: 'iphone_13_pro_max', name: 'iPhone 13 Pro Max', shortName: '13 PM', refreshRate: 120, screenInches: 6.7, chipset: 'A15 Bionic', panelType: 'OLED' },
  { id: 'iphone_14_pro', name: 'iPhone 14 Pro', shortName: '14 Pro', refreshRate: 120, screenInches: 6.1, chipset: 'A16 Bionic', panelType: 'OLED' },
  { id: 'iphone_14_pro_max', name: 'iPhone 14 Pro Max', shortName: '14 PM', refreshRate: 120, screenInches: 6.7, chipset: 'A16 Bionic', panelType: 'OLED' },
  { id: 'iphone_15_pro', name: 'iPhone 15 Pro', shortName: '15 Pro', refreshRate: 120, screenInches: 6.1, chipset: 'A17 Pro', panelType: 'OLED' },
  { id: 'iphone_15_pro_max', name: 'iPhone 15 Pro Max', shortName: '15 PM', refreshRate: 120, screenInches: 6.7, chipset: 'A17 Pro', panelType: 'OLED' },
  { id: 'iphone_16_pro', name: 'iPhone 16 Pro', shortName: '16 Pro', refreshRate: 120, screenInches: 6.3, chipset: 'A18 Pro', panelType: 'OLED' },
  { id: 'iphone_16_pro_max', name: 'iPhone 16 Pro Max', shortName: '16 PM', refreshRate: 120, screenInches: 6.9, chipset: 'A18 Pro', panelType: 'OLED' },
];

export const PLAYSTYLES: { id: PlaystyleId; label: string; summary: string }[] = [
  { id: 'one_tap', label: 'One-Tap Headshot', summary: 'Desert Eagle · M1887 · Woodpecker' },
  { id: 'aggressive_rush', label: 'Aggressive Rush', summary: 'MP40 · UMP · Fast Gloo Switch' },
  { id: 'mid_range', label: 'Mid-Range AR Drag', summary: 'SCAR · AK47 · Groza Spray' },
  { id: 'sniper_support', label: 'Sniper / AWM', summary: 'AWM · M82B · Quick Scope' },
  { id: 'all_rounder', label: 'All-Rounder BR/CS', summary: 'Balanced Ranked Consistency' },
];

export const CLAW_STYLES: { id: ClawStyleId; label: string; short: string }[] = [
  { id: '2_finger', label: '2-Finger Thumb', short: '2-Finger' },
  { id: '3_finger', label: '3-Finger Claw', short: '3-Finger' },
  { id: '4_finger', label: '4-Finger Full Claw', short: '4-Finger' },
];

const clamp = (val: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, val)));

export function generateSensiProfile(
  deviceId: string,
  playstyle: PlaystyleId,
  clawStyle: ClawStyleId
): GeneratedSensiProfile {
  const device = IPHONE_MODELS.find((m) => m.id === deviceId) ?? IPHONE_MODELS[11];
  const is120 = device.refreshRate === 120;
  const isLarge = device.screenInches >= 6.7;
  const isMidLarge = device.screenInches >= 6.3;

  // Base multipliers tuned for iOS touch sampling & screen DPI
  let baseGeneral = is120 ? 186 : 194;
  let baseRedDot = is120 ? 178 : 186;
  let base2x = is120 ? 166 : 174;
  let base4x = is120 ? 154 : 162;
  let baseSniper = is120 ? 112 : 120;
  let baseFreeLook = is120 ? 158 : 166;
  let baseFire = isLarge ? 45 : isMidLarge ? 46 : 48;

  // Screen size adjustment (larger screen = slightly higher drag travel, smaller button)
  if (isLarge) {
    baseGeneral += 4;
    baseRedDot += 3;
    base2x += 2;
  }

  // Legacy LCD touch-latency compensation for XR/11
  if (device.panelType === 'LCD') {
    baseGeneral += 3;
    baseRedDot += 4;
    baseFire += 2;
  }

  // Playstyle tuning
  switch (playstyle) {
    case 'one_tap':
      baseGeneral += 8;
      baseRedDot += 10;
      base2x -= 4;
      base4x -= 6;
      baseFire -= 5;
      break;
    case 'aggressive_rush':
      baseGeneral += 10;
      baseRedDot += 6;
      base2x += 5;
      baseFreeLook += 14;
      baseFire -= 3;
      break;
    case 'mid_range':
      baseGeneral -= 4;
      baseRedDot += 2;
      base2x += 8;
      base4x += 10;
      baseFire += 2;
      break;
    case 'sniper_support':
      baseGeneral -= 6;
      baseRedDot -= 4;
      base2x += 2;
      base4x += 4;
      baseSniper += 26;
      baseFire += 4;
      break;
    case 'all_rounder':
      break;
  }

  // Claw style tuning
  if (clawStyle === '3_finger') {
    baseGeneral += 3;
    baseFreeLook += 6;
    baseFire -= 2;
  } else if (clawStyle === '4_finger') {
    baseGeneral += 6;
    baseRedDot += 4;
    baseFreeLook += 12;
    baseFire -= 4;
  }

  const sensitivity = {
    general: clamp(baseGeneral, 150, 200),
    redDot: clamp(baseRedDot, 140, 200),
    scope2x: clamp(base2x, 130, 196),
    scope4x: clamp(base4x, 120, 190),
    sniperScope: clamp(baseSniper, 85, 175),
    freeLook: clamp(baseFreeLook, 120, 198),
  };

  const fireButtonPct = clamp(baseFire, 38, 58);

  const fireButtonPlacement =
    clawStyle === '4_finger'
      ? `Lower-right thumb pocket · ${isLarge ? '18mm' : '15mm'} above bottom bezel to leave maximum upward drag runway.`
      : clawStyle === '3_finger'
      ? `Mid-low right zone · ${isLarge ? '22mm' : '18mm'} from bottom edge for clean J-curve flicks.`
      : `Natural thumb arc · ${isLarge ? '24mm' : '20mm'} from bottom edge; avoid crowding Gloo Wall button.`;

  // iOS Accessibility Calibration
  const glidingCursorSpeed = is120
    ? playstyle === 'one_tap' || playstyle === 'aggressive_rush'
      ? 116
      : 108
    : playstyle === 'one_tap' || playstyle === 'aggressive_rush'
    ? 120
    : 112;

  const glidingCursorMode =
    playstyle === 'mid_range' || playstyle === 'sniper_support' ? 'Refined' : 'Single';

  const trackingSensitivity = clamp(
    (is120 ? 82 : 90) + (playstyle === 'aggressive_rush' ? 8 : playstyle === 'sniper_support' ? -10 : 4),
    55,
    100
  );

  const assistiveTouchMode =
    is120
      ? 'Pointer Control: Max Speed · Idle Opacity 15%'
      : 'Pointer Control: 90% Speed · Idle Opacity 15%';

  const hapticTouch =
    clawStyle === '4_finger' || playstyle === 'aggressive_rush' ? 'Fast' : 'Default';

  const touchAccommodations =
    device.panelType === 'LCD'
      ? 'Hold Duration: Off · Ignore Repeat: 0.10s'
      : 'Hold Duration: Off · Tap Assistance: Off';

  return {
    device,
    playstyle,
    clawStyle,
    sensitivity,
    fireButtonPct,
    fireButtonPlacement,
    iosSettings: {
      glidingCursor: `${glidingCursorMode} · ${glidingCursorSpeed}`,
      glidingCursorSpeed,
      trackingSensitivity,
      assistiveTouch: assistiveTouchMode,
      assistiveTouchOpacity: '15%',
      hapticTouch,
      touchAccommodations,
    },
    aimFixer: {
      overDragFix:
        is120
          ? `If shots fly above the head on ${device.shortName}, drop Red Dot by 4 points (${sensitivity.redDot - 4}) and shorten upward swipe to 40% screen height.`
          : `On 60Hz ${device.shortName}, prevent sky-drag by starting the thumb at the bottom 30% of the fire button rather than dead center.`,
      chestLockFix:
        `If crosshair sticks to chest armor, raise General by +3 (${clamp(sensitivity.general + 3, 150, 200)}) and use a 15-degree J-curve flick before releasing fire.`,
      recoilControl:
        `Keep 2x (${sensitivity.scope2x}) and 4x (${sensitivity.scope4x}) lower than General so burst sprays stay tight after bullet #4.`,
    },
    gunDragGuide: [
      {
        gunClass: 'SMG',
        weapons: 'MP40 · UMP · MAC10',
        dragType: 'Fast Straight Upward Drag',
        tip: `Swipe straight up smoothly from the bottom edge of the ${fireButtonPct}% fire button as soon as the crosshair turns red.`,
      },
      {
        gunClass: 'Shotgun & One-Tap',
        weapons: 'M1887 · Desert Eagle · Woodpecker',
        dragType: 'Quick J-Curve Flick',
        tip: 'Dip slightly down-right then whip straight up in one crisp motion; release fire immediately at head height.',
      },
      {
        gunClass: 'Assault Rifle',
        weapons: 'SCAR · AK47 · M4A1 · Groza',
        dragType: 'Controlled 2-Phase Drag',
        tip: 'Fire 3–4 bullets while dragging steadily upward, pause 0.2s to reset bloom, then re-lock at neck level.',
      },
      {
        gunClass: 'Marksman / Sniper',
        weapons: 'AWM · M82B · AC80',
        dragType: 'Micro-Snap + Quick Switch',
        tip: `Use Sniper Scope ${sensitivity.sniperScope} with ${clawStyle === '2_finger' ? 'Hold Fire to Scope' : 'Claw Quick-Weapon Switch'}.`,
      },
    ],
    graphicsBlueprint: {
      graphics: device.screenInches >= 6.1 && device.chipset >= 'A15' ? 'Standard (Competitive)' : 'Smooth (Zero Drop)',
      highFps: is120 ? 'High (Locked 60+ Frame Pacing)' : 'High',
      shadow: 'Off',
      autoScale: 'Off',
      iosThermalTips: [
        is120
          ? 'Keep Limit Frame Rate OFF in iOS Accessibility -> Motion so ProMotion stays responsive.'
          : 'Enable Reduce Motion in iOS Accessibility to reduce UI transition overhead.',
        'Turn OFF Background App Refresh & Low Power Mode before ranked sessions.',
        device.panelType === 'OLED'
          ? 'Keep screen brightness around 65–75% to prevent thermal dimming mid-match.'
          : 'Avoid playing while charging on 20W+ fast adapters to stop LCD touch jitter.',
      ],
    },
  };
}
