import { PixelBuffer } from './pixelBuffer';

/**
 * HAND-PIXELED MASTER BASE TEMPLATES (64x64 Logical Grid -> 128x128 Native 2x Integer!)
 *
 * Crafted pixel-by-pixel using indexed ASCII matrices modeled directly on the proportions,
 * 3/4 anime profile face, chunky pure-black outlines, scalloped fur collars, gold-trimmed coats,
 * segmented demon armor, athletic combat stance, feathered angel wings, jagged bat wings,
 * billowing royal capes, floating grimoires, and oversized RPG weapons from Anime Pixel Legends!
 *
 * Palette Key Convention:
 *   '.' = transparent
 *   '#' = pure black pixel outline (#0b0712)
 *   'W' = pure white highlight (#ffffff)
 *   's' = skin highlight | 'S' = skin base | 'd' = skin shadow
 *   'e' = eye bright     | 'E' = eye deep
 *   'h' = hair highlight | 'H' = hair base | 'k' = hair shadow | 't' = hair tip accent
 *   'a' = armor/outfit hi| 'A' = outfit mid| 'b' = outfit shadow| 'B' = outfit deep
 *   'p' = pants/sub hi   | 'P' = pants mid | 'q' = pants shadow
 *   'g' = gold/trim hi   | 'G' = trim mid  | 'r' = trim shadow
 *   'f' = fur/white hi   | 'F' = fur shadow
 *   'c' = cape/wing hi   | 'C' = cape mid  | 'v' = cape shadow
 *   'u' = aura bright    | 'U' = aura mid  | 'x' = aura dark
 *   'm' = metal/blade hi | 'M' = metal mid | 'n' = metal shadow
 */

export type BaseArchetype = 'royal_coat' | 'demon_armor' | 'flame_brawler' | 'shonen_fighter';
export type HairTemplateId =
  | 'yuno_wind'
  | 'asta_spiky'
  | 'mereo_flame'
  | 'vegeta_crest'
  | 'luffy_cloud'
  | 'long_maiden'
  | 'twintails'
  | 'saber_noble'
  | 'sleek_cool'
  | 'high_ponytail';

export interface SpritePaletteMap {
  '#': string;
  W: string;
  s: string;
  S: string;
  d: string;
  e: string;
  E: string;
  h: string;
  H: string;
  k: string;
  t: string;
  a: string;
  A: string;
  b: string;
  B: string;
  p: string;
  P: string;
  q: string;
  g: string;
  G: string;
  r: string;
  f: string;
  F: string;
  c: string;
  C: string;
  v: string;
  u: string;
  U: string;
  x: string;
  m: string;
  M: string;
  n: string;
}

export function stampAsciiSprite(
  buf: PixelBuffer,
  rows: readonly string[],
  pal: SpritePaletteMap,
  ox = 0,
  oy = 0,
  flipX = false
): void {
  const h = rows.length;
  for (let y = 0; y < h; y += 1) {
    const row = rows[y];
    const w = row.length;
    for (let x = 0; x < w; x += 1) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = pal[ch as keyof SpritePaletteMap];
      if (!color) continue;
      const tx = flipX ? ox + (w - 1 - x) : ox + x;
      buf.set(tx, oy + y, color);
    }
  }
}

/** Exact 2x integer nearest-neighbor upscale: 64x64 logical -> 128x128 native crisp PNG! */
export function renderBuffer2xCanvas(src: PixelBuffer): HTMLCanvasElement {
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = src.w * scale;
  canvas.height = src.h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < src.h; y += 1) {
    for (let x = 0; x < src.w; x += 1) {
      const c = src.get(x, y);
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas;
}

// ============================================================================
// 1. HAND-PIXELED 3/4 ANIME PROFILE HEAD BASE (Placed at ox=22, oy=13 on 64x64)
//    Modeled directly on Yuno / Asta / Mereoleona's sharp 3/4 anime profile!
//    Open anime eye (bold slanted top lash, crisp sclera + iris, NO boxy goggle border!)
// ============================================================================
export const BASE_HEAD_34: readonly string[] = [
  '.....########.......',
  '...##SSSSSSSS##.....',
  '..#SSSSSSSSSSSS#....',
  '.#SSdSSSSSSSSSSS#...',
  '.#SddSSSSS#####S#...',
  '.#SddSSSSSSWWee##...',
  '.#SSdSSSSSSWWe#S#...',
  '.#SSdSSSSSSWWEE#S#..',
  '..#dSSSSSSSSSSSSS#..',
  '..#ddSSSSSSSSdSS#...',
  '...#dSSSSSSSSSS#....',
  '....#ddSSSSSSS#.....',
  '.....###dddd##......',
  '.......######.......',
];

// Fierce grin variant (Luffy / All Might / Naruto / Sukuna / Rengoku)
export const BASE_HEAD_GRIN: readonly string[] = [
  '.....########.......',
  '...##SSSSSSSS##.....',
  '..#SSSSSSSSSSSS#....',
  '.#SSdSSSSSSSSSSS#...',
  '.#SddSSSSS#####S#...',
  '.#SddSSSSSSWWee##...',
  '.#SSdSSSSSSWWe#S#...',
  '.#SSdSSSSSSWWEE#S#..',
  '..#dSSSSSSSSSSSSS#..',
  '..#ddSSSSSS#WWW#S#..',
  '...#dSSSSSS#####....',
  '....#ddSSSSSSS#.....',
  '.....###dddd##......',
  '.......######.......',
];

// ============================================================================
// 2. FOUR HAND-PIXELED MASTER BODY BASES (Placed at ox=14, oy=26 on 64x64)
//    Feet anchor cleanly at y = 57 (26 + 31)!
// ============================================================================

/**
 * ARCHETYPE A: ROYAL FUR-TRIMMED COAT (Yuno Base from Reference Image!)
 * Puffy white-fur collar, buttoned royal fantasy coat, flared fur hem, fur-cuffed boots,
 * proud heroic RPG stance!
 */
export const BODY_ROYAL_COAT: readonly string[] = [
  '...........########.............',
  '.........##ffFFFFff##...........',
  '........#ffFFffffFFff#..........',
  '.......#f##aaGaaGaa##f#.........',
  '......#aA#aaAgAAgAaa#Aa#........',
  '.....#aAA#aAAgAAgAAa#AAb#.......',
  '.....#Aba#aAAaAAaAAa#AbB#.......',
  '....#aA#.#aAAgAAgAAa#.#Ab#......',
  '....#SS#.#bAAgAAgAAb#.#SS#......',
  '....####.#bAAaAAaAAb#.####......',
  '.........#gGGGGGGGGg#...........',
  '........#aaA#gWWg#Aab#..........',
  '.......#aaAA#gGGg#AAbb#.........',
  '......#aaAAa#bBBb#aAAbb#........',
  '......#aAAA#ffFFff#AAAb#........',
  '.....#ffFFff######ffFFff#.......',
  '.....#FFffF#pPP#PPq#FffF#.......',
  '......#####pPPP#PPqq####........',
  '..........#pPP#.#PPq#...........',
  '.........#pPP#...#PPq#..........',
  '........#ffFF#...#ffFF#.........',
  '........#FFf#.....#FFf#.........',
  '........#aAA#.....#aAA#.........',
  '........#aAb#.....#aAb#.........',
  '.......#aAAb#.....#aAAb#........',
  '.......#aAAbb#....#aAAbb#.......',
  '.......#bBBBB#....#bBBBB#.......',
  '.......#######....#######.......',
];

/**
 * ARCHETYPE B: SPIKED DEMON / BATTLE ARMOR (Asta Base from Reference Image!)
 * Segmented chestplate with glowing core sigil, spiked pauldrons, armored tassets,
 * wide agile battle-ready stance & clawed gauntlets!
 */
export const BODY_DEMON_ARMOR: readonly string[] = [
  '........##..######..##..........',
  '.......#gG##aAAAAa##Gg#.........',
  '......#aAA##aAAgAa##AAb#........',
  '.....#aAAb#aAgWWgAa#bAAb#.......',
  '....#aAAb.#aAgGGgAa#.bAAb#......',
  '....#bBB#.#bAAgGAAb#.#BBb#......',
  '...#aAA#...#bAAAAb#...#AAb#.....',
  '...#bBg#...#gGGGGg#...#gBb#.....',
  '...####...#aAA##AAb#...####.....',
  '.........#aAAb##bAAb#...........',
  '........#aAAb#..#bAAb#..........',
  '........#gGG#....#gGG#..........',
  '.......#pPPq#....#pPPq#.........',
  '.......#pPPq#....#pPPq#.........',
  '......#pPPq#......#pPPq#........',
  '......#gGGg#......#gGGg#........',
  '......#aAAb#......#aAAb#........',
  '.....#aAAb#........#aAAb#.......',
  '.....#aAAb#........#aAAb#.......',
  '.....#bBB#..........#bBB#.......',
  '....#aAAb#..........#aAAb#......',
  '....#aAAbb#........#aAAbb#......',
  '....#bBBBB#........#bBBBB#......',
  '....#######........#######......',
];

/**
 * ARCHETYPE C: ROYAL FLAME BRAWLER (Mereoleona Base from Reference Image!)
 * Puffy fur shoulder collar, gold-trimmed V-tunic, crossed waist sash,
 * baggy flowing battle trousers, gold-trimmed boots & BOTH clenched fists raised!
 */
export const BODY_FLAME_BRAWLER: readonly string[] = [
  '..........##########............',
  '........##ffFFffFFff##..........',
  '.......#ffFF#gGGg#FFff#.........',
  '.......#f##aaGaaGaa##f#.........',
  '......#aAA#aAgAAgAa#AAb#........',
  '.....#aAAb#aAagGaAa#bAAb#.......',
  '....#aAAb.#bAAggAAb#.bAAb#......',
  '...#gGGg#..#bAAAAb#..#gGGg#.....',
  '..#sSSd#...#gGGGGg#...#sSSd#....',
  '..#sSSd#..#aAgGGgAb#..#sSSd#....',
  '...####..#aAAg##gAAb#..####.....',
  '........#aAAb#gG#bAAb#..........',
  '.......#pPPp#gGGg#pPPq#.........',
  '......#pPPPp#gGGg#pPPPq#........',
  '......#pPPPp#.##.#pPPPq#........',
  '......#pPPpq#....#pPPpq#........',
  '.......#pPq#......#pPq#.........',
  '.......#gGG#......#gGG#.........',
  '......#gGGg#......#gGGg#........',
  '......#aAAb#......#aAAb#........',
  '......#aAAb#......#aAAb#........',
  '.....#aAAbb#......#aAAbb#.......',
  '.....#bBBBB#......#bBBBB#.......',
  '.....#######......#######.......',
];

/**
 * ARCHETYPE D: CLASSIC ANIME RPG HERO (Shonen / Shinobi / Knight / Mage Base!)
 * Crisp 3/4 anime battle stance, collared jacket/haori/tunic, waist sash/belt,
 * split coat hem, dynamic legs & chunky RPG boots!
 */
export const BODY_SHONEN_FIGHTER: readonly string[] = [
  '..........########..............',
  '.........#gGAAAAAg#.............',
  '........#aAAAAAAAAb#............',
  '.......#aAA#aAAAa#AAb#..........',
  '......#aAAb#aAAgAa#bAAb#........',
  '.....#aAAb.#aAAgAa#.bAAb#.......',
  '.....#bBB#.#bAAAAb#.#BBb#.......',
  '....#sSSd#.#bAAAAb#.#sSSd#......',
  '....#####..#gGGGGg#..#####......',
  '..........#aAgWWgAb#............',
  '.........#aAAgGGgAAb#...........',
  '........#aAAb####bAAb#..........',
  '........#aAb#pPPp#bAb#..........',
  '.......#aAb#pPP#PPq#b#..........',
  '.......####pPP#.#PPq#...........',
  '..........#pPP#.#PPq#...........',
  '.........#pPP#...#PPq#..........',
  '.........#pPq#...#pPq#..........',
  '........#gGGg#...#gGGg#.........',
  '........#aAAb#...#aAAb#.........',
  '........#aAAb#...#aAAb#.........',
  '.......#aAAbb#...#aAAbb#........',
  '.......#bBBBB#...#bBBBB#........',
  '.......#######...#######........',
];

// ============================================================================
// 3. HAND-PIXELED LAYERED ANIME HAIR TEMPLATES (Placed at ox=14, oy=4 on 64x64)
//    Every lock has hand-placed crisp black outline + 3-tone clusters + crown shine!
// ============================================================================

/** Yuno-style swept anime hair with dynamic curved spikes & cheek bangs */
export const HAIR_YUNO_WIND: readonly string[] = [
  '....................................',
  '....................................',
  '....................................',
  '....................................',
  '............###...###...............',
  '..........##HHH###HHH##.............',
  '........##HHhHHHHHhHHHH##...........',
  '.......#kkHHhHHHHHhHHHHHH#..........',
  '.....##kkkHHHHHHHHHHHHHHHH#.........',
  '....#kkkHHHHHHHHHHhHHHHHHHH#........',
  '.....##kHHk##HHHHH##HHk#HHH#........',
  '......#kkH#..#HHk#..#k#..#H#........',
  '.....#kkH#....###.........#.........',
  '......#k#...........................',
  '.......#............................',
];

/** Asta / Shonen spiky layered anime hair (dynamic swept back & upward locks!) */
export const HAIR_ASTA_SPIKY: readonly string[] = [
  '.............##.....................',
  '............#tt#....##..............',
  '.........###tHH#...#tt#.............',
  '........#ttHHHH##.#tHH#.............',
  '......##kHHHHHHHH#tHHH#..##.........',
  '....##kkkHHhHHHHHhHHHHH##tt#........',
  '...#kkkHHHHhHHHHHhHHHHHHtHH#........',
  '....##kkHHHHHHHHHHHHHHHHHHH#........',
  '...#kkkHHHHHHHHHHHHHHHHHHH#.........',
  '....##kkHHk##HHHHH##HHk#HH#.........',
  '.....#kkkH#..#HHk#..#k#..##.........',
  '....#kkHH#....###................... ',
  '.....#kk#...........................',
  '......##............................',
];

/** Mereoleona / Rengoku blazing swirling flame-lion hair mane! */
export const HAIR_MEREO_FLAME: readonly string[] = [
  '...........####.....................',
  '.........##tttt##...###.............',
  '........#ttHHHHtt###ttt#............',
  '......##tHHhHHHHHtttHHH#..###.......',
  '....##ttHHhHHHHHHhHHHHHH##ttt#......',
  '..##tttHHHHHHHHHHhHHHHHHHttHH#......',
  '.#tttHHHHHhHHHHHHHHHHHHHHHHHH#......',
  '.#ttHHHHHHhHHHHHHHHHHHHHHHHH#.......',
  '..#ttHHkHHHHHHHHHHHH##HHk#HH#.......',
  '.#tttHHk###HHHHHHH#...#k#..##.......',
  '#tttHHHkk#.#HHHHk#..................',
  '.#ttHHHkk#..####....................',
  '..##tHHk#...........................',
  '....####............................',
];

/** Vegeta sweeping Saiyan flame crest + widow's peak! */
export const HAIR_VEGETA_CREST: readonly string[] = [
  '.............###....................',
  '............#ttt#...................',
  '...........#ttHtt#..................',
  '..........#tHHHHHt#.................',
  '.........#tHHhHHhHt#................',
  '........#kHHHhHHhHH#................',
  '.......#kkHHHHHHHHHH#...............',
  '.......#kkHHHHHHHHHH#...............',
  '.......#kkHHHHHHHHHH#...............',
  '.......#kkHHH###HHHH#...............',
  '........#kkH#.#H#.##................',
  '........#kk#...#....................',
  '.........##.........................',
];

/** Luffy Gear 5 fluffy billowing white cloud curls! */
export const HAIR_LUFFY_CLOUD: readonly string[] = [
  '....................................',
  '...........#####....................',
  '.........##WWWWW##..####............',
  '.......##WWWWWWWWW##WWWW##..........',
  '......#WWWWWWWWWWWWWWWWWWW#.........',
  '.....#WWWWWWhWWWWWhWWWWWWWW#........',
  '....#WWWWWWhWWWWWhWWWWWWWWWW#.......',
  '....#kWWWWWWWWWWWWWWWWWWWWWW#.......',
  '.....#kkWWWWWWWWWWWWWWWWWWW#........',
  '.....#kkWWk###WWWW###WWk###.........',
  '......#kkW#...####...##.............',
  '.......###..........................',
];

/** Long lush anime maiden hair cascading down the back (Selena / Asuna / Emilia / Nezuko / Rimuru) */
export const HAIR_LONG_MAIDEN: readonly string[] = [
  '....................................',
  '....................................',
  '....................................',
  '...........#########................',
  '.........##HHHHHHHHH##..............',
  '.......##HHhHHHHHHHhHH##............',
  '......#kkHHhHHHHHHHhHHHH#...........',
  '.....#kkkHHHHHHHHHHHHHHHH#..........',
  '.....#kkHHHHHHHHHHHHHHHHH#..........',
  '....#kkHHk###HHHHH##HHk#HH#.........',
  '....#kkHH#...#HHk#..#k#..##.........',
  '...#kkkHH#....###...................',
  '...#kkHHH#..........................',
  '..#kkHHHH#..........................',
  '..#kttHHH#..........................',
  '..#tttHH#...........................',
  '...#ttt#............................',
  '....###.............................',
];

/** Frieren / Anime Twintails sweeping symmetrically! */
export const HAIR_TWINTAILS: readonly string[] = [
  '....................................',
  '....................................',
  '....................................',
  '...........#########................',
  '.........##HHHHHHHHH##..............',
  '.......##HHhHHHHHHHhHH##............',
  '.....##kkHHhHHHHHHHhHHHH##..........',
  '....#kkkHHHHHHHHHHHHHHHHHH#.........',
  '...#kkk#kHHHHHHHHHHHHHHHH#k#........',
  '..#kkk#.#k###HHHHH##HHk#H#kk#.......',
  '..#kk#..#k#..#HHk#..#k#...#kk#......',
  '.#kkk#...#....###..........#kk#.....',
  '.#kk#.......................#k#.....',
  '..#k#........................#......',
  '...#................................',
];

/** Saber royal bun + blue ribbon + golden ahoge! */
export const HAIR_SABER_NOBLE: readonly string[] = [
  '..................###...............',
  '................##hh#...............',
  '...............#h##.................',
  '.......####...#####.................',
  '......#HHHH###HHHHH##...............',
  '.....#HHhHHHHhHHHHHhH#..............',
  '.....#kkGGHHHHHHHHHHHH#.............',
  '......#kGGHHHHHHHHHHHH#.............',
  '.......#kkHHHHHHHHHHHH#.............',
  '.......#kHHk##HHHH##HH#.............',
  '.......#kkH#..#HH#..#H#.............',
  '........#k#....##....#..............',
];

/** Cool sleek undercut / noble prince hair (Kaelos / Levi / Mikasa / Kirito / Itachi / Sasuke) */
export const HAIR_SLEEK_COOL: readonly string[] = [
  '....................................',
  '....................................',
  '....................................',
  '..........###########...............',
  '........##HHHHHHHHHHH##.............',
  '.......#kHHhHHHHHHHhHHH#............',
  '......#kkHHhHHHHHHHhHHHH#...........',
  '......#kkHHHHHHHHHHHHHHHH#..........',
  '......#kkHHHHHHHHHHHHHHHH#..........',
  '.......#kkHHk##HHHH##HHk#H#.........',
  '.......#kkkH#..#HHk#..#k##..........',
  '........#kk#....###.................',
  '.........##.........................',
];

/** Dynamic high battle ponytail (Lumina / Giyu / Samurai / Assassins) */
export const HAIR_HIGH_PONYTAIL: readonly string[] = [
  '....................................',
  '......####..........................',
  '....##HHHH##........................',
  '...#kkHHHHHH#########...............',
  '..#kkkHH#g#HHHHHHHHHH##.............',
  '.#kkkH#.#g#HHhHHHHhHHHH#............',
  '.#kkH#...#kkHhHHHHhHHHHH#...........',
  '..#k#....#kkHHHHHHHHHHHHH#..........',
  '...#.....#kkHHHHHHHHHHHHH#..........',
  '..........#kHHk##HHHH##HH#..........',
  '..........#kkH#..#HHk#..##..........',
  '...........#k#....###...............',
];

// ============================================================================
// 4. HAND-PIXELED BACK PROPS: ANGEL WINGS, DEMON WINGS, LION CAPE, GRIMOIRE!
// ============================================================================

/** Majestic Feathered Angel Wings (Yuno Reference Image!) — ox=2, oy=12 */
export const BACK_ANGEL_WINGS: readonly string[] = [
  '.####.....................................####..',
  '#WWWW##.................................##WWWW#.',
  '#WWWWWc##.............................##cWWWWW#.',
  '.#WWWWWWc##.........................##cWWWWWW#..',
  '..#cWWWWWWc##.....................##cWWWWWWc#...',
  '...##cWWWWWWc##.................##cWWWWWWc##....',
  '....#WWWWWWWWWc#...............#cWWWWWWWWW#.....',
  '....#cWWWWWWWWvc#.............#cvWWWWWWWWc#.....',
  '.....##cWWWWWWWvc#...........#cvWWWWWWWc##......',
  '......#WWWWWWWWvvc#.........#cvvWWWWWWWW#.......',
  '.......#cWWWWWWvvc#.........#cvvWWWWWWc#........',
  '........##cWWWWWvc#.........#cvWWWWWc##.........',
  '.........#cWWWWvvc#.........#cvvWWWWc#..........',
  '..........##cWWvv#...........#vvWWc##...........',
  '............#####.............#####.............',
];

/** Jagged Ribbed Demon Bat Wings (Asta Reference Image!) — ox=3, oy=15 */
export const BACK_DEMON_WINGS: readonly string[] = [
  '...##......................................##...',
  '..#cc#....................................#cc#..',
  '.#cCCc##................................##cCCc#.',
  '#cCCvCCc##............................##cCCvCCc#',
  '#vCCvvCCCc##........................##cCCCvvCCv#',
  '.#vCCvvCCCCc##....................##cCCCCvvCCv#.',
  '.#vvC#vvCCCCCc#..................#cCCCCCvv#Cvv#.',
  '..#v#.#vvCCCCCc#................#cCCCCCvv#.#v#..',
  '.......#vvCC#vv#................#vv#CCvv#.......',
  '........#vv#.#v#................#v#.#vv#........',
  '.........##...#..................#...##.........',
];

/** Billowing Royal Lion Cape (Mereoleona Reference Image!) — ox=2, oy=27 */
export const BACK_LION_CAPE: readonly string[] = [
  '....................########....',
  '................####CCCCCCCC#...',
  '.............###CCCcCCCCCCCC#...',
  '...........##CCCcCCCCCCCvCCC#...',
  '.........##CCCcCCCCCCCvvCCCC#...',
  '........#CCCcCCCCCCvvvCCCCCC#...',
  '.......#CCcCCCCCCvvCCCCvvCCC#...',
  '......#CCcCCCCCvvCCCgGvvCCCC#...',
  '.....#CCcCCCCvvCCCgGGgvvCCCC#...',
  '....#CCcCCCvvCCCCgGGgvvCCCCC#...',
  '...#CCcCCvvCCCCCCggvvCCCCCCC#...',
  '..#CCcCCvvCCCCCCCCvvCCCCCCCC#...',
  '.#gGGgCvvCCCCCCCCvvCCCCCCCCC#...',
  '.#GGgGGgCCCCCCCCvvCCCCCCCC#.....',
  '..##gGGGggGGGGggvvCCCCCC##......',
  '....######gggggg########........',
];

/** Floating Open Magic Grimoire (Yuno / Asta Reference Image!) — ox=3, oy=31 */
export const PROP_GRIMOIRE: readonly string[] = [
  '....####....',
  '..##CCCC##..',
  '.#C#WWWW#C#.',
  '#CC#WuWW#CC#',
  '#CC#WWuW#CC#',
  '#CC#WuWW#CC#',
  '#CC#WWWW#CC#',
  '.#C#gGGg#C#.',
  '..##CCCC##..',
  '....####....',
];

// ============================================================================
// 5. HAND-PIXELED OVERSIZED ANIME RPG WEAPONS (Placed dynamically on right!)
// ============================================================================

/** Tall Ornate Wind Halberd (Yuno Reference Image!) — ox=42, oy=5 */
export const WEAPON_HALBERD: readonly string[] = [
  '.......##.......',
  '.......#W#......',
  '......#Wm#......',
  '......#WM#......',
  '.....##WM##.....',
  '....#mMWWMm#....',
  '.....##WM##.....',
  '......#WM#.##...',
  '.....##WM##Wu#..',
  '....#uUWM#Wuu#..',
  '...#uUUWM#WuU#..',
  '...#UuuWM#WUU#..',
  '....#uuWM#WuU#..',
  '.....##WM##uu#..',
  '......#WM#.##...',
  '.....#mWWm#.....',
  '....#m#WM#m#....',
  '.....#mWWm#.....',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#WM#......',
  '......#gG#......',
  '......####......',
];

/** Colossal Greatsword / Zangetsu / Dragonslayer (Asta Reference!) — ox=39, oy=12 */
export const WEAPON_GREATSWORD: readonly string[] = [
  '................####',
  '...............#WWm#',
  '..............#WWmM#',
  '.............#WWmMn#',
  '............#WWmMnn#',
  '...........#WWmMnn#.',
  '..........#WWmMnn#..',
  '.........#WWmMnn#...',
  '........#WWmMnn#....',
  '.......#WWmMnn#.....',
  '......#WWmMnn#......',
  '.....#WWmMnn#.......',
  '....#WWmMnn#........',
  '...#WWmMnn#.........',
  '..#gGgMnn#..........',
  '.#gGGg##............',
  '..##gGg#............',
  '...#nG#g#...........',
  '..#nM#.#............',
  '.#gG#...............',
  '.###................',
];

/** Sleek Glowing Katana — ox=40, oy=14 */
export const WEAPON_KATANA: readonly string[] = [
  '................###',
  '...............#WW#',
  '..............#WWM#',
  '.............#WWMu#',
  '............#WWMu#.',
  '...........#WWMu#..',
  '..........#WWMu#...',
  '.........#WWMu#....',
  '........#WWMu#.....',
  '.......#WWMu#......',
  '......#WWMu#.......',
  '.....#WWMu#........',
  '....#WWMu#.........',
  '...#gGGu#..........',
  '..#nG##............',
  '.#nM#..............',
  '#gG#...............',
  '###................',
];

/** Ornate Mage Crystal Staff — ox=42, oy=10 */
export const WEAPON_STAFF: readonly string[] = [
  '.....####.....',
  '....#gWWg#....',
  '...#gWuuWg#...',
  '...#guUUug#...',
  '...#guUUug#...',
  '....#gUUg#....',
  '.....#gG#.....',
  '....#gGGg#....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#nM#.....',
  '.....#gG#.....',
  '.....####.....',
];

/** Heavy Battle Axe / Rhitta — ox=40, oy=13 */
export const WEAPON_AXE: readonly string[] = [
  '...........####....',
  '.........##WWmM#...',
  '........#WWmMMMn#..',
  '.......#WWmMgMMn#..',
  '......#gGGg#MMMn#..',
  '.......#nM##mMMn#..',
  '.......#nM#.#mM#...',
  '.......#nM#..##....',
  '.......#nM#........',
  '.......#nM#........',
  '.......#nM#........',
  '.......#nM#........',
  '.......#nM#........',
  '.......#nM#........',
  '.......#gG#........',
  '.......####........',
];

/** Grim Death Scythe — ox=36, oy=10 */
export const WEAPON_SCYTHE: readonly string[] = [
  '.....#########..........',
  '...##uUWWWWWWm##........',
  '..#uUWWmMMMMMMMn#.......',
  '.#uUWmM####nMMMM#.......',
  '.#uUm#......#gGG#.......',
  '..###........#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#nM#.......',
  '.............#gG#.......',
  '.............####.......',
];

/** Ornate Recurve Fantasy Bow with Glowing Nocked Arrow — ox=41, oy=16 */
export const WEAPON_BOW: readonly string[] = [
  '...###..........',
  '..#gGg#.........',
  '.#nM#W#.........',
  '.#nM#.W#........',
  '..#nM#.W#.......',
  '...#nM#.W#......',
  '...#nM#..W#.....',
  '####uUUUUuW###..',
  '#uUUUUUUUUWWuW#.',
  '####uUUUUuW###..',
  '...#nM#..W#.....',
  '...#nM#.W#......',
  '..#nM#.W#.......',
  '.#nM#.W#........',
  '.#nM#W#.........',
  '..#gGg#.........',
  '...###..........',
];

/** Iconic Yuno-style Spired Royal Crown — ox=23, oy=5 */
export const HEADGEAR_CROWN: readonly string[] = [
  '.....##..##.....',
  '.##..#W##W#..##.',
  '.#W#.#W##W#.#W#.',
  '.#W###W##W###W#.',
  '.#WWWWWWWWWWWW#.',
  '.#gGGgWWWWgGGg#.',
  '.##############.',
];

/** Iconic Asta-style Curved Striped Demon Horns — ox=21, oy=6 */
export const HEADGEAR_DEMON_HORNS: readonly string[] = [
  '..##..........##..',
  '.#WW#........#WW#.',
  '.#nW#........#Wn#.',
  '..#WW#......#WW#..',
  '..#nWW#....#WWn#..',
  '...#WW#....#WW#...',
  '....###....###....',
];
