import { GEAR_MAP, HERO_CLASS_META } from './items';
import type { GearItem, GearSlot, HeroClass, MonsterDef } from '../types/game';

const OUTLINE = '#100d1a';

function makePainter(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  s: number,
  silhouetteColor?: string
) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = silhouetteColor ?? color;
    ctx.fillRect(
      Math.round(ox + x * s),
      Math.round(oy + y * s),
      Math.max(1, Math.round(w * s)),
      Math.max(1, Math.round(h * s))
    );
  };
}

// ============================================================================
// 1. GEAR SHAPE PAINTERS (used BOTH on Hero Paper-Doll AND in Item Icon Canvas)
// ============================================================================

function paintWings(
  px: ReturnType<typeof makePainter>,
  shape: string,
  pal: GearItem['palette'],
  flapY: number
) {
  const { primary: P, secondary: S, accent: A, glow: G } = pal;

  if (shape === 'cape') {
    px(4, 10, 4, 10, OUTLINE);
    px(3, 12, 5, 9, OUTLINE);
    px(5, 11, 3, 8, P);
    px(4, 13, 4, 7, S);
    px(4, 18, 4, 1, A);
  } else if (shape === 'scarf') {
    px(3, 10, 6, 3, OUTLINE);
    px(1, 12 + flapY, 5, 3, OUTLINE);
    px(4, 11, 4, 2, P);
    px(2, 13 + flapY, 4, 2, S);
    px(2, 13 + flapY, 1, 2, A);
  } else if (shape === 'demon_wings') {
    // Left bat wing
    px(0, 6 + flapY, 7, 7, OUTLINE);
    px(1, 7 + flapY, 6, 5, P);
    px(2, 9 + flapY, 4, 3, S);
    px(1, 7 + flapY, 2, 1, A);
    // Right bat wing tip peeking out
    px(16, 7 + flapY, 6, 6, OUTLINE);
    px(16, 8 + flapY, 5, 4, P);
    px(17, 10 + flapY, 3, 2, S);
  } else if (shape === 'cyber_wings') {
    px(0, 8, 7, 6, OUTLINE);
    px(1, 9, 5, 4, P);
    px(2, 10, 4, 2, S);
    px(0, 10 + flapY, 2, 3, A);
    px(16, 8, 6, 5, OUTLINE);
    px(17, 9, 4, 3, P);
    px(20, 10 + flapY, 2, 2, A);
    if (G) px(0, 13 + flapY, 2, 2, G);
  } else if (shape === 'dragon_wings') {
    // Sweeping dramatic dragon wings
    if (G) {
      px(-1, 4 + flapY, 9, 10, G);
      px(16, 5 + flapY, 8, 9, G);
    }
    px(0, 5 + flapY, 8, 9, OUTLINE);
    px(1, 6 + flapY, 6, 7, P);
    px(2, 8 + flapY, 5, 5, S);
    px(1, 6 + flapY, 3, 1, A);
    px(0, 5 + flapY, 2, 2, A);
    // Right wing
    px(16, 6 + flapY, 7, 8, OUTLINE);
    px(17, 7 + flapY, 5, 6, P);
    px(17, 9 + flapY, 4, 4, S);
    px(20, 6 + flapY, 2, 2, A);
  } else {
    // angel_wings / phoenix_wings (layered majestic feathers)
    if (G) {
      px(-1, 5 + flapY, 9, 11, G);
      px(16, 5 + flapY, 8, 10, G);
    }
    px(0, 6 + flapY, 8, 9, OUTLINE);
    px(1, 7 + flapY, 6, 7, P);
    px(2, 10 + flapY, 5, 4, S);
    px(1, 7 + flapY, 2, 5, A);
    px(1, 13 + flapY, 4, 3, P);
    // Right wing
    px(16, 6 + flapY, 7, 9, OUTLINE);
    px(17, 7 + flapY, 5, 7, P);
    px(17, 10 + flapY, 4, 4, S);
    px(20, 7 + flapY, 2, 4, A);
  }
}

function paintArmor(
  px: ReturnType<typeof makePainter>,
  shape: string,
  pal: GearItem['palette']
) {
  const { primary: P, secondary: S, accent: A, glow: G } = pal;

  // Shoulders & torso (rows 11..18, cols 7..16)
  px(6, 11, 12, 8, OUTLINE);
  px(7, 12, 10, 6, P);
  px(8, 15, 8, 3, S);

  if (shape === 'plate' || shape === 'dragon_plate') {
    // Armored shoulder pauldrons
    px(5, 11, 3, 4, OUTLINE);
    px(16, 11, 3, 4, OUTLINE);
    px(6, 12, 2, 2, A);
    px(16, 12, 2, 2, A);
    // Chest core / emblem
    px(11, 13, 2, 2, G ?? A);
    // Belt
    px(7, 16, 10, 1, A);
    if (shape === 'dragon_plate') {
      px(10, 12, 4, 3, S);
      px(11, 13, 2, 2, A);
    }
  } else if (shape === 'robe') {
    // Flowing lower mage robe
    px(7, 17, 10, 4, OUTLINE);
    px(8, 17, 8, 3, P);
    px(11, 12, 2, 8, A);
    px(8, 18, 2, 2, S);
    px(14, 18, 2, 2, S);
  } else {
    // coat / shadow_garb
    px(7, 17, 10, 3, OUTLINE);
    px(8, 17, 3, 2, S);
    px(13, 17, 3, 2, S);
    px(11, 12, 2, 5, A);
  }
}

function paintHat(
  px: ReturnType<typeof makePainter>,
  shape: string,
  pal: GearItem['palette']
) {
  const { primary: P, secondary: S, accent: A, glow: G } = pal;

  if (shape === 'iron_helm') {
    px(7, 2, 10, 5, OUTLINE);
    px(8, 3, 8, 3, P);
    px(8, 5, 8, 1, S);
    // Red knight plume
    px(10, 0, 4, 3, OUTLINE);
    px(11, 1, 2, 2, A);
  } else if (shape === 'hood') {
    px(6, 2, 12, 7, OUTLINE);
    px(7, 3, 10, 3, P);
    px(7, 5, 2, 4, S);
    px(15, 5, 2, 4, S);
    px(10, 3, 4, 1, A);
  } else if (shape === 'tiara') {
    px(7, 3, 10, 3, OUTLINE);
    px(8, 4, 8, 1, P);
    px(11, 2, 2, 3, A);
    if (G) px(11, 3, 2, 1, G);
  } else if (shape === 'wizard') {
    px(10, 0, 4, 2, OUTLINE);
    px(8, 2, 8, 3, OUTLINE);
    px(5, 4, 14, 2, OUTLINE);
    px(11, 1, 2, 1, P);
    px(9, 2, 6, 3, P);
    px(6, 4, 12, 1, S);
    px(9, 4, 6, 1, A);
  } else if (shape === 'valkyrie') {
    px(7, 2, 10, 5, OUTLINE);
    px(8, 3, 8, 3, P);
    // Side mini wings on helm
    px(4, 1, 3, 4, OUTLINE);
    px(17, 1, 3, 4, OUTLINE);
    px(5, 2, 2, 2, A);
    px(17, 2, 2, 2, A);
  } else if (shape === 'horned') {
    px(7, 2, 10, 5, OUTLINE);
    px(8, 3, 8, 3, P);
    px(8, 5, 8, 1, S);
    // Golden curved dragon horns
    px(4, 0, 3, 4, OUTLINE);
    px(17, 0, 3, 4, OUTLINE);
    px(5, 1, 2, 3, A);
    px(17, 1, 2, 3, A);
    px(11, 3, 2, 2, G ?? A);
  } else if (shape === 'crown') {
    px(7, 1, 10, 5, OUTLINE);
    px(8, 3, 8, 2, P);
    px(8, 2, 2, 1, P);
    px(11, 1, 2, 2, P);
    px(14, 2, 2, 1, P);
    px(11, 3, 2, 1, A);
    px(8, 4, 8, 1, S);
  } else if (shape === 'demon_horns') {
    // Fierce glowing abyssal horns + dark diadem
    px(4, 0, 4, 5, OUTLINE);
    px(16, 0, 4, 5, OUTLINE);
    px(5, 1, 2, 4, P);
    px(17, 1, 2, 4, P);
    px(5, 0, 1, 2, A);
    px(18, 0, 1, 2, A);
    px(8, 3, 8, 2, S);
    px(11, 2, 2, 2, G ?? A);
  } else {
    // halo (floating radiant ring)
    if (G) px(7, 0, 10, 3, G);
    px(8, 0, 8, 2, P);
    px(9, 1, 6, 1, A);
  }
}

function paintOffhand(
  px: ReturnType<typeof makePainter>,
  shape: string,
  pal: GearItem['palette'],
  bob: number
) {
  const { primary: P, secondary: S, accent: A, glow: G } = pal;

  if (shape === 'round_shield') {
    px(3, 12, 5, 6, OUTLINE);
    px(4, 13, 3, 4, P);
    px(5, 14, 1, 2, A);
  } else if (shape === 'kite_shield' || shape === 'aegis') {
    if (G) px(2, 11, 7, 8, G);
    px(3, 11, 5, 8, OUTLINE);
    px(4, 12, 3, 6, P);
    px(4, 12, 3, 1, S);
    px(5, 13, 1, 4, A);
    if (shape === 'aegis') {
      px(4, 14, 3, 1, A);
    }
  } else if (shape === 'dagger') {
    px(3, 12, 3, 6, OUTLINE);
    px(4, 11, 1, 4, P);
    px(3, 15, 3, 1, A);
    px(4, 16, 1, 2, S);
  } else if (shape === 'tome') {
    if (G) px(1, 10 + bob, 7, 7, G);
    px(2, 11 + bob, 5, 6, OUTLINE);
    px(3, 12 + bob, 3, 4, P);
    px(4, 13 + bob, 1, 2, A);
  } else if (shape === 'lantern') {
    px(2, 11 + bob, 5, 7, OUTLINE);
    px(3, 12 + bob, 3, 1, S);
    px(3, 13 + bob, 3, 3, P);
    px(4, 14 + bob, 1, 1, A);
    px(3, 16 + bob, 3, 1, S);
  } else {
    // orb
    if (G) px(1, 10 + bob, 6, 6, G);
    px(2, 11 + bob, 4, 4, OUTLINE);
    px(3, 12 + bob, 2, 2, P);
    px(3, 12 + bob, 1, 1, A);
  }
}

function paintWeapon(
  px: ReturnType<typeof makePainter>,
  shape: string,
  pal: GearItem['palette'],
  attacking: boolean
) {
  const { primary: P, secondary: S, accent: A, glow: G } = pal;
  const ax = attacking ? 2 : 0;

  if (shape === 'sword') {
    px(17 + ax, 6, 3, 11, OUTLINE);
    px(18 + ax, 7, 1, 7, P);
    px(16 + ax, 14, 5, 2, A);
    px(18 + ax, 16, 1, 2, S);
  } else if (shape === 'katana') {
    if (G) px(17 + ax, 3, 4, 12, G);
    px(18 + ax, 4, 3, 12, OUTLINE);
    px(19 + ax, 5, 1, 9, P);
    px(18 + ax, 8, 1, 5, S);
    px(17 + ax, 14, 4, 1, A);
    px(18 + ax, 15, 1, 3, S);
  } else if (shape === 'greatsword' || shape === 'dragonblade') {
    if (G) px(16 + ax, 2, 6, 14, G);
    px(17 + ax, 3, 4, 13, OUTLINE);
    px(18 + ax, 4, 2, 10, P);
    px(19 + ax, 4, 1, 9, A);
    px(16 + ax, 14, 6, 2, S);
    px(18 + ax, 16, 2, 3, A);
  } else if (shape === 'scythe') {
    if (G) px(12 + ax, 2, 10, 6, G);
    // Tall dark shaft
    px(18 + ax, 4, 2, 16, OUTLINE);
    px(18 + ax, 5, 1, 14, S);
    // Sweeping crescent crimson blade
    px(12 + ax, 3, 8, 3, OUTLINE);
    px(11 + ax, 5, 4, 3, OUTLINE);
    px(13 + ax, 4, 6, 2, P);
    px(12 + ax, 5, 3, 2, A);
  } else if (shape === 'spear') {
    if (G) px(17 + ax, 1, 4, 6, G);
    px(18 + ax, 2, 2, 18, OUTLINE);
    px(18 + ax, 7, 1, 12, S);
    px(17 + ax, 2, 4, 5, OUTLINE);
    px(18 + ax, 3, 2, 4, P);
    px(18 + ax, 2, 1, 2, A);
  } else if (shape === 'axe') {
    px(18 + ax, 5, 2, 13, OUTLINE);
    px(18 + ax, 6, 1, 11, A);
    px(16 + ax, 5, 6, 6, OUTLINE);
    px(17 + ax, 6, 4, 4, P);
    px(20 + ax, 6, 1, 4, S);
  } else if (shape === 'bow') {
    px(18 + ax, 5, 3, 12, OUTLINE);
    px(19 + ax, 6, 2, 2, P);
    px(20 + ax, 8, 1, 6, P);
    px(19 + ax, 14, 2, 2, P);
    px(18 + ax, 7, 1, 8, A); // bowstring
    px(17 + ax, 11, 5, 1, A); // glowing arrow
  } else {
    // wand / star_staff
    if (G) px(16 + ax, 3, 6, 6, G);
    px(18 + ax, 7, 2, 12, OUTLINE);
    px(18 + ax, 8, 1, 10, S);
    px(17 + ax, 4, 4, 4, OUTLINE);
    px(18 + ax, 5, 2, 2, A);
    px(18 + ax, 4, 2, 1, P);
  }
}

function paintPet(
  px: ReturnType<typeof makePainter>,
  shape: string,
  pal: GearItem['palette'],
  ox: number,
  oy: number
) {
  const { primary: P, secondary: S, accent: A, glow: G } = pal;

  if (G) px(ox - 1, oy - 1, 9, 8, G);

  if (shape === 'pet_slime') {
    px(ox, oy + 1, 7, 5, OUTLINE);
    px(ox + 1, oy + 2, 5, 3, P);
    px(ox + 1, oy + 4, 5, 1, S);
    px(ox + 2, oy + 3, 1, 1, OUTLINE);
    px(ox + 4, oy + 3, 1, 1, OUTLINE);
    px(ox + 1, oy, 5, 2, A); // tiny helmet
  } else if (shape === 'pet_fox') {
    px(ox, oy, 2, 2, P);
    px(ox + 5, oy, 2, 2, P);
    px(ox, oy + 1, 7, 5, OUTLINE);
    px(ox + 1, oy + 2, 5, 3, P);
    px(ox + 2, oy + 3, 1, 1, A);
    px(ox + 4, oy + 3, 1, 1, A);
    px(ox - 1, oy + 3, 2, 3, S); // fluffy tail
  } else if (shape === 'pet_owl') {
    px(ox, oy, 7, 6, OUTLINE);
    px(ox + 1, oy + 1, 5, 4, P);
    px(ox + 2, oy + 2, 1, 1, A);
    px(ox + 4, oy + 2, 1, 1, A);
    px(ox + 3, oy + 3, 1, 1, S);
  } else if (shape === 'pet_sword') {
    px(ox + 2, oy - 1, 3, 8, OUTLINE);
    px(ox + 3, oy, 1, 5, P);
    px(ox + 1, oy + 4, 5, 1, A);
    px(ox + 3, oy + 5, 1, 2, S);
  } else if (shape === 'pet_dragon' || shape === 'pet_phoenix') {
    px(ox - 1, oy + 1, 9, 4, OUTLINE);
    px(ox, oy + 2, 2, 2, S);
    px(ox + 6, oy + 2, 2, 2, S);
    px(ox + 1, oy, 5, 6, OUTLINE);
    px(ox + 2, oy + 1, 3, 4, P);
    px(ox + 2, oy + 2, 1, 1, A);
    px(ox + 4, oy + 2, 1, 1, A);
  } else if (shape === 'pet_eye') {
    px(ox, oy, 7, 6, OUTLINE);
    px(ox + 1, oy + 1, 5, 4, S);
    px(ox + 2, oy + 2, 3, 2, A);
    px(ox + 3, oy + 2, 1, 2, P);
  } else {
    // pet_orb
    px(ox + 1, oy + 1, 5, 5, OUTLINE);
    px(ox + 2, oy + 2, 3, 3, P);
    px(ox + 2, oy + 2, 1, 1, A);
  }
}

// ============================================================================
// 2. HERO PAPER-DOLL RENDERER (24x24 High-Detail RPG Hero + 6 Live Gear Slots)
// ============================================================================
export function drawHeroPaperDoll(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  equipped: Record<GearSlot, string | null>,
  x: number,
  y: number,
  scale: number,
  pose: 'idle0' | 'idle1' | 'attack',
  timeSec: number
): void {
  const classInfo = HERO_CLASS_META[heroClass];
  const bob = pose === 'idle1' ? 1 : 0;
  const flapY = Math.round(Math.sin(timeSec * 4.2));
  const petBob = Math.round(Math.sin(timeSec * 4.8) * 1.5);
  const px = makePainter(ctx, x, y + bob * scale, scale);

  const wingsItem = equipped.wings ? GEAR_MAP[equipped.wings] : null;
  const armorItem = equipped.armor ? GEAR_MAP[equipped.armor] : null;
  const hatItem = equipped.hat ? GEAR_MAP[equipped.hat] : null;
  const offhandItem = equipped.offhand ? GEAR_MAP[equipped.offhand] : null;
  const weaponItem = equipped.weapon ? GEAR_MAP[equipped.weapon] : null;
  const petItem = equipped.pet ? GEAR_MAP[equipped.pet] : null;

  // 1. Floating Pet behind hero
  if (petItem) {
    paintPet(px, petItem.shape, petItem.palette, -8, 2 + petBob);
  }

  // 2. Wings / Cloak behind hero
  if (wingsItem) {
    paintWings(px, wingsItem.shape, wingsItem.palette, flapY);
  }

  // 3. Hero Legs & Boots (rows 18..22)
  px(8, 18, 3, 5, OUTLINE);
  px(13, 18, 3, 5, OUTLINE);
  px(9, 19, 2, 2, '#302a45');
  px(13, 19, 2, 2, '#302a45');
  px(8, 21, 3, 1, '#59483b');
  px(13, 21, 3, 1, '#59483b');

  // 4. Hero Torso / Default Tunic or Equipped Armor
  if (armorItem) {
    paintArmor(px, armorItem.shape, armorItem.palette);
  } else {
    px(7, 11, 10, 8, OUTLINE);
    px(8, 12, 8, 6, '#2b2645');
    px(8, 12, 8, 2, classInfo.trim);
    px(8, 16, 8, 1, '#ffd166');
  }

  // Arms
  px(6, 12, 2, 5, OUTLINE);
  px(16, 12, 2, 5, OUTLINE);
  px(6, 15, 2, 2, '#ffe0bd');
  px(16, 15, 2, 2, '#ffe0bd');

  // 5. Hero Head & Stylish RPG Hair (rows 3..11)
  px(7, 3, 10, 9, OUTLINE);
  // Face
  px(8, 6, 8, 5, '#ffe0bd');
  // Hair bangs & spikes
  px(7, 3, 10, 4, classInfo.hair);
  px(8, 3, 6, 1, classInfo.hairLight);
  px(7, 6, 2, 2, classInfo.hair);
  px(15, 6, 2, 2, classInfo.hair);
  // Fierce expressive RPG eyes
  px(9, 7, 2, 2, OUTLINE);
  px(13, 7, 2, 2, OUTLINE);
  px(10, 7, 1, 1, classInfo.eye);
  px(14, 7, 1, 1, classInfo.eye);

  // 6. Equipped Hat / Helm
  if (hatItem) {
    paintHat(px, hatItem.shape, hatItem.palette);
  }

  // 7. Equipped Offhand / Shield / Tome / Orb
  if (offhandItem) {
    paintOffhand(px, offhandItem.shape, offhandItem.palette, flapY);
  }

  // 8. Equipped Weapon (or cool starter wooden blade)
  if (weaponItem) {
    paintWeapon(px, weaponItem.shape, weaponItem.palette, pose === 'attack');
  } else {
    paintWeapon(
      px,
      'sword',
      { primary: '#a89f91', secondary: '#5c5346', accent: classInfo.trim },
      pose === 'attack'
    );
  }
}

// ============================================================================
// 3. STANDALONE GEAR ICON RENDERER (for Inventory, Gacha Cards & Codex!)
// ============================================================================
export function drawGearPreview(
  ctx: CanvasRenderingContext2D,
  item: GearItem,
  canvasSize: number,
  silhouette = false
): void {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
  ctx.imageSmoothingEnabled = false;

  const s = canvasSize / 24;
  const sil = silhouette ? '#120f21' : undefined;

  // Subtle rarity glow backdrop for Epic+ when discovered
  if (!silhouette && item.palette.glow) {
    ctx.fillStyle = item.palette.glow;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(3, 3, canvasSize - 6, canvasSize - 6);
    ctx.globalAlpha = 1;
  }

  if (item.slot === 'weapon') {
    const wPx = makePainter(ctx, -6 * s, 2 * s, s * 1.05, sil);
    paintWeapon(wPx, item.shape, item.palette, false);
  } else if (item.slot === 'offhand') {
    const oPx = makePainter(ctx, 7 * s, -4 * s, s * 1.35, sil);
    paintOffhand(oPx, item.shape, item.palette, 0);
  } else if (item.slot === 'hat') {
    const hPx = makePainter(ctx, -1 * s, 6 * s, s * 1.1, sil);
    paintHat(hPx, item.shape, item.palette);
  } else if (item.slot === 'armor') {
    const aPx = makePainter(ctx, -1 * s, -6 * s, s * 1.15, sil);
    paintArmor(aPx, item.shape, item.palette);
  } else if (item.slot === 'wings') {
    const cPx = makePainter(ctx, 0, 1 * s, s, sil);
    paintWings(cPx, item.shape, item.palette, 0);
  } else {
    const pPx = makePainter(ctx, 3 * s, 5 * s, s * 2.1, sil);
    paintPet(pPx, item.shape, item.palette, 1, 1);
  }
}

// ============================================================================
// 4. HIGH-DETAIL BADASS MONSTER & BOSS RENDERER (28x28 Grid)
// ============================================================================
export function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  monster: MonsterDef,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  hitFlash: boolean
): void {
  const bob = Math.round(Math.sin(timeSec * 3.4));
  const wingFlap = Math.round(Math.sin(timeSec * 6.5) * 1.5);
  const pal = hitFlash
    ? { main: '#ffffff', light: '#ffffff', dark: '#ffd166', accent: '#ff4d6d', eye: '#ff2e63' }
    : monster.palette;

  const px = makePainter(ctx, x, y + bob * scale, scale);
  const { main: M, light: L, dark: D, accent: A, eye: E } = pal;

  switch (monster.archetype) {
    case 'goblin': {
      // Pointed goblin ears + mohawk + jagged axe
      px(5, 8, 4, 3, OUTLINE);
      px(19, 8, 4, 3, OUTLINE);
      px(6, 9, 3, 2, M);
      px(19, 9, 3, 2, M);
      px(8, 6, 12, 9, OUTLINE);
      px(9, 7, 10, 7, M);
      px(11, 4, 6, 3, A); // Mohawk
      px(10, 9, 3, 2, OUTLINE);
      px(15, 9, 3, 2, OUTLINE);
      px(11, 9, 1, 2, E);
      px(16, 9, 1, 2, E);
      px(11, 12, 6, 1, L); // fangs
      // Armored torso + weapon
      px(8, 15, 12, 8, OUTLINE);
      px(9, 16, 10, 6, A);
      px(10, 18, 8, 2, D);
      px(9, 23, 3, 3, D);
      px(16, 23, 3, 3, D);
      px(3, 12, 4, 10, OUTLINE);
      px(4, 13, 2, 5, L);
      break;
    }

    case 'wolf': {
      // Sleek fierce dire wolf
      px(5, 6, 4, 4, OUTLINE);
      px(13, 6, 4, 4, OUTLINE);
      px(6, 7, 2, 3, M);
      px(14, 7, 2, 3, M);
      px(5, 9, 14, 8, OUTLINE);
      px(6, 10, 11, 6, M);
      px(7, 10, 9, 2, L);
      px(7, 12, 3, 2, E); // fierce eyes
      px(12, 12, 3, 2, E);
      px(6, 15, 5, 2, '#ffffff'); // fangs
      // Muscular body + electric tail
      px(11, 14, 13, 8, OUTLINE);
      px(12, 15, 11, 6, D);
      px(13, 15, 8, 3, M);
      px(22, 10 + wingFlap, 4, 6, A); // tail flame
      px(7, 20, 3, 5, OUTLINE);
      px(12, 20, 3, 5, OUTLINE);
      px(19, 20, 3, 5, OUTLINE);
      break;
    }

    case 'skeleton': {
      // Armored skeleton knight with broadsword
      px(9, 4, 10, 9, OUTLINE);
      px(10, 5, 8, 7, M);
      px(11, 7, 2, 2, OUTLINE);
      px(15, 7, 2, 2, OUTLINE);
      px(11, 7, 1, 1, E);
      px(15, 7, 1, 1, E);
      px(11, 10, 6, 1, OUTLINE);
      // Horned helm trim
      px(7, 3, 3, 4, A);
      px(18, 3, 3, 4, A);
      // Ribcage + dark armor
      px(8, 13, 12, 9, OUTLINE);
      px(9, 14, 10, 7, D);
      px(10, 15, 8, 1, M);
      px(10, 17, 8, 1, M);
      px(10, 19, 8, 1, M);
      px(9, 22, 3, 4, M);
      px(16, 22, 3, 4, M);
      // Big sword on left
      px(3, 7, 4, 15, OUTLINE);
      px(4, 8, 2, 10, L);
      px(2, 18, 6, 2, A);
      break;
    }

    case 'lich': {
      // Floating Lich King Boss with crown, cape, and spectral staff
      px(6, 2, 16, 4, A); // Crown glow
      px(9, 4, 10, 8, OUTLINE);
      px(10, 5, 8, 6, L); // Skull face
      px(11, 7, 2, 2, E);
      px(15, 7, 2, 2, E);
      // Royal billowing robe + spiked pauldrons
      px(4, 11, 20, 14, OUTLINE);
      px(5, 12, 18, 12, M);
      px(7, 13, 14, 10, D);
      px(11, 13, 6, 10, A);
      // Floating rune orbs
      px(1, 6 + wingFlap, 3, 3, A);
      px(24, 8 - wingFlap, 3, 3, A);
      // Spectral scythe/staff
      px(2, 10, 3, 15, OUTLINE);
      px(3, 11, 1, 13, L);
      px(0, 9, 6, 3, E);
      break;
    }

    case 'vampire': {
      // Bat-winged Vampire Lord
      px(0, 7 + wingFlap, 9, 9, OUTLINE);
      px(19, 7 + wingFlap, 9, 9, OUTLINE);
      px(1, 8 + wingFlap, 7, 7, M);
      px(20, 8 + wingFlap, 7, 7, M);
      px(8, 5, 12, 9, OUTLINE);
      px(9, 6, 10, 7, L);
      px(9, 6, 10, 2, D); // slicked hair
      px(11, 9, 2, 2, E);
      px(15, 9, 2, 2, E);
      // High collar cape
      px(7, 13, 14, 11, OUTLINE);
      px(8, 14, 12, 9, D);
      px(10, 14, 8, 8, A);
      break;
    }

    case 'golem': {
      // Towering Runic Crystal Titan
      px(2, 6, 24, 16, OUTLINE);
      px(3, 7, 6, 10, M); // huge left arm
      px(19, 7, 6, 10, M); // huge right arm
      px(8, 5, 12, 15, M);
      px(9, 6, 10, 3, L);
      // Glowing face visor & chest rune core
      px(10, 8, 8, 2, OUTLINE);
      px(11, 8, 2, 2, E);
      px(15, 8, 2, 2, E);
      px(11, 13, 6, 5, OUTLINE);
      px(12, 14, 4, 3, A);
      px(13, 15, 2, 1, '#ffffff');
      // Crystal spikes on shoulders
      px(4, 3, 3, 4, A);
      px(21, 3, 3, 4, A);
      px(8, 21, 5, 5, D);
      px(15, 21, 5, 5, D);
      break;
    }

    case 'imp': {
      // Fiery devil imp with horns & trident
      px(8, 4, 3, 4, A);
      px(17, 4, 3, 4, A);
      px(2, 9 + wingFlap, 6, 6, D);
      px(20, 9 + wingFlap, 6, 6, D);
      px(8, 7, 12, 14, OUTLINE);
      px(9, 8, 10, 12, M);
      px(11, 10, 2, 2, E);
      px(15, 10, 2, 2, E);
      px(10, 14, 8, 5, L);
      px(2, 6, 3, 17, A); // flame trident
      px(0, 6, 6, 3, E);
      break;
    }

    case 'wyvern': {
      // Swooping Wyvern
      px(0, 5 + wingFlap, 11, 9, OUTLINE);
      px(17, 5 + wingFlap, 11, 9, OUTLINE);
      px(1, 6 + wingFlap, 9, 7, M);
      px(18, 6 + wingFlap, 9, 7, M);
      px(2, 6 + wingFlap, 7, 2, A);
      px(19, 6 + wingFlap, 7, 2, A);
      px(9, 7, 10, 12, OUTLINE);
      px(10, 8, 8, 10, D);
      px(11, 10, 6, 6, L);
      px(11, 9, 2, 2, E);
      px(15, 9, 2, 2, E);
      px(12, 19, 4, 6, M); // barbed tail
      break;
    }

    case 'dragon': {
      // Massive Horned Obsidian Dragon Boss!
      px(-1, 3 + wingFlap, 11, 13, OUTLINE);
      px(18, 3 + wingFlap, 11, 13, OUTLINE);
      px(0, 4 + wingFlap, 9, 11, M);
      px(19, 4 + wingFlap, 9, 11, M);
      px(1, 7 + wingFlap, 7, 7, L);
      px(20, 7 + wingFlap, 7, 7, L);
      // Horns
      px(7, 1, 3, 5, A);
      px(18, 1, 3, 5, A);
      // Dragon head & blazing chest
      px(7, 5, 14, 10, OUTLINE);
      px(8, 6, 12, 8, M);
      px(10, 8, 3, 2, E);
      px(15, 8, 3, 2, E);
      px(10, 12, 8, 2, L); // fiery jaw
      px(8, 14, 12, 10, OUTLINE);
      px(9, 15, 10, 8, D);
      px(11, 16, 6, 6, A); // molten chest scales
      px(7, 23, 4, 4, L);
      px(17, 23, 4, 4, L);
      break;
    }

    case 'owl': {
      px(3, 8 + wingFlap, 6, 9, M);
      px(19, 8 + wingFlap, 6, 9, M);
      px(7, 5, 14, 16, OUTLINE);
      px(8, 6, 12, 14, M);
      px(10, 12, 8, 7, L);
      px(9, 8, 4, 3, OUTLINE);
      px(15, 8, 4, 3, OUTLINE);
      px(10, 9, 2, 2, E);
      px(16, 9, 2, 2, E);
      px(13, 11, 2, 2, A);
      break;
    }

    case 'phoenix': {
      // Majestic Blazing Solar Phoenix Boss
      px(-2, 2 + wingFlap, 12, 14, M);
      px(18, 2 + wingFlap, 12, 14, M);
      px(0, 4 + wingFlap, 9, 10, L);
      px(19, 4 + wingFlap, 9, 10, L);
      px(1, 2 + wingFlap, 7, 3, A);
      px(20, 2 + wingFlap, 7, 3, A);
      // Crown feathers
      px(10, 0, 8, 4, L);
      px(12, 1, 4, 3, A);
      // Body & flaming tail
      px(8, 5, 12, 14, OUTLINE);
      px(9, 6, 10, 12, M);
      px(11, 8, 2, 2, E);
      px(15, 8, 2, 2, E);
      px(11, 12, 6, 6, L);
      px(9, 19, 10, 7, A);
      px(11, 21, 6, 5, L);
      break;
    }

    case 'overlord': {
      // FINAL BOSS: Abyss Overlord with 6-point wings, floating crown & void blades!
      // 6-wing abyssal halo
      px(-2, 1 + wingFlap, 10, 6, D);
      px(20, 1 + wingFlap, 10, 6, D);
      px(-1, 8 - wingFlap, 10, 7, M);
      px(19, 8 - wingFlap, 10, 7, M);
      px(0, 16 + wingFlap, 8, 6, L);
      px(20, 16 + wingFlap, 8, 6, L);
      // Floating Abyss Crown & Demon Horns
      px(6, 0, 3, 6, L);
      px(19, 0, 3, 6, L);
      px(11, 0, 6, 3, A);
      // Armored Demon Body
      px(8, 5, 12, 19, OUTLINE);
      px(9, 6, 10, 7, D);
      px(11, 8, 2, 2, E);
      px(15, 8, 2, 2, E);
      px(9, 13, 10, 10, M);
      px(12, 15, 4, 4, E); // crimson void core
      px(13, 16, 2, 2, A);
      // Dual void blades
      px(3, 11, 3, 13, E);
      px(22, 11, 3, 13, E);
      break;
    }
  }

  // Boss Golden Crown Halo Accent
  if (monster.isBoss) {
    px(11, -3, 6, 2, '#ffd166');
    px(13, -4, 2, 1, '#ff4d8d');
  }
}
