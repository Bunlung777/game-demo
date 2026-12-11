import { GEAR_MAP, HERO_CLASS_META } from './items';
import { makeRamp, PixelBuffer, shadeColor } from './pixelBuffer';
import type { GearItem, GearSlot, HeroClass, MonsterDef } from '../types/game';

const spriteCache = new Map<string, HTMLCanvasElement>();

function getCached(key: string, builder: () => HTMLCanvasElement): HTMLCanvasElement {
  const existing = spriteCache.get(key);
  if (existing) return existing;
  if (spriteCache.size > 260) spriteCache.clear();
  const created = builder();
  spriteCache.set(key, created);
  return created;
}

// ============================================================================
// 1. OVERSIZED TERRARIA WEAPON RENDERER (32x32 buffer — swung in 135° arc!)
// ============================================================================
function buildWeaponBuffer(shape: string, pal: GearItem['palette']): PixelBuffer {
  const b = new PixelBuffer(32, 32);
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);
  // Handle is near bottom-left (6, 25), tip aims top-right (26, 4) like Terraria swords!

  if (shape === 'sword' || shape === 'greatsword' || shape === 'dragonblade') {
    const wide = shape === 'sword' ? 2 : 3;
    // Pommel & leather grip
    b.rect(4, 25, 3, 3, aR.mid);
    b.line(6, 25, 10, 21, sR.mid, 2);
    // Sculpted crossguard
    b.line(7, 17, 14, 24, aR.mid, 2);
    b.set(10, 20, pal.glow ?? aR.hi);
    // Diagonal beveled blade (Terraria iconic diagonal sword!)
    b.line(11, 20, 26, 5, pR.sh, wide + 1);
    b.line(12, 19, 27, 4, pR.mid, wide);
    b.line(12, 18, 26, 4, pR.hi, 1);
    // Fuller / core glow on greatsword & dragonblade
    if (shape !== 'sword') {
      b.line(13, 18, 23, 8, pal.glow ?? aR.hi, 1);
    }
    if (shape === 'dragonblade') {
      // Serrated flame teeth & jewel guard
      b.set(17, 11, aR.hi);
      b.set(21, 7, aR.hi);
      b.set(10, 20, '#ffffff');
    }
  } else if (shape === 'katana') {
    // Sleek curved katana
    b.line(4, 26, 9, 21, sR.mid, 2);
    b.line(8, 19, 12, 23, aR.mid, 1); // Tsuba
    // Graceful curve
    b.line(10, 20, 18, 13, pR.sh, 2);
    b.line(18, 13, 27, 3, pR.sh, 2);
    b.line(11, 19, 19, 12, pR.hi, 1);
    b.line(19, 12, 28, 2, '#ffffff', 1);
    if (pal.glow) b.line(12, 19, 25, 6, pal.glow, 1);
  } else if (shape === 'scythe') {
    // Long reaper polearm + massive curved crescent blade!
    b.line(5, 27, 22, 8, sR.mid, 2);
    b.line(5, 26, 21, 7, sR.hi, 1);
    // Sweeping crescent blade curving down-left from tip
    b.tri(22, 7, 10, 3, 18, 11, pal.primary, true);
    b.tri(10, 3, 6, 9, 13, 8, pal.primary, true);
    b.line(10, 3, 22, 7, pR.hi, 1);
    b.line(6, 9, 10, 3, aR.hi, 1);
    b.rect(20, 7, 3, 3, aR.hi); // Joint crystal
  } else if (shape === 'spear') {
    // Long ornate lance
    b.line(4, 27, 21, 10, sR.mid, 2);
    b.line(4, 26, 20, 9, sR.hi, 1);
    b.tri(19, 12, 28, 3, 22, 14, pal.primary, true);
    b.tri(19, 12, 28, 3, 17, 9, pal.primary, true);
    b.line(20, 11, 28, 3, '#ffffff', 1);
    b.rect(17, 11, 4, 4, aR.mid);
    b.set(18, 12, pal.glow ?? aR.hi);
  } else if (shape === 'axe') {
    // Heavy battleaxe
    b.line(5, 27, 22, 10, aR.mid, 2);
    b.tri(16, 15, 25, 6, 27, 16, pal.primary, true);
    b.tri(15, 13, 18, 5, 24, 9, pal.secondary, true);
    b.line(25, 6, 27, 16, pR.hi, 1);
    b.rect(18, 11, 3, 3, aR.hi);
  } else if (shape === 'bow') {
    // Curved recurve bow with glowing energy arrow
    b.line(11, 5, 22, 12, pR.mid, 2);
    b.line(22, 12, 23, 20, pR.mid, 2);
    b.line(23, 20, 13, 27, pR.mid, 2);
    b.line(11, 5, 13, 27, '#e2e8f0', 1); // string
    b.line(10, 16, 28, 14, aR.hi, 1); // arrow
    b.tri(25, 12, 29, 14, 25, 17, pal.accent, false);
  } else {
    // Arcane wand / star staff
    b.line(5, 27, 20, 12, sR.mid, 2);
    b.line(5, 26, 19, 11, sR.hi, 1);
    // Floating crystal star head
    b.ellipse(23, 9, 4.5, 4.5, pal.primary, true);
    b.ellipse(23, 9, 2.2, 2.2, pal.accent, false);
    b.set(22, 8, '#ffffff');
    b.set(23, 3, aR.hi);
    b.set(29, 9, aR.hi);
  }

  b.applyColoredOutline();
  return b;
}

export function getWeaponCanvas(item: GearItem | null, fallbackTrim: string): HTMLCanvasElement {
  const key = item ? `wpn_${item.id}` : `wpn_default_${fallbackTrim}`;
  return getCached(key, () => {
    const pal = item
      ? item.palette
      : { primary: '#b5b8c9', secondary: '#5c5346', accent: fallbackTrim };
    return buildWeaponBuffer(item?.shape ?? 'sword', pal).toCanvas();
  });
}

// ============================================================================
// 2. TERRARIA-STYLE HERO PAPER-DOLL (32x36 buffer — slim heroic proportions!)
// ============================================================================
function paintHeroWings(b: PixelBuffer, shape: string, pal: GearItem['palette'], flap: number) {
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  if (shape === 'cape') {
    b.tri(12, 15, 5, 28 + flap, 15, 27, pal.primary, true);
    b.line(6, 27 + flap, 14, 26, aR.mid, 1);
  } else if (shape === 'scarf') {
    b.rect(11, 15, 9, 2, pR.mid);
    b.tri(11, 16, 2, 21 + flap, 9, 21, pal.primary, true);
    b.line(3, 21 + flap, 8, 20, aR.hi, 1);
  } else if (shape === 'demon_wings' || shape === 'dragon_wings') {
    const big = shape === 'dragon_wings' ? 2 : 0;
    // Left majestic bat/dragon wing
    b.tri(12, 16, 1, 7 - big + flap, 3, 20 + flap, pal.primary, true);
    b.tri(12, 18, 3, 20 + flap, 8, 23, pal.secondary, true);
    b.line(12, 16, 1, 7 - big + flap, aR.mid, 1); // Wing bone
    b.set(1, 6 - big + flap, aR.hi); // Wing claw
    // Right wing peeking behind right shoulder
    b.tri(19, 16, 30, 8 - big + flap, 27, 20 + flap, pal.primary, true);
    b.line(19, 16, 30, 8 - big + flap, aR.mid, 1);
  } else if (shape === 'cyber_wings') {
    b.tri(12, 15, 2, 10 + flap, 5, 21, pal.primary, true);
    b.line(3, 13 + flap, 9, 16, aR.hi, 2);
    b.line(2, 18 + flap, 7, 19, pal.glow ?? aR.hi, 2);
    b.tri(19, 15, 29, 11 + flap, 26, 20, pal.secondary, true);
    b.line(22, 14 + flap, 28, 13 + flap, aR.hi, 1);
  } else {
    // Angel / Phoenix layered feathered wings!
    b.tri(12, 16, 1, 8 + flap, 5, 24 + flap, pal.primary, true);
    b.tri(11, 17, 2, 12 + flap, 4, 21 + flap, pal.secondary, true);
    b.line(1, 9 + flap, 6, 15, aR.hi, 1);
    b.line(2, 15 + flap, 8, 19, pR.hi, 1);
    b.line(3, 21 + flap, 9, 22, sR.hi, 1);
    // Right wing
    b.tri(19, 16, 30, 9 + flap, 26, 23 + flap, pal.primary, true);
    b.line(24, 15, 29, 10 + flap, aR.hi, 1);
  }
}

function paintHeroArmor(b: PixelBuffer, shape: string, pal: GearItem['palette']) {
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  // Armored chestplate (x: 12..19, y: 15..23)
  b.shadedRect(12, 15, 8, 8, pal.primary);
  // Sculpted shoulder pauldrons
  b.ellipse(11, 16, 2.5, 2.2, shape === 'robe' ? pal.primary : pal.accent, true);
  b.ellipse(20, 16, 2.5, 2.2, shape === 'robe' ? pal.primary : pal.accent, true);

  if (shape === 'plate' || shape === 'dragon_plate') {
    b.rect(12, 21, 8, 1, aR.mid); // belt
    b.rect(15, 17, 2, 2, pal.glow ?? aR.hi); // chest emblem
    if (shape === 'dragon_plate') {
      b.line(13, 16, 18, 20, sR.deep, 1);
      b.rect(15, 17, 2, 2, pal.glow ?? aR.hi);
    }
    // Armored greaves
    b.shadedRect(12, 23, 3, 6, pal.secondary);
    b.shadedRect(17, 23, 3, 6, pal.secondary);
  } else if (shape === 'robe') {
    // Flowing split mage robe down to boots
    b.tri(12, 22, 10, 29, 21, 29, pal.primary, true);
    b.rect(15, 16, 2, 13, aR.mid);
    b.line(11, 28, 20, 28, sR.mid, 1);
  } else {
    // Coat / shadow ninja garb
    b.rect(13, 16, 6, 6, sR.mid);
    b.line(12, 16, 19, 21, aR.mid, 1); // diagonal sash
    b.shadedRect(11, 22, 4, 6, pal.primary);
    b.shadedRect(17, 22, 4, 6, pal.primary);
    b.rect(15, 22, 2, 2, aR.hi);
  }
}

function paintHeroHat(b: PixelBuffer, shape: string, pal: GearItem['palette']) {
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  if (shape === 'iron_helm') {
    b.ellipse(16, 9, 5.5, 3.8, pal.primary, true);
    b.rect(11, 10, 10, 2, sR.mid);
    // Flowing red knight plume
    b.tri(15, 5, 8, 2, 13, 7, pal.accent, true);
  } else if (shape === 'hood') {
    b.ellipse(16, 10, 6.2, 5.2, pal.primary, true);
    // Carve face opening slightly shaded
    b.rect(13, 10, 6, 4, '#f0c4a0');
    b.rect(12, 9, 8, 2, sR.deep); // hood shadow over eyes
    b.set(14, 11, aR.hi); // glowing eyes under hood!
    b.set(18, 11, aR.hi);
  } else if (shape === 'tiara') {
    b.line(12, 9, 20, 9, pR.hi, 1);
    b.tri(14, 9, 16, 5, 18, 9, pal.accent, true);
    b.set(16, 7, '#ffffff');
  } else if (shape === 'wizard') {
    b.tri(10, 9, 17, 1, 22, 9, pal.primary, true);
    b.line(8, 9, 24, 9, sR.mid, 2);
    b.line(12, 8, 20, 8, aR.hi, 1);
  } else if (shape === 'valkyrie') {
    b.ellipse(16, 9, 5.5, 3.5, pal.primary, true);
    b.tri(11, 9, 5, 4, 9, 10, pal.accent, true);
    b.tri(21, 9, 26, 4, 22, 10, pal.accent, true);
  } else if (shape === 'horned') {
    b.ellipse(16, 9, 5.6, 3.8, pal.primary, true);
    b.tri(12, 8, 6, 2, 10, 10, pal.accent, true);
    b.tri(20, 8, 26, 2, 22, 10, pal.accent, true);
    b.rect(15, 8, 2, 2, pal.glow ?? aR.hi);
  } else if (shape === 'crown') {
    b.shadedRect(11, 6, 10, 4, pal.primary);
    b.set(11, 5, pR.hi);
    b.set(15, 4, pR.hi);
    b.set(16, 4, pR.hi);
    b.set(20, 5, pR.hi);
    b.rect(15, 7, 2, 2, aR.hi);
  } else if (shape === 'demon_horns') {
    b.tri(12, 8, 6, 1, 10, 9, pal.primary, true);
    b.tri(20, 8, 26, 1, 22, 9, pal.primary, true);
    b.line(11, 8, 21, 8, sR.deep, 2);
    b.rect(15, 6, 2, 2, pal.glow ?? aR.hi);
  } else {
    // Seraph Halo
    b.ellipse(16, 3, 6, 1.8, pal.primary, false);
    b.ellipse(16, 3, 4, 0.9, '#ffffff', false);
  }
}

function paintHeroOffhand(b: PixelBuffer, shape: string, pal: GearItem['palette'], bob: number) {
  const pR = makeRamp(pal.primary);
  const sR = makeRamp(pal.secondary);
  const aR = makeRamp(pal.accent);

  if (shape === 'round_shield') {
    b.ellipse(10, 20, 4, 4.5, pal.primary, true);
    b.ellipse(10, 20, 2, 2, pal.accent, true);
  } else if (shape === 'kite_shield' || shape === 'aegis') {
    b.shadedRect(7, 16, 7, 6, pal.primary);
    b.tri(7, 22, 14, 22, 10.5, 26, pal.secondary, true);
    b.line(10, 17, 10, 24, aR.hi, 1);
    if (shape === 'aegis') b.line(8, 19, 13, 19, aR.hi, 1);
  } else if (shape === 'dagger') {
    b.line(8, 21, 4, 15, pR.hi, 2);
    b.line(7, 21, 10, 19, aR.mid, 1);
  } else if (shape === 'tome') {
    b.shadedRect(4, 15 + bob, 6, 7, pal.primary);
    b.rect(5, 16 + bob, 4, 5, sR.mid);
    b.rect(6, 17 + bob, 2, 3, aR.hi);
  } else if (shape === 'lantern') {
    b.shadedRect(5, 16 + bob, 5, 7, pal.secondary);
    b.rect(6, 18 + bob, 3, 4, pal.glow ?? pR.hi);
    b.set(7, 19 + bob, '#ffffff');
  } else {
    // Floating orb
    b.ellipse(7, 18 + bob, 3.5, 3.5, pal.primary, true);
    b.set(6, 17 + bob, '#ffffff');
  }
}

function buildPetBuffer(shape: string, pal: GearItem['palette']): PixelBuffer {
  const b = new PixelBuffer(16, 16);
  const aR = makeRamp(pal.accent);
  const sR = makeRamp(pal.secondary);

  if (shape === 'pet_slime') {
    b.ellipse(8, 10, 5, 3.8, pal.primary, true);
    b.set(6, 9, '#100d1a');
    b.set(10, 9, '#100d1a');
    b.shadedRect(5, 5, 6, 3, pal.accent);
  } else if (shape === 'pet_fox') {
    b.tri(3, 8, 1, 13, 7, 12, pal.secondary, true); // fluffy tail
    b.ellipse(9, 10, 4.5, 3.5, pal.primary, true);
    b.tri(6, 7, 6, 3, 9, 6, pal.primary, true);
    b.tri(10, 6, 13, 3, 13, 7, pal.primary, true);
    b.set(8, 9, aR.hi);
    b.set(11, 9, aR.hi);
  } else if (shape === 'pet_owl') {
    b.ellipse(8, 9, 4.5, 5, pal.primary, true);
    b.ellipse(8, 11, 2.5, 2.5, pal.secondary, true);
    b.set(6, 7, aR.hi);
    b.set(10, 7, aR.hi);
    b.set(8, 9, '#ffd166');
  } else if (shape === 'pet_sword') {
    b.line(8, 2, 8, 11, pal.primary, 2);
    b.line(5, 10, 11, 10, aR.hi, 2);
    b.line(8, 11, 8, 14, sR.mid, 2);
  } else if (shape === 'pet_dragon' || shape === 'pet_phoenix') {
    b.tri(7, 8, 1, 4, 3, 11, pal.secondary, true);
    b.tri(9, 8, 15, 4, 13, 11, pal.secondary, true);
    b.ellipse(8, 9, 3.5, 4.5, pal.primary, true);
    b.set(7, 7, aR.hi);
    b.set(9, 7, aR.hi);
  } else if (shape === 'pet_eye') {
    b.ellipse(8, 8, 5.5, 4.5, pal.secondary, true);
    b.ellipse(8, 8, 3.2, 2.8, pal.accent, false);
    b.rect(7, 6, 2, 4, pal.primary);
    b.set(7, 7, '#ffffff');
  } else {
    b.ellipse(8, 8, 4.5, 4.5, pal.primary, true);
    b.set(6, 6, '#ffffff');
  }

  b.applyColoredOutline();
  return b;
}

export function drawHeroPaperDoll(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  equipped: Record<GearSlot, string | null>,
  x: number,
  y: number,
  scale: number,
  pose: 'idle0' | 'idle1' | 'attack',
  timeSec: number,
  swingProgress = 0 // 0..1 during Terraria sword swing!
): void {
  const classInfo = HERO_CLASS_META[heroClass];
  const frame = pose === 'idle1' ? 1 : 0;
  const flap = Math.round(Math.sin(timeSec * 4.4));
  const eqKey = `${heroClass}_${frame}_${flap}_${equipped.wings}_${equipped.armor}_${equipped.hat}_${equipped.offhand}`;

  const bodyCanvas = getCached(eqKey, () => {
    const b = new PixelBuffer(32, 36);
    const wingsItem = equipped.wings ? GEAR_MAP[equipped.wings] : null;
    const armorItem = equipped.armor ? GEAR_MAP[equipped.armor] : null;
    const hatItem = equipped.hat ? GEAR_MAP[equipped.hat] : null;
    const offhandItem = equipped.offhand ? GEAR_MAP[equipped.offhand] : null;

    const bob = frame === 1 ? 1 : 0;

    // 1. Wings / Cloak behind
    if (wingsItem) {
      paintHeroWings(b, wingsItem.shape, wingsItem.palette, flap);
    }

    // 2. Hero Legs & Boots (slim Terraria heroic stance)
    b.shadedRect(12, 23, 3, 9, '#312b4a');
    b.shadedRect(17, 23, 3, 9, '#312b4a');
    b.shadedRect(11, 29, 4, 3, '#5c4433');
    b.shadedRect(17, 29, 4, 3, '#5c4433');

    // 3. Torso / Armor
    if (armorItem) {
      paintHeroArmor(b, armorItem.shape, armorItem.palette);
    } else {
      b.shadedRect(12, 15 + bob, 8, 8, '#2f294a');
      b.rect(12, 15 + bob, 8, 2, classInfo.trim);
      b.rect(12, 21 + bob, 8, 1, '#ffd166');
    }

    // 4. Arms
    b.shadedRect(10, 16 + bob, 2, 6, '#e0b38e');
    b.shadedRect(20, 16 + bob, 2, 6, '#f5cfa8');

    // 5. Head & Terraria Anime Hair
    b.ellipse(16, 11 + bob, 4.6, 4.4, '#ffd9b3', true);
    // Hair back & spiky bangs
    b.ellipse(15.5, 8 + bob, 5.2, 3.2, classInfo.hair, true);
    b.tri(10, 9 + bob, 9, 14 + bob, 13, 11 + bob, classInfo.hair, true);
    b.tri(18, 6 + bob, 23, 8 + bob, 19, 11 + bob, classInfo.hair, true);
    b.line(13, 6 + bob, 18, 6 + bob, classInfo.hairLight, 1);

    // Expressive shaded eyes
    b.rect(14, 10 + bob, 2, 2, '#ffffff');
    b.rect(18, 10 + bob, 2, 2, '#ffffff');
    b.rect(15, 10 + bob, 1, 2, classInfo.eye);
    b.rect(19, 10 + bob, 1, 2, classInfo.eye);

    // 6. Hat / Helm
    if (hatItem) {
      paintHeroHat(b, hatItem.shape, hatItem.palette);
    }

    // 7. Offhand Shield / Tome / Orb
    if (offhandItem) {
      paintHeroOffhand(b, offhandItem.shape, offhandItem.palette, flap);
    }

    b.applyColoredOutline();
    return b.toCanvas();
  });

  // Draw floating Pet behind Hero
  const petItem = equipped.pet ? GEAR_MAP[equipped.pet] : null;
  if (petItem) {
    const petCanvas = getCached(`pet_${petItem.id}`, () =>
      buildPetBuffer(petItem.shape, petItem.palette).toCanvas()
    );
    const petBob = Math.round(Math.sin(timeSec * 4.2) * 3.5);
    ctx.drawImage(
      petCanvas,
      Math.round(x - 10 * scale),
      Math.round(y + 4 * scale + petBob),
      Math.round(16 * scale),
      Math.round(16 * scale)
    );
  }

  // Subtle weapon/wings glow behind hero
  const wpnItem = equipped.weapon ? GEAR_MAP[equipped.weapon] : null;
  const glowColor = wpnItem?.palette.glow ?? (equipped.wings ? GEAR_MAP[equipped.wings]?.palette.glow : undefined);
  if (glowColor) {
    const grad = ctx.createRadialGradient(
      x + 16 * scale,
      y + 18 * scale,
      2,
      x + 16 * scale,
      y + 18 * scale,
      26 * scale
    );
    grad.addColorStop(0, `${glowColor}44`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 12 * scale, y - 8 * scale, 56 * scale, 56 * scale);
  }

  // Draw Hero Body (32x36)
  ctx.drawImage(bodyCanvas, Math.round(x), Math.round(y), Math.round(32 * scale), Math.round(36 * scale));

  // Draw Oversized Terraria Weapon rotated at Hero's right hand!
  const weaponCanvas = getWeaponCanvas(wpnItem, classInfo.trim);
  const handX = x + 21 * scale;
  const handY = y + 20 * scale;

  ctx.save();
  ctx.translate(Math.round(handX), Math.round(handY));

  // Idle gentle rest angle vs dramatic 135° Terraria melee overhead swing!
  const angle =
    swingProgress > 0
      ? -1.25 + swingProgress * 2.55 // Overhead windup -> fierce downward slash!
      : Math.sin(timeSec * 2.5) * 0.08;

  ctx.rotate(angle);
  ctx.imageSmoothingEnabled = false;
  // Anchor weapon near its grip (6, 25) inside the 32x32 weapon canvas
  ctx.drawImage(
    weaponCanvas,
    Math.round(-6 * scale),
    Math.round(-25 * scale),
    Math.round(32 * scale),
    Math.round(32 * scale)
  );
  ctx.restore();
}

// ============================================================================
// 3. HI-BIT GEAR ICON PREVIEW (for Inventory, Gacha Banners, Reveal & Codex!)
// ============================================================================
export function drawGearPreview(
  ctx: CanvasRenderingContext2D,
  item: GearItem,
  canvasSize: number,
  silhouette = false
): void {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
  ctx.imageSmoothingEnabled = false;

  if (!silhouette && item.palette.glow) {
    const grad = ctx.createRadialGradient(
      canvasSize / 2,
      canvasSize / 2,
      2,
      canvasSize / 2,
      canvasSize / 2,
      canvasSize * 0.48
    );
    grad.addColorStop(0, `${item.palette.glow}55`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasSize, canvasSize);
  }

  const iconCanvas = getCached(`icon_${item.id}_${silhouette ? 'sil' : 'col'}`, () => {
    let b: PixelBuffer;
    if (item.slot === 'weapon') {
      b = buildWeaponBuffer(item.shape, item.palette);
    } else if (item.slot === 'pet') {
      b = buildPetBuffer(item.shape, item.palette);
    } else {
      b = new PixelBuffer(32, 32);
      if (item.slot === 'wings') paintHeroWings(b, item.shape, item.palette, 0);
      else if (item.slot === 'armor') paintHeroArmor(b, item.shape, item.palette);
      else if (item.slot === 'hat') paintHeroHat(b, item.shape, item.palette);
      else paintHeroOffhand(b, item.shape, item.palette, 0);
      b.applyColoredOutline();
    }

    if (silhouette) {
      b.applySilhouette('#141026');
    }

    // Crop tight to content so every icon fills the card beautifully!
    const bounds = b.getBounds();
    const full = b.toCanvas();
    if (!bounds) return full;
    const cw = bounds.maxX - bounds.minX + 1;
    const ch = bounds.maxY - bounds.minY + 1;
    const cropped = document.createElement('canvas');
    cropped.width = cw;
    cropped.height = ch;
    const cctx = cropped.getContext('2d');
    if (cctx) {
      cctx.drawImage(full, bounds.minX, bounds.minY, cw, ch, 0, 0, cw, ch);
    }
    return cropped;
  });

  const scale = Math.max(1, (canvasSize * 0.8) / Math.max(iconCanvas.width, iconCanvas.height));
  const dw = Math.round(iconCanvas.width * scale);
  const dh = Math.round(iconCanvas.height * scale);
  ctx.drawImage(
    iconCanvas,
    Math.floor((canvasSize - dw) / 2),
    Math.floor((canvasSize - dh) / 2),
    dw,
    dh
  );
}

// ============================================================================
// 4. TERRARIA-GRADE MONSTERS (36x36) & MASSIVE BOSSES (60x60)
// ============================================================================
function buildMonsterBuffer(monster: MonsterDef, frame: number, hitFlash: boolean): PixelBuffer {
  const size = monster.isBoss ? 60 : 36;
  const b = new PixelBuffer(size, size);
  const { main: M, light: L, dark: D, accent: A, eye: E } = monster.palette;
  const mR = makeRamp(M);
  const aR = makeRamp(A);
  const flap = frame === 1 ? 3 : -2;
  const bob = frame === 1 ? 1 : 0;

  if (monster.isBoss) {
    // ==============================================
    // MASSIVE 60x60 TERRARIA BOSSES!
    // ==============================================
    if (monster.archetype === 'lich') {
      // Zone 1 Boss: Skeletron / Cultist-inspired Lich King
      // Swirling spectral cloak
      b.tri(30, 18, 9, 54, 51, 54, M, true);
      b.tri(30, 22, 16, 54, 44, 54, D, true);
      b.line(18, 52, 42, 52, A, 2);
      // Giant armored shoulders
      b.ellipse(17, 25, 8, 5, D, true);
      b.ellipse(43, 25, 8, 5, D, true);
      b.tri(11, 22, 8, 15, 16, 22, A, true);
      b.tri(49, 22, 52, 15, 44, 22, A, true);
      // Glowing ribcage core
      b.ellipse(30, 32, 7, 8, A, true);
      b.rect(25, 29, 10, 2, L);
      b.rect(25, 33, 10, 2, L);
      // Giant floating skull head + Royal Lich Crown
      b.ellipse(30, 15 + bob, 9, 8, L, true);
      b.rect(24, 19 + bob, 12, 4, shadeColor(L, -0.15));
      b.rect(25, 14 + bob, 3, 3, '#100d1a');
      b.rect(32, 14 + bob, 3, 3, '#100d1a');
      b.rect(26, 15 + bob, 2, 2, E);
      b.rect(33, 15 + bob, 2, 2, E);
      // Crown
      b.shadedRect(21, 5 + bob, 18, 5, A);
      b.tri(22, 5 + bob, 24, 1 + bob, 26, 5 + bob, aR.hi, false);
      b.tri(28, 5 + bob, 30, 0 + bob, 32, 5 + bob, aR.hi, false);
      b.tri(34, 5 + bob, 36, 1 + bob, 38, 5 + bob, aR.hi, false);
      // Floating Necromancer Hands & Spectral Scythe
      b.ellipse(8, 34 + flap, 5, 5, L, true);
      b.ellipse(52, 34 - flap, 5, 5, L, true);
      b.line(8, 10 + flap, 8, 50 + flap, L, 2);
      b.tri(8, 10 + flap, 22, 4 + flap, 14, 16 + flap, E, true);
    } else if (monster.archetype === 'golem') {
      // Zone 2 Boss: Colossal Crystal Titan Golem with floating crystal fists!
      b.shadedRect(16, 18, 28, 26, M);
      b.shadedRect(18, 43, 9, 13, D);
      b.shadedRect(33, 43, 9, 13, D);
      // Massive crystal clusters erupting from shoulders
      b.tri(15, 22, 9, 8, 21, 18, L, true);
      b.tri(45, 22, 51, 8, 39, 18, L, true);
      b.tri(24, 16, 30, 4, 36, 16, A, true);
      // Head monolith with glowing visor
      b.shadedRect(21, 10 + bob, 18, 11, M);
      b.rect(23, 14 + bob, 14, 3, '#100d1a');
      b.rect(25, 14 + bob, 4, 3, E);
      b.rect(31, 14 + bob, 4, 3, E);
      // Radiant crystal chest core
      b.ellipse(30, 30, 7, 7, A, true);
      b.ellipse(30, 30, 3.5, 3.5, '#ffffff', false);
      // Floating massive gauntlets
      b.shadedRect(2, 26 + flap, 11, 13, M);
      b.rect(4, 29 + flap, 7, 3, L);
      b.shadedRect(47, 26 - flap, 11, 13, M);
      b.rect(49, 29 - flap, 7, 3, L);
    } else if (monster.archetype === 'dragon') {
      // Zone 3 Boss: Massive Obsidian Fire Dragon!
      // Giant ribbed wingspan
      b.tri(25, 26, 2, 6 + flap, 6, 34 + flap, M, true);
      b.tri(25, 26, 6, 34 + flap, 18, 36, L, true);
      b.line(25, 24, 2, 6 + flap, A, 2);
      b.tri(35, 26, 58, 6 + flap, 54, 34 + flap, M, true);
      b.tri(35, 26, 54, 34 + flap, 42, 36, L, true);
      b.line(35, 24, 58, 6 + flap, A, 2);
      // Armored obsidian body + molten magma chest plates
      b.ellipse(30, 36, 12, 14, D, true);
      b.ellipse(30, 38, 7, 10, L, true);
      b.line(25, 34, 35, 34, A, 2);
      b.line(25, 39, 35, 39, A, 2);
      b.line(26, 44, 34, 44, A, 2);
      // Sweeping spiked tail
      b.line(38, 46, 52, 52 + bob, M, 4);
      b.tri(50, 49 + bob, 58, 48 + bob, 54, 56 + bob, L, true);
      // Fierce horned dragon head
      b.ellipse(30, 17 + bob, 11, 8, M, true);
      b.tri(21, 14 + bob, 13, 3 + bob, 24, 11 + bob, A, true);
      b.tri(39, 14 + bob, 47, 3 + bob, 36, 11 + bob, A, true);
      b.rect(24, 16 + bob, 4, 2, E);
      b.rect(32, 16 + bob, 4, 2, E);
      b.line(24, 22 + bob, 36, 22 + bob, L, 2); // fiery jaw
      // Clawed feet
      b.shadedRect(17, 48, 8, 6, M);
      b.shadedRect(35, 48, 8, 6, M);
    } else if (monster.archetype === 'phoenix') {
      // Zone 4 Boss: Radiant Solar Phoenix!
      // Layered blazing wings
      b.tri(27, 26, 1, 8 + flap, 6, 36 + flap, M, true);
      b.tri(27, 27, 5, 14 + flap, 10, 34 + flap, L, true);
      b.tri(27, 28, 9, 19 + flap, 15, 33 + flap, A, true);
      b.tri(33, 26, 59, 8 + flap, 54, 36 + flap, M, true);
      b.tri(33, 27, 55, 14 + flap, 50, 34 + flap, L, true);
      b.tri(33, 28, 51, 19 + flap, 45, 33 + flap, A, true);
      // Long golden tail plumes
      b.tri(25, 38, 18, 57, 30, 52, A, true);
      b.tri(35, 38, 42, 57, 30, 52, A, true);
      b.tri(28, 38, 30, 59, 32, 38, L, true);
      // Majestic body & solar crest
      b.ellipse(30, 30, 9, 12, M, true);
      b.ellipse(30, 30, 5, 8, L, true);
      b.ellipse(30, 15 + bob, 7, 7, M, true);
      b.tri(26, 10 + bob, 30, 1 + bob, 34, 10 + bob, L, true);
      b.rect(26, 14 + bob, 2, 2, E);
      b.rect(32, 14 + bob, 2, 2, E);
      b.tri(28, 17 + bob, 30, 21 + bob, 32, 17 + bob, '#ffd166', false);
    } else {
      // Zone 5 FINAL BOSS: Abyss Overlord (Moon Lord / Calamity Terraria Boss!)
      // 6 Dramatic Abyssal Wings
      b.tri(24, 20, 1, 4 + flap, 8, 22, D, true);
      b.tri(36, 20, 59, 4 + flap, 52, 22, D, true);
      b.tri(24, 28, 1, 20 - flap, 7, 36, M, true);
      b.tri(36, 28, 59, 20 - flap, 53, 36, M, true);
      b.tri(24, 36, 4, 38 + flap, 12, 48, L, true);
      b.tri(36, 36, 56, 38 + flap, 48, 48, L, true);
      // Armored Demon King Body
      b.tri(30, 20, 16, 54, 44, 54, D, true);
      b.shadedRect(21, 22, 18, 18, M);
      // Glowing Cosmic Eye Core in chest
      b.ellipse(30, 31, 6, 5, E, true);
      b.rect(29, 27, 2, 8, A);
      b.set(30, 30, '#ffffff');
      // Horned Demon Head + Floating Void Crown
      b.ellipse(30, 13 + bob, 8, 7, D, true);
      b.tri(22, 11 + bob, 12, 1 + bob, 21, 16 + bob, L, true);
      b.tri(38, 11 + bob, 48, 1 + bob, 39, 16 + bob, L, true);
      b.shadedRect(24, 2 + bob, 12, 3, A);
      b.rect(25, 13 + bob, 3, 2, E);
      b.rect(32, 13 + bob, 3, 2, E);
      b.rect(29, 9 + bob, 2, 2, A); // third eye!
      // Twin Floating Void Blades
      b.line(8, 24 + flap, 8, 50 + flap, E, 3);
      b.line(8, 25 + flap, 8, 49 + flap, '#ffffff', 1);
      b.line(52, 24 - flap, 52, 50 - flap, E, 3);
      b.line(52, 25 - flap, 52, 49 - flap, '#ffffff', 1);
    }
  } else {
    // ==============================================
    // DETAILED 36x36 TERRARIA MONSTERS
    // ==============================================
    if (monster.archetype === 'goblin') {
      b.tri(10, 12, 4, 9, 11, 15, M, true);
      b.tri(26, 12, 32, 9, 25, 15, M, true);
      b.ellipse(18, 13 + bob, 7, 6, M, true);
      b.tri(15, 8 + bob, 18, 2 + bob, 21, 8 + bob, A, true);
      b.rect(14, 12 + bob, 2, 2, E);
      b.rect(20, 12 + bob, 2, 2, E);
      b.shadedRect(12, 19, 12, 10, A);
      b.shadedRect(12, 28, 4, 5, D);
      b.shadedRect(20, 28, 4, 5, D);
      b.line(6, 14, 9, 27, L, 2); // jagged blade
    } else if (monster.archetype === 'wolf') {
      b.tri(24, 20, 34, 13 + flap, 30, 24, A, true); // electric tail
      b.ellipse(21, 22, 9, 6, M, true);
      b.ellipse(13, 15 + bob, 7, 6, M, true);
      b.tri(9, 11 + bob, 8, 4 + bob, 13, 10 + bob, M, true);
      b.tri(15, 10 + bob, 18, 4 + bob, 19, 11 + bob, M, true);
      b.rect(9, 14 + bob, 3, 2, E);
      b.rect(14, 14 + bob, 3, 2, E);
      b.rect(8, 18 + bob, 5, 2, '#ffffff');
      b.shadedRect(11, 26, 4, 7, D);
      b.shadedRect(23, 26, 4, 7, D);
    } else if (monster.archetype === 'skeleton' || monster.archetype === 'lich') {
      b.ellipse(18, 11 + bob, 6, 6, M, true);
      b.tri(12, 9 + bob, 9, 3 + bob, 14, 7 + bob, A, true);
      b.tri(24, 9 + bob, 27, 3 + bob, 22, 7 + bob, A, true);
      b.rect(15, 10 + bob, 2, 2, E);
      b.rect(20, 10 + bob, 2, 2, E);
      b.shadedRect(12, 17, 12, 11, D);
      b.line(14, 19, 22, 19, M, 1);
      b.line(14, 22, 22, 22, M, 1);
      b.shadedRect(13, 28, 3, 6, M);
      b.shadedRect(20, 28, 3, 6, M);
      b.line(6, 9, 9, 26, L, 2);
    } else if (monster.archetype === 'vampire') {
      b.tri(14, 16, 2, 7 + flap, 5, 24 + flap, M, true);
      b.tri(22, 16, 34, 7 + flap, 31, 24 + flap, M, true);
      b.tri(18, 16, 10, 32, 26, 32, D, true);
      b.tri(18, 17, 13, 31, 23, 31, A, true);
      b.ellipse(18, 12 + bob, 6, 6, L, true);
      b.rect(13, 6 + bob, 10, 3, D);
      b.rect(15, 11 + bob, 2, 2, E);
      b.rect(20, 11 + bob, 2, 2, E);
    } else if (monster.archetype === 'golem') {
      b.shadedRect(10, 12, 16, 16, M);
      b.shadedRect(4, 14 + bob, 6, 12, M);
      b.shadedRect(26, 14 + bob, 6, 12, M);
      b.tri(10, 12, 7, 5, 14, 11, A, true);
      b.tri(26, 12, 29, 5, 22, 11, A, true);
      b.rect(14, 15, 3, 2, E);
      b.rect(20, 15, 3, 2, E);
      b.ellipse(18, 22, 3.5, 3.5, A, true);
      b.shadedRect(11, 27, 5, 7, D);
      b.shadedRect(20, 27, 5, 7, D);
    } else if (monster.archetype === 'imp') {
      b.tri(13, 16, 4, 10 + flap, 8, 22, D, true);
      b.tri(23, 16, 32, 10 + flap, 28, 22, D, true);
      b.ellipse(18, 19 + bob, 7, 9, M, true);
      b.tri(14, 12 + bob, 11, 5 + bob, 16, 11 + bob, A, true);
      b.tri(22, 12 + bob, 25, 5 + bob, 20, 11 + bob, A, true);
      b.rect(15, 15 + bob, 2, 2, E);
      b.rect(20, 15 + bob, 2, 2, E);
      b.line(6, 8, 6, 31, A, 2);
      b.rect(3, 8, 7, 3, E);
    } else if (monster.archetype === 'owl') {
      b.tri(12, 17, 3, 11 + flap, 7, 25, M, true);
      b.tri(24, 17, 33, 11 + flap, 29, 25, M, true);
      b.ellipse(18, 19 + bob, 8, 10, M, true);
      b.ellipse(18, 22 + bob, 5, 6, L, true);
      b.rect(14, 14 + bob, 3, 3, E);
      b.rect(20, 14 + bob, 3, 3, E);
      b.tri(16, 17 + bob, 18, 20 + bob, 20, 17 + bob, A, false);
    } else {
      // wyvern / mini dragon
      b.tri(14, 17, 2, 6 + flap, 5, 24 + flap, M, true);
      b.tri(22, 17, 34, 6 + flap, 31, 24 + flap, M, true);
      b.ellipse(18, 20 + bob, 7, 9, D, true);
      b.ellipse(18, 12 + bob, 6, 5, M, true);
      b.tri(13, 9 + bob, 10, 3 + bob, 15, 8 + bob, A, true);
      b.tri(23, 9 + bob, 26, 3 + bob, 21, 8 + bob, A, true);
      b.rect(15, 11 + bob, 2, 2, E);
      b.rect(20, 11 + bob, 2, 2, E);
      b.ellipse(18, 21 + bob, 4, 6, L, true);
      b.line(18, 28, 24, 34, mR.mid, 2);
    }
  }

  b.applyColoredOutline();
  if (hitFlash) {
    b.applyHitFlash();
  }
  return b;
}

export function drawMonsterSprite(
  ctx: CanvasRenderingContext2D,
  monster: MonsterDef,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  hitFlash: boolean
): void {
  const frame = Math.floor(timeSec * 2.8) % 2;
  const key = `mon_${monster.id}_${monster.isBoss ? 'B' : 'N'}_${frame}_${hitFlash ? 'H' : '0'}`;
  const canvas = getCached(key, () => buildMonsterBuffer(monster, frame, hitFlash).toCanvas());

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    canvas,
    Math.round(x),
    Math.round(y),
    Math.round(canvas.width * scale),
    Math.round(canvas.height * scale)
  );
}
