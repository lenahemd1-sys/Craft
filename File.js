(function(){
  var c=document.getElementById('crosshair'),ctx=c.getContext('2d');
  // Dark outline
  ctx.fillStyle='rgba(0,0,0,0.5)';
  ctx.fillRect(6,3,3,9); ctx.fillRect(3,6,9,3);
  // White cross — 1px arms
  ctx.fillStyle='#ffffff';
  ctx.fillRect(7,4,1,7); ctx.fillRect(4,7,7,1);
})();

/* ─────────────── */

(function(){
  // ── Pause icon: 3-bar hamburger (old MCPE menu style) ────────────
  var pc = document.getElementById('pause-icon');
  var px = pc.getContext('2d');
  px.imageSmoothingEnabled = false;
  var bars = [2, 9, 16]; // y positions for 3 bars
  // shadow
  px.fillStyle = 'rgba(0,0,0,0.6)';
  bars.forEach(function(y){ px.fillRect(2,y+1,16,3); });
  // white bars
  px.fillStyle = '#ffffff';
  bars.forEach(function(y){ px.fillRect(2,y,16,3); });

  // ── Chat icon: draw old PE speech bubble immediately, upgrade to real PNG if available ──
  var cc = document.getElementById('chat-icon');
  var cx = cc.getContext('2d');
  cx.imageSmoothingEnabled = false;
  function drawChatBubble() {
    cx.clearRect(0,0,20,20);
    // shadow
    cx.fillStyle='rgba(0,0,0,0.6)';
    cx.fillRect(2,2,16,11); cx.fillRect(2,13,4,3); cx.fillRect(3,15,2,1);
    // white bubble body
    cx.fillStyle='#ffffff';
    cx.fillRect(1,1,16,11);
    // tail (bottom-left)
    cx.fillRect(1,12,4,3); cx.fillRect(2,14,2,1);
    // text lines inside
    cx.fillStyle='rgba(0,0,0,0.5)';
    cx.fillRect(3,4,10,2); cx.fillRect(3,8,7,2);
  }
  drawChatBubble();
  // No CDN fallback — the procedural chat bubble above is the final icon.
})();

/* ─────────────── */

(function(){
  var cv = document.getElementById('inv-dot-icon');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  var dots = [4, 11, 18];
  var y = 10, r = 3;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  dots.forEach(function(x){ ctx.fillRect(x+1, y+1, r, r); });
  ctx.fillStyle = '#ffffff';
  dots.forEach(function(x){ ctx.fillRect(x, y, r, r); });
})();

/* ─────────────── */

(function(){
  var cv  = document.getElementById('joystick-canvas');
  var ctx = cv.getContext('2d');
  // Scale canvas to display size × devicePixelRatio for crisp rendering.
  // Logical coordinate space stays at 70×70 units; context is scaled by
  // (displayPx / logicalUnits) × dpr = (140/70) × dpr = 2×dpr.
  var dpr = window.devicePixelRatio || 1;
  var DISPLAY = 140, LOGICAL = 70;
  cv.width  = Math.round(DISPLAY * dpr);
  cv.height = Math.round(DISPLAY * dpr);
  cv.style.width  = DISPLAY + 'px';
  cv.style.height = DISPLAY + 'px';
  ctx.scale(2 * dpr, 2 * dpr);
  ctx.imageSmoothingEnabled = false;
  var W = LOGICAL, H = LOGICAL;
  var CX = Math.floor(W/2), CY = Math.floor(H/2);
  var MAX_R = 18, NUB_R = 9, BASE_R = 32;
  var nubX = CX, nubY = CY;

  function pixCircle(cx, cy, r, col) {
    ctx.fillStyle = col;
    for (var py = cy-r; py <= cy+r; py++) {
      for (var px = cx-r; px <= cx+r; px++) {
        var dx = px-cx, dy = py-cy;
        if (dx*dx + dy*dy <= r*r) ctx.fillRect(px, py, 1, 1);
      }
    }
  }
  function pixRing(cx, cy, r1, r2, col) {
    ctx.fillStyle = col;
    for (var py = cy-r2; py <= cy+r2; py++) {
      for (var px = cx-r2; px <= cx+r2; px++) {
        var dx = px-cx, dy = py-cy, d2 = dx*dx+dy*dy;
        if (d2 <= r2*r2 && d2 > r1*r1) ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function drawJoystick() {
    ctx.clearRect(0, 0, LOGICAL, LOGICAL);
    pixCircle(CX, CY, BASE_R, 'rgba(60,60,60,0.55)');
    pixRing(CX, CY, BASE_R-4, BASE_R, 'rgba(130,130,130,0.60)');
    pixRing(CX, CY, BASE_R-8, BASE_R-4, 'rgba(30,30,30,0.55)');
    pixCircle(CX, CY, BASE_R-8, 'rgba(80,80,80,0.50)');
    pixCircle(nubX+1, nubY+1, NUB_R, 'rgba(0,0,0,0.40)');
    pixCircle(nubX, nubY, NUB_R, 'rgba(140,140,140,0.92)');
    pixRing(nubX, nubY, NUB_R-4, NUB_R-1, 'rgba(200,200,200,0.75)');
    pixRing(nubX+1, nubY+1, NUB_R-5, NUB_R-2, 'rgba(60,60,60,0.45)');
  }

  drawJoystick();
  window._joyDraw = drawJoystick;
  window._joySetNub = function(x,y){ nubX=x; nubY=y; drawJoystick(); };
  window._joyReset  = function()   { nubX=CX; nubY=CY; drawJoystick(); };
  window._joyCX = CX; window._joyCY = CY; window._joyMAX = MAX_R;
})();

/* ─────────────── */

/* =================================================================
   Craft3D — single-file Three.js (r128) Minecraft-style sandbox
   ================================================================= */

/* ---------- 1. Canvas helpers (crack overlay + grass tuft) ---------- */

function makeCanvas(size = 16) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}
function px(ctx, x, y, color) { ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1); }
function shade(hex, amt) {
  const c = parseInt(hex.slice(1), 16);
  let r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  if (amt > 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
  return `rgb(${r|0},${g|0},${b|0})`;
}

/* ---------- 2. Procedural Block Textures (Craft3D original pixel art) ----------
   All 16x16 block textures are generated at runtime on canvas — no Minecraft
   assets are loaded from any CDN. Each texture is hand-tuned to evoke the
   classic voxel look while being entirely original art.

   Sprinkle `count` random single pixels of the given colors across a 16x16 canvas. */
function _blockNoise(ctx, count, colors, rng) {
  for (let i = 0; i < count; i++) {
    const x = (rng() * 16) | 0, y = (rng() * 16) | 0;
    ctx.fillStyle = colors[(rng() * colors.length) | 0];
    ctx.fillRect(x, y, 1, 1);
  }
}

// === Per-block generators. Each returns a 16x16 HTMLCanvasElement. ===
// All textures are Craft3D original pixel art inspired by classic voxel aesthetics.

// Helper: fill rect array [[x,y,w,h,color],...]
function rects(ctx, data) { data.forEach(([x,y,w,h,col]) => { ctx.fillStyle=col; ctx.fillRect(x,y,w,h); }); }

function texGrassTopProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Grass top — solid base with a few soft organic clumps (not per-pixel static)
  const base='#6BAB2E', light='#7FBF3E', dark='#5A9424';
  ctx.fillStyle=base; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    // Soft clumps of light/dark, several pixels wide — reads as clean at distance
    [1,1,3,2,light],[9,0,3,2,dark],
    [4,4,2,3,dark],[12,3,3,2,light],
    [0,7,2,2,dark],[6,8,3,2,light],[13,7,2,2,dark],
    [3,11,3,2,light],[10,10,2,3,dark],
    [1,14,2,1,dark],[7,13,2,2,light],[13,14,2,1,dark],
  ]);
  return c;
}

function texGrassSideProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Dirt base with a few soft brown patches (not speckled)
  rects(ctx,[
    [0,0,16,16,'#8B6343'],
    [1,7,3,3,'#7A5638'],[7,9,4,3,'#96704C'],[12,6,3,4,'#7A5638'],
    [2,12,3,2,'#96704C'],[9,13,4,2,'#7A5638'],
  ]);
  // Grass cap — solid green band, 4px, with a thin darker seam where it meets dirt
  ctx.fillStyle='#6BAB2E'; ctx.fillRect(0,0,16,4);
  ctx.fillStyle='#7FBF3E'; ctx.fillRect(0,0,16,1);   // top highlight
  ctx.fillStyle='#4A7A20'; ctx.fillRect(0,3,16,1);   // seam shadow into dirt
  // A couple of soft grass tufts hanging just past the seam (organic, not noise)
  ctx.fillStyle='#5A9424';
  ctx.fillRect(2,3,1,1); ctx.fillRect(8,3,1,1); ctx.fillRect(13,3,1,1);
  return c;
}

function texGrassSideSnowedProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  rects(ctx,[
    [0,0,16,16,'#8B6343'],
    [0,4,3,3,'#6A4A2A'],[4,5,3,2,'#A07050'],[8,4,2,3,'#6A4A2A'],
    [0,8,2,3,'#A07050'],[3,7,3,3,'#6A4A2A'],[7,8,3,2,'#A07050'],
    [0,12,3,3,'#6A4A2A'],[4,11,3,3,'#A07050'],
    // Snow cap top 4px
    [0,0,16,4,'#E8F0FF'],
    [0,0,16,1,'#FFFFFF'],
    [0,3,16,1,'#C0CEE0'],
    [3,1,2,1,'#FFFFFF'],[8,1,3,1,'#D0DEF0'],[13,2,2,1,'#FFFFFF'],
  ]);
  return c;
}

function texDirtProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Dirt — mostly flat brown with a few soft low-contrast patches (not tiled noise)
  ctx.fillStyle='#8B6343'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [2,1,3,2,'#7C5738'],[10,2,3,2,'#98704A'],
    [1,7,2,3,'#98704A'],[8,6,3,2,'#7C5738'],[13,8,2,2,'#98704A'],
    [4,11,3,2,'#7C5738'],[11,13,3,2,'#98704A'],
  ]);
  return c;
}

function texStoneProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Minecraft stone — mid-grey with L-shaped crack pair
  ctx.fillStyle='#888888'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    // Subtle base variation
    [0,0,8,8,'#8A8A8A'],[8,8,8,8,'#8A8A8A'],
    [8,0,8,8,'#838383'],[0,8,8,8,'#838383'],
    // Crack set 1 — top-left quadrant
    [3,2,1,5,'#555555'],[3,6,4,1,'#555555'],[6,6,1,3,'#555555'],
    // Crack set 2 — top-right quadrant
    [11,1,1,3,'#555555'],[11,3,4,1,'#555555'],[14,3,1,4,'#555555'],
    // Crack set 3 — bottom-left quadrant
    [1,10,4,1,'#555555'],[4,10,1,4,'#555555'],
    // Crack set 4 — bottom-right quadrant
    [9,9,5,1,'#555555'],[13,9,1,5,'#555555'],
    // Highlights one pixel above/beside cracks (bright)
    [2,2,1,1,'#AAAAAA'],[3,1,1,1,'#AAAAAA'],[10,1,1,1,'#AAAAAA'],[11,0,1,1,'#AAAAAA'],
    [0,10,1,1,'#AAAAAA'],[1,9,1,1,'#AAAAAA'],[8,9,1,1,'#AAAAAA'],[9,8,1,1,'#AAAAAA'],
  ]);
  return c;
}

function texSandProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Minecraft sand — warm tan base with irregular speckled grain (no banding,
  // so it reads as loose grains rather than corrugated cardboard).
  const A='#DDD49A', B='#EBE3A8', C='#C9B864', D='#E0D8A0';
  ctx.fillStyle=A; ctx.fillRect(0,0,16,16);
  // Deterministic pseudo-random speckle scatter (seeded, so texture is stable)
  let seed = 7;
  const rnd = () => { seed = (seed*9301+49297)%233280; return seed/233280; };
  const speckColors = [B,B,C,C,C,D];
  for (let i=0; i<46; i++) {
    const x = Math.floor(rnd()*16), y = Math.floor(rnd()*16);
    const col = speckColors[Math.floor(rnd()*speckColors.length)];
    px(ctx,x,y,col);
  }
  // A few tiny 2px clumps for subtle texture variation
  [[3,2,C],[9,5,B],[13,9,C],[5,11,B],[1,14,C],[12,13,B]].forEach(([x,y,col]) => {
    px(ctx,x,y,col); px(ctx,x+1,y,col);
  });
  return c;
}

function texWaterProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Deep layered water — wave bands with bright foam highlights
  ctx.fillStyle='#3963B7'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [0,0,16,1,'#4878D0'],[0,15,16,1,'#4878D0'],
    // Wave band row 2
    [0,2,7,2,'#5088E0'],[8,2,4,2,'#2B54A8'],[13,2,3,2,'#5088E0'],
    // Wave band row 5
    [0,5,3,2,'#2B54A8'],[4,5,5,2,'#1A428A'],[10,5,4,2,'#2B54A8'],[15,5,1,2,'#1A428A'],
    // Mid bright line
    [0,8,16,1,'#4878D0'],
    // Wave band row 9
    [1,9,6,2,'#5088E0'],[8,9,5,2,'#1A428A'],[14,9,2,2,'#5088E0'],
    // Wave band row 12
    [0,12,4,2,'#2B54A8'],[5,12,6,2,'#5088E0'],[12,12,4,2,'#2B54A8'],
    // Foam highlights (bright 1px lines on wave tops)
    [1,2,5,1,'#78AAFF'],[13,2,2,1,'#78AAFF'],
    [4,5,4,1,'#78AAFF'],
    [2,9,4,1,'#78AAFF'],[10,9,3,1,'#78AAFF'],
    [5,12,5,1,'#78AAFF'],
  ]);
  return c;
}

function texLogTopProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Concentric square annual rings — clean, minimal shading
  rects(ctx,[
    [0,0,16,16,'#5A3818'],   // outer bark
    [1,1,14,14,'#7C5830'],   // ring 1
    [3,3,10,10,'#6E4A22'],   // ring 2
    [5,5,6,6,'#7C5830'],     // ring 3
    [7,7,2,2,'#4A2E10'],     // pith
  ]);
  return c;
}

function texLogSideProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Vertical bark grain — wide clean bands, not thin barcode stripes
  ctx.fillStyle='#6E4A22'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [0,0,3,16,'#5A3818'],
    [6,0,3,16,'#5A3818'],
    [12,0,3,16,'#5A3818'],
    [3,0,1,16,'#7C5830'],[9,0,1,16,'#7C5830'],[15,0,1,16,'#7C5830'],
  ]);
  return c;
}

function texLeavesProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Dense clustered leaf blobs — 5-shade variation
  const A='#3A7012', B='#4E9A1C', C='#2A5A0A', D='#62B828', E='#204808';
  ctx.fillStyle=A; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [0,0,3,3,B],[4,0,2,2,C],[7,0,3,2,B],[11,0,3,3,C],[14,0,2,2,B],
    [0,3,2,3,C],[3,3,4,2,B],[8,3,3,3,C],[12,3,4,3,B],
    [1,6,3,3,B],[5,5,3,3,C],[9,6,3,2,B],[13,6,3,3,C],
    [0,9,3,3,C],[4,8,4,3,B],[9,9,3,3,C],[13,9,3,2,B],
    [1,12,3,3,B],[5,11,3,3,C],[9,12,4,3,B],[13,12,3,3,C],
    [0,14,2,2,C],[3,15,3,1,B],[7,14,3,2,C],[11,15,4,1,B],
    // Bright highlight spots
    [1,0,1,1,D],[8,1,1,1,D],[4,5,1,1,D],[12,7,1,1,D],[6,11,1,1,D],[15,14,1,1,D],
    // Dark shadow spots
    [5,3,1,1,E],[10,0,1,1,E],[2,8,1,1,E],[14,5,1,1,E],[8,13,1,1,E],
  ]);
  // Transparent corners for organic leaf edge
  [[0,0],[15,0],[0,15],[15,15],[7,0],[0,7],[15,8],[8,15]].forEach(([x,y])=>ctx.clearRect(x,y,1,1));
  return c;
}

// === Birch textures ===
function texBirchLogTopProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Birch log top: pale cream/white rings, clean and minimal
  rects(ctx,[
    [0,0,16,16,'#8B7355'],   // outer bark
    [1,1,14,14,'#E8DCC8'],   // ring 1
    [3,3,10,10,'#C8B8A0'],   // ring 2
    [5,5,6,6,'#E0D0B8'],     // ring 3
    [7,7,2,2,'#706050'],     // pith
  ]);
  return c;
}

function texBirchLogSideProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Birch bark: pale cream base with a few clean dark horizontal flecks
  ctx.fillStyle='#D8CEB8'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    // Soft vertical shading, 2 tones only
    [0,0,2,16,'#E8E0D0'],[7,0,2,16,'#E8E0D0'],[13,0,2,16,'#E8E0D0'],
    // Characteristic dark horizontal birch flecks — kept sparse and clean
    [3,2,4,1,'#4A3820'],[10,3,3,1,'#4A3820'],
    [1,6,4,1,'#3A2810'],[9,7,4,1,'#3A2810'],
    [4,10,3,1,'#4A3820'],[11,11,3,1,'#4A3820'],
    [2,14,4,1,'#3A2810'],
  ]);
  return c;
}

function texBirchLeavesProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Birch leaves: lighter, more yellow-green than oak
  const A='#5A9820', B='#72C030', C='#488012', D='#88D840', E='#2E5808';
  ctx.fillStyle=A; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [0,0,3,3,B],[4,0,2,2,C],[7,0,3,2,B],[11,0,3,3,C],[14,0,2,2,B],
    [0,3,2,3,C],[3,3,4,2,B],[8,3,3,3,C],[12,3,4,3,B],
    [1,6,3,3,B],[5,5,3,3,C],[9,6,3,2,B],[13,6,3,3,C],
    [0,9,3,3,C],[4,8,4,3,B],[9,9,3,3,C],[13,9,3,2,B],
    [1,12,3,3,B],[5,11,3,3,C],[9,12,4,3,B],[13,12,3,3,C],
    [0,14,2,2,C],[3,15,3,1,B],[7,14,3,2,C],[11,15,4,1,B],
    [1,0,1,1,D],[8,1,1,1,D],[4,5,1,1,D],[12,7,1,1,D],[6,11,1,1,D],[15,14,1,1,D],
    [5,3,1,1,E],[10,0,1,1,E],[2,8,1,1,E],[14,5,1,1,E],[8,13,1,1,E],
  ]);
  [[0,0],[15,0],[0,15],[15,15],[7,0],[0,7],[15,8],[8,15]].forEach(([x,y])=>ctx.clearRect(x,y,1,1));
  return c;
}

function texGlassProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0,0,16,16);
  ctx.fillStyle='rgba(164,230,255,0.15)'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    // Outer frame border
    [0,0,16,1,'rgba(255,255,255,0.90)'],[0,0,1,16,'rgba(255,255,255,0.90)'],
    [0,15,16,1,'rgba(80,150,200,0.85)'],[15,0,1,16,'rgba(80,150,200,0.85)'],
    // Inner frame
    [1,1,14,1,'rgba(220,245,255,0.55)'],[1,1,1,14,'rgba(220,245,255,0.55)'],
    [1,14,14,1,'rgba(60,120,170,0.50)'],[14,1,1,14,'rgba(60,120,170,0.50)'],
    // Corner glass pane dots
    [1,1,2,2,'rgba(200,240,255,0.60)'],[13,1,2,2,'rgba(200,240,255,0.60)'],
    [1,13,2,2,'rgba(200,240,255,0.60)'],[13,13,2,2,'rgba(200,240,255,0.60)'],
    // Shine streak
    [2,2,4,1,'rgba(255,255,255,0.80)'],[2,3,1,3,'rgba(255,255,255,0.60)'],
    [4,4,2,1,'rgba(255,255,255,0.45)'],
  ]);
  return c;
}

function texPlanksOakProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // 3-plank oak board — clean flat planks with simple divider lines
  ctx.fillStyle='#B8863C'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    // Plank horizontal dividers (single clean line each)
    [0,5,16,1,'#8A5E24'],[0,10,16,1,'#8A5E24'],
    // Subtle vertical grain, one soft line per plank, no barcode stripes
    [6,0,1,5,'#CC9A4C'],
    [3,6,1,4,'#CC9A4C'],[10,6,1,4,'#A06E2C'],
    [8,11,1,5,'#CC9A4C'],
  ]);
  return c;
}

function texSnowProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Clean Minecraft snow — near-white with faint blue tint
  ctx.fillStyle='#E8F0FF'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [0,0,16,1,'#FFFFFF'],[0,0,1,16,'#FFFFFF'],
    [0,15,16,1,'#C0D0E8'],[15,0,1,16,'#C0D0E8'],
    [2,4,3,1,'#FFFFFF'],[7,3,2,1,'#FFFFFF'],[12,5,3,1,'#FFFFFF'],
    [1,8,2,1,'#C8D8F0'],[5,9,4,1,'#FFFFFF'],[11,8,3,1,'#C8D8F0'],
    [4,12,3,1,'#FFFFFF'],[9,13,4,1,'#C8D8F0'],[14,11,2,1,'#FFFFFF'],
    [0,7,1,1,'#D8E8FF'],[7,15,3,1,'#FFFFFF'],
  ]);
  return c;
}

function texGravelProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Rounded pebbles with proper bevel shading
  ctx.fillStyle='#333333'; ctx.fillRect(0,0,16,16);
  [
    [1,1,5,4,'#7A7A7A'],[7,0,4,3,'#909090'],[12,1,4,4,'#6E6E6E'],
    [0,6,3,5,'#959595'],[4,5,5,4,'#6E6E6E'],[10,6,5,4,'#909090'],
    [1,11,4,4,'#6E6E6E'],[6,10,4,5,'#959595'],[11,11,4,4,'#7A7A7A'],
  ].forEach(([x,y,w,h,col]) => {
    ctx.fillStyle=col; ctx.fillRect(x,y,w,h);
    ctx.fillStyle='#B8B8B8'; ctx.fillRect(x,y,w,1); ctx.fillRect(x,y,1,h);
    ctx.fillStyle='#484848'; ctx.fillRect(x,y+h-1,w,1); ctx.fillRect(x+w-1,y,1,h);
    ctx.fillStyle=shade(col, 0.12); ctx.fillRect(x+1,y+1,w-2,h-2);
  });
  return c;
}

function texCoalOreProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.drawImage(texStoneProc(), 0, 0);
  // Coal ore veins — irregular jagged black clusters (not clean rectangles)
  const dark='#0D0D0D', mid='#1A1A1A', hi='#2E2E2E';
  const blob = (x,y) => {
    px(ctx,x,y,dark); px(ctx,x+1,y,dark); px(ctx,x,y+1,dark); px(ctx,x+1,y+1,dark);
    px(ctx,x-1,y,mid); px(ctx,x+2,y,mid); px(ctx,x,y-1,mid); px(ctx,x+1,y+2,mid);
    px(ctx,x-1,y-1,hi);
  };
  blob(3,2); blob(11,2); blob(2,10); blob(12,11);
  px(ctx,5,3,dark); px(ctx,9,1,mid); px(ctx,4,11,dark); px(ctx,14,10,mid);
  return c;
}

function texIronOreProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.drawImage(texStoneProc(), 0, 0);
  // Iron ore — creamy tan/orange blobs
  rects(ctx,[
    [3,2,4,4,'#D0A078'],[10,1,4,4,'#D0A078'],
    [2,9,4,4,'#D0A078'],[11,10,4,3,'#D0A078'],
    [3,2,4,1,'#ECC0A0'],[10,1,4,1,'#ECC0A0'],
    [2,9,4,1,'#ECC0A0'],[11,10,4,1,'#ECC0A0'],
    [6,4,1,1,'#D0A078'],[9,4,1,1,'#D0A078'],
  ]);
  return c;
}

function texDiamondOreProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.drawImage(texStoneProc(), 0, 0);
  // Diamond ore — angular diamond-shaped crystal clusters
  const base='#4BD4CC', hi='#9EFAF4', spark='#E0FFFC';
  const gem = (x,y) => {
    // diamond/rhombus shape via stepped pixels
    px(ctx,x+1,y,hi); px(ctx,x,y+1,base); px(ctx,x+1,y+1,hi); px(ctx,x+2,y+1,base);
    px(ctx,x,y+2,base); px(ctx,x+1,y+2,base); px(ctx,x+2,y+2,base);
    px(ctx,x+1,y+3,base);
  };
  gem(2,1); gem(10,0); gem(1,9); gem(11,10); gem(6,4); gem(13,6);
  px(ctx,4,3,spark); px(ctx,12,1,spark); px(ctx,3,11,spark); px(ctx,13,12,spark);
  return c;
}

function texBedrockProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Very dark mottled rock — near-black with slight variation
  ctx.fillStyle='#2D2D2D'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [1,1,4,3,'#484848'],[7,0,3,2,'#3C3C3C'],[12,1,3,3,'#484848'],
    [0,5,2,3,'#3C3C3C'],[4,4,4,4,'#484848'],[9,4,3,4,'#181818'],[13,5,3,3,'#484848'],
    [1,9,3,3,'#181818'],[5,8,4,3,'#484848'],[10,9,5,3,'#181818'],
    [0,13,4,3,'#3C3C3C'],[5,12,4,3,'#484848'],[10,13,5,3,'#3C3C3C'],
    // Subtle top highlights
    [1,1,4,1,'#585858'],[12,1,3,1,'#585858'],
    [4,4,4,1,'#585858'],[5,8,4,1,'#585858'],[5,12,4,1,'#585858'],
  ]);
  return c;
}

function texBrickProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Light grey mortar background
  ctx.fillStyle='#8A8A8A'; ctx.fillRect(0,0,16,16);
  // Staggered brick rows (4 rows: y=0,4,8,12 — mortar gap at y=3,7,11,15)
  [
    [0,0,7,3,'#AA3C28'],[8,0,8,3,'#963228'],
    [0,4,3,3,'#963228'],[4,4,7,3,'#AA3C28'],[12,4,4,3,'#963228'],
    [0,8,7,3,'#AA3C28'],[8,8,8,3,'#963228'],
    [0,12,3,3,'#963228'],[4,12,7,3,'#AA3C28'],[12,12,4,3,'#963228'],
  ].forEach(([x,y,w,h,col]) => {
    ctx.fillStyle=col; ctx.fillRect(x,y,w,h);
    // Top edge bright highlight
    ctx.fillStyle='#CC5040'; ctx.fillRect(x,y,w,1);
    // Bottom edge dark shadow
    ctx.fillStyle='#6A2018'; ctx.fillRect(x,y+h-1,w,1);
    // Right edge medium shadow
    ctx.fillStyle='#882C1C'; ctx.fillRect(x+w-1,y,1,h);
  });
  return c;
}

function texCobblestoneProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.fillStyle='#4A4A4A'; ctx.fillRect(0,0,16,16);
  [
    [1,1,5,5,'#8C8C8C'],[7,0,5,4,'#7A7A7A'],[12,1,4,5,'#868686'],
    [0,6,4,5,'#767676'],[5,5,5,5,'#8A8A8A'],[11,6,5,5,'#7E7E7E'],
    [1,11,4,5,'#828282'],[6,10,5,5,'#787878'],[12,11,4,5,'#8C8C8C'],
  ].forEach(([x,y,w,h,base]) => {
    ctx.fillStyle=base; ctx.fillRect(x,y,w,h);
    // Inner face variation
    ctx.fillStyle='#9A9A9A'; ctx.fillRect(x+1,y+1,Math.max(w-2,0),Math.max(h-2,0));
    // Bevel highlight
    ctx.fillStyle='#C0C0C0'; ctx.fillRect(x,y,w,1); ctx.fillRect(x,y,1,h);
    // Bevel shadow
    ctx.fillStyle='#333333'; ctx.fillRect(x,y+h-1,w,1); ctx.fillRect(x+w-1,y,1,h);
  });
  return c;
}

function texCobblestoneMossyProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.drawImage(texCobblestoneProc(), 0, 0);
  ctx.fillStyle='rgba(40,120,18,0.52)';
  [[0,0,6,5],[10,5,6,5],[2,11,5,5],[11,0,4,4]].forEach(([x,y,w,h])=>ctx.fillRect(x,y,w,h));
  return c;
}

function texGoldBlockProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Shiny Minecraft gold block — cross-square decorative pattern
  rects(ctx,[
    [0,0,16,16,'#F0B428'],
    // Decorative inset square
    [5,5,6,6,'#FFD040'],
    // Top-left bevel
    [0,0,16,1,'#FFE860'],[0,0,1,16,'#FFE860'],
    // Bottom-right shadow
    [0,15,16,1,'#907010'],[15,0,1,16,'#907010'],
    // Inset square shading
    [5,5,6,1,'#FFF0A0'],[5,5,1,6,'#FFF0A0'],
    [5,10,6,1,'#9A7A10'],[10,5,1,6,'#9A7A10'],
    // Corner accents
    [1,1,2,2,'#FFF0A0'],[13,1,2,2,'#FFF0A0'],
    [1,13,2,2,'#B09020'],[13,13,2,2,'#B09020'],
    // Cross lines dividing face into quadrants
    [7,1,2,14,'rgba(0,0,0,0.10)'],[1,7,14,2,'rgba(0,0,0,0.10)'],
  ]);
  return c;
}

function texIronBlockProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Polished iron — silver with subtle cross pattern
  rects(ctx,[
    [0,0,16,16,'#D8D8D8'],
    [5,5,6,6,'#F0F0F0'],
    [0,0,16,1,'#F8F8F8'],[0,0,1,16,'#F8F8F8'],
    [0,15,16,1,'#909090'],[15,0,1,16,'#909090'],
    [5,5,6,1,'#FFFFFF'],[5,5,1,6,'#FFFFFF'],
    [5,10,6,1,'#A8A8A8'],[10,5,1,6,'#A8A8A8'],
    [1,1,2,2,'#FFFFFF'],[13,1,2,2,'#FFFFFF'],
    [1,13,2,2,'#B0B0B0'],[13,13,2,2,'#B0B0B0'],
    [7,1,2,14,'rgba(0,0,0,0.08)'],[1,7,14,2,'rgba(0,0,0,0.08)'],
  ]);
  return c;
}

function texDiamondBlockProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Cyan diamond block with sparkle accents
  rects(ctx,[
    [0,0,16,16,'#38C8C0'],
    [5,5,6,6,'#58E8E0'],
    [0,0,16,1,'#72EEE8'],[0,0,1,16,'#72EEE8'],
    [0,15,16,1,'#1A8880'],[15,0,1,16,'#1A8880'],
    [5,5,6,1,'#92F8F4'],[5,5,1,6,'#92F8F4'],
    [5,10,6,1,'#1A8880'],[10,5,1,6,'#1A8880'],
    [1,1,2,2,'#92F8F4'],[13,1,2,2,'#92F8F4'],
    [1,13,2,2,'#259090'],[13,13,2,2,'#259090'],
    [7,1,2,14,'rgba(0,0,0,0.08)'],[1,7,14,2,'rgba(0,0,0,0.08)'],
    // Diamond cross sparkles
    [7,0,2,1,'#C8FFF8'],[7,15,2,1,'#C8FFF8'],
    [0,7,1,2,'#C8FFF8'],[15,7,1,2,'#C8FFF8'],
    [7,0,1,1,'#FFFFFF'],[0,7,1,1,'#FFFFFF'],
  ]);
  return c;
}

function texBookshelfProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xB00C);
  // Top + bottom oak plank rows
  ctx.fillStyle = '#B8873C'; ctx.fillRect(0, 0, 16, 3); ctx.fillRect(0, 13, 16, 3);
  ctx.fillStyle = '#D4A050'; ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 13, 16, 1);
  ctx.fillStyle = '#7A4E18'; ctx.fillRect(0, 2, 16, 1); ctx.fillRect(0, 15, 16, 1);
  // Vibrant book spines with extra colors
  const bookColors = ['#B83030','#3060B8','#308040','#C0B020','#A030A0','#5030B8','#B86020','#208080','#C04040','#4080C0'];
  let x = 0;
  while (x < 16) {
    const w = 1 + ((rng() * 3) | 0);
    if (x + w > 16) break;
    const color = bookColors[(rng() * bookColors.length) | 0];
    ctx.fillStyle = color; ctx.fillRect(x, 3, w, 10);
    ctx.fillStyle = shade(color, 0.30); ctx.fillRect(x, 3, w, 1);   // top highlight
    ctx.fillStyle = shade(color, 0.12); ctx.fillRect(x, 4, 1, 8);   // left highlight
    ctx.fillStyle = shade(color, -0.35); ctx.fillRect(x, 12, w, 1); // bottom shadow
    x += w;
    if (rng() < 0.35 && x < 16) { ctx.fillStyle='#2A1A0A'; ctx.fillRect(x,3,1,10); x += 1; }
  }
  return c;
}

function texTntTopProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0x777A);
  ctx.fillStyle = '#B02828'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 28, ['#8A1A1F','#CC3030','#902020'], rng);
  // Fuse hole — concentric dark circles
  rects(ctx,[
    [5,5,6,6,'#2A2A2A'],[6,6,4,4,'#161616'],[7,7,2,2,'#080808'],
    [7,4,2,1,'#FFB000'],[7,5,1,1,'#FF8000'],  // fuse spark
  ]);
  return c;
}

function texTntSideProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0x7778);
  ctx.fillStyle = '#B02828'; ctx.fillRect(0, 0, 16, 5);
  _blockNoise(ctx, 14, ['#8A1A1F','#CC3030'], rng);
  // White label band
  ctx.fillStyle = '#F2F2F2'; ctx.fillRect(0, 5, 16, 6);
  ctx.fillStyle = '#D8D8D8'; ctx.fillRect(0, 10, 16, 1);
  // "TNT" in black pixel font
  ctx.fillStyle = '#1A1A1A';
  ctx.fillRect(2,7,3,1); ctx.fillRect(3,7,1,3);          // T
  ctx.fillRect(6,7,1,3); ctx.fillRect(8,7,1,3);          // N sides
  ctx.fillRect(6,7,1,1); ctx.fillRect(7,8,1,1); ctx.fillRect(8,9,1,1); // N diagonal
  ctx.fillRect(10,7,3,1); ctx.fillRect(11,7,1,3);        // T
  ctx.fillStyle = '#B02828'; ctx.fillRect(0, 11, 16, 5);
  _blockNoise(ctx, 14, ['#8A1A1F','#CC3030'], rng);
  return c;
}

function texTntBottomProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0x7779);
  ctx.fillStyle = '#801820'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 28, ['#5A1015','#902A2F','#6A1820'], rng);
  return c;
}

function texSpongeProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0x5C60);
  ctx.fillStyle = '#D6C850'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 40, ['#C0B040','#E8D870','#A89830','#BCA838'], rng);
  // Holes — rounded dark inset spots
  [[2,3],[5,2],[9,4],[13,3],[3,7],[7,8],[11,7],[14,9],[4,12],[8,12],[12,13]].forEach(([x,y]) => {
    ctx.fillStyle='#7A6A20'; ctx.fillRect(x,y,2,2);
    ctx.fillStyle='#5A4A10'; ctx.fillRect(x,y,1,1);
    ctx.fillStyle='#9A8A30'; ctx.fillRect(x+1,y+2,1,1); // shadow
  });
  return c;
}

function texTorchProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Stick: x=7..8, y=6..15
  rects(ctx,[
    [7,6,2,10,'#8B6914'],
    [7,6,1,10,'#A88040'],  // left highlight
    [8,6,1,10,'#5A3F20'],  // right shadow
    // Flame body (orange)
    [7,3,2,3,'#FF8800'],[6,4,1,2,'#FF8800'],[9,4,1,2,'#FF8800'],
    // Flame inner (yellow)
    [7,4,2,2,'#FFCC00'],[7,5,1,1,'#FFCC00'],
    // Flame core (white-hot center)
    [7,4,1,1,'#FFFFFF'],
    // Spark pixel above
    [8,2,1,1,'#FFD040'],
  ]);
  return c;
}

function texLadderProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Two vertical rails + horizontal rungs
  ctx.fillStyle='#8B6914';
  ctx.fillRect(3,0,2,16); ctx.fillRect(11,0,2,16);
  for (let y=1; y<16; y+=4) ctx.fillRect(3,y,10,2);
  // Highlights
  ctx.fillStyle='#A88040';
  ctx.fillRect(3,0,1,16);
  for (let y=1; y<16; y+=4) ctx.fillRect(3,y,10,1);
  ctx.fillRect(11,0,1,16);
  // Shadows
  ctx.fillStyle='#5A3F20';
  ctx.fillRect(4,0,1,16); ctx.fillRect(12,0,1,16);
  for (let y=2; y<16; y+=4) ctx.fillRect(3,y,10,1);
  return c;
}

// Wool — soft mottled tufted look (not a rigid crosshatch grid)
function texWoolProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.fillStyle = '#EBEBEB'; ctx.fillRect(0,0,16,16);
  rects(ctx,[
    [1,1,3,2,'#DCDCDC'],[8,0,3,2,'#F5F5F5'],[13,2,2,2,'#DCDCDC'],
    [4,4,3,2,'#F5F5F5'],[10,5,3,2,'#DCDCDC'],[0,7,2,2,'#F5F5F5'],
    [6,8,3,2,'#DCDCDC'],[13,9,2,2,'#F5F5F5'],[2,11,3,2,'#DCDCDC'],
    [9,12,3,2,'#F5F5F5'],[4,14,3,1,'#DCDCDC'],[12,14,2,2,'#F5F5F5'],
  ]);
  return c;
}
// Bed top — top-down view: white pillow at one end, red blanket, brown wood border
function texBedTopProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.fillStyle = '#9B5924'; ctx.fillRect(0,0,16,16);   // wood border
  ctx.fillStyle = '#C03030'; ctx.fillRect(1,4,14,11);   // red blanket
  ctx.fillStyle = '#F5F5F5'; ctx.fillRect(1,1,14,3);    // white pillow
  ctx.fillStyle = '#DDDDDD'; ctx.fillRect(2,1,12,1);    // pillow highlight
  ctx.fillStyle = '#CCCCCC'; ctx.fillRect(1,3,14,1);    // pillow shadow edge
  ctx.fillStyle = '#901818'; ctx.fillRect(1,6,14,1);    // blanket seam
  ctx.fillStyle = '#7A4010'; ctx.fillRect(1,4,1,11); ctx.fillRect(14,4,1,11); ctx.fillRect(1,14,14,1); // frame inner shadow
  return c;
}
// Bed side — headboard/footboard end view: brown frame, pillow edge, red mattress, wood legs
function texBedSideProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.fillStyle = '#9B5924'; ctx.fillRect(0,0,16,16);   // all-brown base (frame)
  ctx.fillStyle = '#C03030'; ctx.fillRect(1,4,14,7);    // red mattress/blanket side
  ctx.fillStyle = '#F5F5F5'; ctx.fillRect(1,1,14,3);    // white pillow
  ctx.fillStyle = '#DDDDDD'; ctx.fillRect(2,1,12,1);
  ctx.fillStyle = '#7A4010'; ctx.fillRect(0,4,16,1);    // mattress/frame seam
  ctx.fillStyle = '#7A4010'; ctx.fillRect(0,11,16,1);   // frame/leg seam
  ctx.fillStyle = '#6B3410'; ctx.fillRect(2,12,3,3); ctx.fillRect(11,12,3,3); // legs
  return c;
}

// Door — vertical wood-plank panel with raised panel detailing and a brass knob.
function texDoorProc() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  // Base wood + outer frame
  ctx.fillStyle = '#6E4420'; ctx.fillRect(0,0,16,16);
  ctx.fillStyle = '#8B5A2B'; ctx.fillRect(1,1,14,14);

  // Wood grain streaks
  ctx.fillStyle = '#7A4B22';
  ctx.fillRect(2,1,1,14); ctx.fillRect(6,1,1,14); ctx.fillRect(10,1,1,14);

  // Two raised recessed panels (classic 2-panel door look)
  const panelInset = (px, py, pw, ph) => {
    ctx.fillStyle = '#5E3A1A'; ctx.fillRect(px, py, pw, ph);           // recess shadow
    ctx.fillStyle = '#9C6A34'; ctx.fillRect(px+1, py+1, pw-2, ph-2);   // raised face
    ctx.fillStyle = '#B07E42'; ctx.fillRect(px+1, py+1, pw-2, 1);      // top highlight
    ctx.fillStyle = '#B07E42'; ctx.fillRect(px+1, py+1, 1, ph-2);      // left highlight
  };
  panelInset(2, 2, 12, 5);
  panelInset(2, 9, 12, 5);

  // Brass knob (right side, mid-height)
  ctx.fillStyle = '#5E3A1A'; ctx.fillRect(11,7,3,3);       // socket shadow
  ctx.fillStyle = '#F2C230'; ctx.fillRect(12,7,2,2);       // knob
  ctx.fillStyle = '#FFE787'; ctx.fillRect(12,7,1,1);       // knob shine
  ctx.fillStyle = '#B88A10'; ctx.fillRect(12,8,2,1);       // knob shade

  // Outer frame shading for depth
  ctx.fillStyle = '#4E2F14'; ctx.fillRect(0,0,16,1); ctx.fillRect(0,0,1,16);
  ctx.fillStyle = '#A06B36'; ctx.fillRect(0,15,16,1); ctx.fillRect(15,0,1,16);
  return c;
}

const _BLOCK_TEX_GENERATORS = {
  grass_top:           texGrassTopProc,
  grass_side:          texGrassSideProc,
  grass_side_snowed:   texGrassSideSnowedProc,
  dirt:                texDirtProc,
  stone:               texStoneProc,
  sand:                texSandProc,
  water_still:         texWaterProc,
  log_oak_top:         texLogTopProc,
  log_oak:             texLogSideProc,
  leaves_oak:          texLeavesProc,
  log_birch_top:       texBirchLogTopProc,
  log_birch:           texBirchLogSideProc,
  leaves_birch:        texBirchLeavesProc,
  glass:               texGlassProc,
  planks_oak:          texPlanksOakProc,
  snow:                texSnowProc,
  gravel:              texGravelProc,
  coal_ore:            texCoalOreProc,
  iron_ore:            texIronOreProc,
  diamond_ore:         texDiamondOreProc,
  bedrock:             texBedrockProc,
  brick:               texBrickProc,
  cobblestone:         texCobblestoneProc,
  cobblestone_mossy:   texCobblestoneMossyProc,
  gold_block:          texGoldBlockProc,
  iron_block:          texIronBlockProc,
  diamond_block:       texDiamondBlockProc,
  bookshelf:           texBookshelfProc,
  tnt_top:             texTntTopProc,
  tnt_side:            texTntSideProc,
  tnt_bottom:          texTntBottomProc,
  sponge:              texSpongeProc,
  torch_on:            texTorchProc,
  ladder:              texLadderProc,
  wool:                texWoolProc,
  bed_top:             texBedTopProc,
  bed_side:            texBedSideProc,
  door:                texDoorProc,
};

// loadTex: returns a synchronous THREE.CanvasTexture built from a procedural
// canvas (no network fetch). Interface matches the original so the rest of
// the texture table (`T = {...}`) keeps working unchanged.
function loadTex(name) {
  const gen = _BLOCK_TEX_GENERATORS[name];
  let canvas;
  if (gen) {
    canvas = gen();
  } else {
    // Unknown texture: dark gray placeholder + magenta speckle for visibility
    canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#404040'; ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#ff00ff'; ctx.fillRect(7, 7, 2, 2);
    console.warn('[Craft3D] No procedural texture for:', name);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  // Refresh hotbar icons on next tick (after T = {...} is fully populated)
  setTimeout(() => { if (typeof refreshHotbarIcons === 'function') refreshHotbarIcons(); }, 0);
  return t;
}


// Tall grass tuft — lush blades drawn on a 32x32 canvas.
function texGrassTuft() {
  const S = 32;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);
  const baseGreens = ['#2a5e14','#336e18','#3a7a1e'];
  const midGreens  = ['#4a9028','#55a030','#4e8f28'];
  const tipGreens  = ['#70c040','#7dd44a','#88d855'];
  const bladeCount = 7 + ((Math.random() * 4) | 0);
  for (let b = 0; b < bladeCount; b++) {
    const bx   = 3 + b * (26 / bladeCount) + (Math.random() * 2 - 1);
    const bh   = 14 + ((Math.random() * 12) | 0);
    const tilt = (Math.random() * 2 - 1) * 2.5;
    const wide = Math.random() < 0.55;
    for (let h = 0; h < bh; h++) {
      const frac = h / bh;
      const ox   = bx + (frac * frac) * tilt;
      const py   = S - 1 - h;
      let col;
      if (frac < 0.35)      col = baseGreens[(Math.random() * baseGreens.length)|0];
      else if (frac < 0.75) col = midGreens [(Math.random() * midGreens.length) |0];
      else                  col = tipGreens [(Math.random() * tipGreens.length)  |0];
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(ox), py, (wide && frac < 0.6) ? 2 : 1, 1);
    }
    ctx.fillStyle = tipGreens[0];
    ctx.fillRect(Math.round(bx + tilt), S - bh - 1, 1, 1);
  }
  return c;
}

// Procedural crack overlay texture for breaking animation.
// `stage` is 0..9 — 0 = no cracks, 9 = almost shattered.
// Drawn as black crack lines on transparent background.
function texCracks(stage) {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  if (stage <= 0) return c;
  // Deterministic-ish crack pattern that grows with stage
  // Use a seeded approach so cracks accumulate rather than jump around
  const rng = mulberry32(42);
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.lineWidth = 1;
  // Number of crack lines grows with stage
  const lineCount = Math.min(stage * 2, 18);
  for (let i = 0; i < lineCount; i++) {
    let x = 8 + (rng() - 0.5) * 12;
    let y = 8 + (rng() - 0.5) * 12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const segments = 2 + Math.floor(rng() * 3);
    for (let s = 0; s < segments; s++) {
      x += (rng() - 0.5) * 8;
      y += (rng() - 0.5) * 8;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Add some shattered pixels at higher stages
  if (stage >= 5) {
    const dotCount = (stage - 4) * 8;
    for (let i = 0; i < dotCount; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(Math.floor(rng() * 16), Math.floor(rng() * 16), 1, 1);
    }
  }
  return c;
}

// Tiny seeded PRNG so crack textures are deterministic per stage
function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- 3. Build THREE.Texture from canvas (used for crack overlays + grass tufts) ---------- */
function toTexture(canvas, repeat = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

// Classic Minecraft PE 1.12.2 textures — loaded from jsDelivr CDN.
const T = {
  grassTop:  loadTex('grass_top'),
  grassSide: loadTex('grass_side'),
  dirt:      loadTex('dirt'),
  stone:     loadTex('stone'),
  sand:      loadTex('sand'),
  water:     loadTex('water_still'),
  logTop:    loadTex('log_oak_top'),
  logSide:   loadTex('log_oak'),
  leaves:    loadTex('leaves_oak'),
  birchLogTop:  loadTex('log_birch_top'),
  birchLogSide: loadTex('log_birch'),
  birchLeaves:  loadTex('leaves_birch'),
  grassTuft: toTexture(texGrassTuft()),   // kept procedural — used for billboard grass sprites
  glass:     loadTex('glass'),
  oakPlanks: loadTex('planks_oak'),
  snow:      loadTex('snow'),
  snowSide:  loadTex('grass_side_snowed'), // snowy grass side (dirt+snow cap)
  gravel:    loadTex('gravel'),
  coalOre:   loadTex('coal_ore'),
  ironOre:   loadTex('iron_ore'),
  diamondOre: loadTex('diamond_ore'),
  bedrock:   loadTex('bedrock'),
  brick:     loadTex('brick'),
  cobble:    loadTex('cobblestone'),
  goldBlock: loadTex('gold_block'),
  ironBlock: loadTex('iron_block'),
  diamondBlock: loadTex('diamond_block'),
  bookshelf: loadTex('bookshelf'),
  booksTop:  loadTex('planks_oak'),
  tntTop:    loadTex('tnt_top'),
  tntSide:   loadTex('tnt_side'),
  tntBottom: loadTex('tnt_bottom'),
  sponge:    loadTex('sponge'),
  mossy:     loadTex('cobblestone_mossy'),
  torch:     loadTex('torch_on'),
  ladder:    loadTex('ladder'),
  wool:      loadTex('wool'),
  bedTop:    loadTex('bed_top'),
  bedSide:   loadTex('bed_side'),
  door:      loadTex('door'),
};

// Wrap a texture in a MeshLambertMaterial. `opts` for transparency etc.
function mat(tex, opts = {}) {
  return new THREE.MeshLambertMaterial(Object.assign({ map: tex }, opts));
}

/* ---------- 4. Per-block material sets. Order: [+X, -X, +Y(top), -Y(bottom), +Z, -Z] ---------- */
const BLOCKS = {
  // grass_block_top & oak_leaves are grayscale in Minecraft's raw assets.
  // Set material.color to simulate the default Plains biome tint (multiplied with texture).
  grass:  { name:'Grass',  mats:[ mat(T.grassSide), mat(T.grassSide), mat(T.grassTop, { color:0x79C05A }), mat(T.dirt), mat(T.grassSide), mat(T.grassSide) ] },
  dirt:   { name:'Dirt',   mats:[ mat(T.dirt), mat(T.dirt), mat(T.dirt), mat(T.dirt), mat(T.dirt), mat(T.dirt) ] },
  stone:  { name:'Stone',  mats:[ mat(T.stone), mat(T.stone), mat(T.stone), mat(T.stone), mat(T.stone), mat(T.stone) ] },
  sand:   { name:'Sand',   mats:[ mat(T.sand), mat(T.sand), mat(T.sand), mat(T.sand), mat(T.sand), mat(T.sand) ] },
  log:       { name:'Log',         mats:[ mat(T.logSide), mat(T.logSide), mat(T.logTop), mat(T.logTop), mat(T.logSide), mat(T.logSide) ] },
  leaves:    { name:'Leaves',      mats:[ mat(T.leaves, { transparent:true, alphaTest:0.5, side:THREE.DoubleSide, color:0x48B518 }) ] },
  birchLog:  { name:'Birch Log',   mats:[ mat(T.birchLogSide), mat(T.birchLogSide), mat(T.birchLogTop), mat(T.birchLogTop), mat(T.birchLogSide), mat(T.birchLogSide) ] },
  birchLeaves:{ name:'Birch Leaves', mats:[ mat(T.birchLeaves, { transparent:true, alphaTest:0.5, side:THREE.DoubleSide, color:0x80A755 }) ] },
  water:  { name:'Water',  mats:[ mat(T.water, { transparent:true, opacity:0.7, depthWrite:false, color:0x3F76E4 }) ] },
  glass:  { name:'Glass',  mats:[ mat(T.glass, { transparent:true, opacity:0.55, depthWrite:false, side:THREE.DoubleSide }) ] },
  oak:    { name:'Oak',    mats:[ mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks) ] },
  snow:   { name:'Snow',   mats:[ mat(T.snowSide), mat(T.snowSide), mat(T.snow), mat(T.dirt), mat(T.snowSide), mat(T.snowSide) ] },
  gravel:   { name:'Gravel',   mats:[ mat(T.gravel),  mat(T.gravel),  mat(T.gravel),  mat(T.gravel),  mat(T.gravel),  mat(T.gravel)  ] },
  coalOre:  { name:'Coal Ore', mats:[ mat(T.coalOre), mat(T.coalOre), mat(T.coalOre), mat(T.coalOre), mat(T.coalOre), mat(T.coalOre) ] },
  ironOre:  { name:'Iron Ore', mats:[ mat(T.ironOre), mat(T.ironOre), mat(T.ironOre), mat(T.ironOre), mat(T.ironOre), mat(T.ironOre) ] },
  diamondOre:{ name:'Diamond Ore', mats:[ mat(T.diamondOre), mat(T.diamondOre), mat(T.diamondOre), mat(T.diamondOre), mat(T.diamondOre), mat(T.diamondOre) ] },
  bedrock:  { name:'Bedrock',  mats:[ mat(T.bedrock), mat(T.bedrock), mat(T.bedrock), mat(T.bedrock), mat(T.bedrock), mat(T.bedrock) ] },
  brick:       { name:'Brick',       mats:[ mat(T.brick),       mat(T.brick),       mat(T.brick),       mat(T.brick),       mat(T.brick),       mat(T.brick)       ] },
  cobble:      { name:'Cobblestone', mats:[ mat(T.cobble),      mat(T.cobble),      mat(T.cobble),      mat(T.cobble),      mat(T.cobble),      mat(T.cobble)      ] },
  mossy:       { name:'Mossy Stone', mats:[ mat(T.mossy),       mat(T.mossy),       mat(T.mossy),       mat(T.mossy),       mat(T.mossy),       mat(T.mossy)       ] },
  goldBlock:   { name:'Gold Block',  mats:[ mat(T.goldBlock),   mat(T.goldBlock),   mat(T.goldBlock),   mat(T.goldBlock),   mat(T.goldBlock),   mat(T.goldBlock)   ] },
  ironBlock:   { name:'Iron Block',  mats:[ mat(T.ironBlock),   mat(T.ironBlock),   mat(T.ironBlock),   mat(T.ironBlock),   mat(T.ironBlock),   mat(T.ironBlock)   ] },
  diamondBlock:{ name:'Diamond',     mats:[ mat(T.diamondBlock),mat(T.diamondBlock),mat(T.diamondBlock),mat(T.diamondBlock),mat(T.diamondBlock),mat(T.diamondBlock)] },
  bookshelf:   { name:'Bookshelf',   mats:[ mat(T.bookshelf),   mat(T.bookshelf),   mat(T.booksTop),    mat(T.booksTop),    mat(T.bookshelf),   mat(T.bookshelf)   ] },
  tnt:         { name:'TNT',         mats:[ mat(T.tntSide),     mat(T.tntSide),     mat(T.tntTop),      mat(T.tntBottom),   mat(T.tntSide),     mat(T.tntSide)     ] },
  sponge:      { name:'Sponge',      mats:[ mat(T.sponge),      mat(T.sponge),      mat(T.sponge),      mat(T.sponge),      mat(T.sponge),      mat(T.sponge)      ] },
  torch:       { name:'Torch',       mats:[ mat(T.torch, { transparent:true, alphaTest:0.1, side:THREE.DoubleSide }) ] },
  ladder:      { name:'Ladder',      mats:[ mat(T.ladder, { transparent:true, alphaTest:0.5, side:THREE.DoubleSide }) ] },
  wool:        { name:'Wool',        mats:[ mat(T.wool),    mat(T.wool),    mat(T.wool),    mat(T.wool),    mat(T.wool),    mat(T.wool)    ] },
  bed:         { name:'Bed',         mats:[ mat(T.bedSide), mat(T.bedSide), mat(T.bedTop),  mat(T.bedSide), mat(T.bedSide), mat(T.bedSide) ] },
  door:        { name:'Door',        mats:[ mat(T.door, { side:THREE.DoubleSide }) ] },
  slab:        { name:'Wood Slab',   mats:[ mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks) ] },
  fence:       { name:'Fence',       mats:[ mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks), mat(T.oakPlanks) ] },
};
// Procedural meat texture — Minecraft raw beef style
// Raw beef — pale pink/red, glossy, no searing. Distinct from cooked below.
function texRawMeat() {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const ctx = c.getContext('2d');
  ctx.clearRect(0,0,16,16);
  const px = (x,y,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,1,1); };

  const PINK    = '#e8837a';
  const DKPINK  = '#c8564d';
  const LTPINK  = '#f5a89e';
  const FAT     = '#f7e8d4';
  const FATSH   = '#e0cfa8';
  const BONE    = '#f0ead2';
  const BONSH   = '#ccc2a0';
  const OUTLINE = '#8a3830';
  const SHINE   = '#ffd0c8'; // wet/glossy raw-meat highlight

  const outline = [
    [3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],
    [2,2],[10,2],
    [1,3],[11,3],
    [1,4],[11,4],
    [1,5],[11,5],
    [1,6],[11,6],
    [2,7],[10,7],
    [2,8],[10,8],
    [2,9],[9,9],
    [3,10],[4,10],[5,10],[6,10],[7,10],[8,10],
    [3,11],[7,11],
    [4,12],[6,12],
    [5,13],
  ];
  outline.forEach(([x,y]) => px(x,y,OUTLINE));

  // Base fill — pale raw pink, no browning
  for (let y=2;y<=9;y++) for (let x=2;x<=10;x++) px(x,y,PINK);
  px(2,2,OUTLINE); px(10,2,OUTLINE); px(1,3,OUTLINE); px(11,3,OUTLINE);
  [[2,2],[3,2],[2,3]].forEach(([x,y])=>px(x,y,PINK));
  [[9,2],[10,2],[10,3]].forEach(([x,y])=>px(x,y,PINK));

  // Fat cap — creamy pale, larger/softer than cooked (raw fat hasn't rendered down)
  [2,3,4,5,6,7,8,9,10].forEach(x => px(x,2,FAT));
  [3,4,5,6,7,8,9].forEach(x => px(x,1,FAT));
  px(2,3,FAT); px(2,4,FAT); px(2,5,FAT); px(2,6,FAT);
  px(9,3,FATSH); px(9,8,FATSH); px(3,9,FATSH);

  // Marbling — thin pale streaks through the raw flesh
  const marble = [ [4,4],[5,4],[7,5],[8,5],[3,6],[6,7],[7,7],[5,5] ];
  marble.forEach(([x,y]) => px(x,y,FAT));

  // Wet glossy highlight (raw meat sheen) — cooked meat won't have this
  px(4,3,SHINE); px(5,3,SHINE); px(3,5,SHINE); px(6,4,SHINE);

  // Shadow edge
  [3,4,5,6,7,8,9].forEach(x => px(x,9,DKPINK));
  [7,8,9].forEach(y => px(10,y,DKPINK));

  // Bone handle
  px(4,10,BONE); px(5,10,BONE); px(6,10,BONE); px(7,10,BONE);
  px(4,11,BONE); px(5,11,BONE); px(6,11,BONE); px(7,11,BONE);
  px(5,12,BONE); px(6,12,BONE);
  px(5,13,BONE);
  px(7,12,BONSH); px(7,11,BONSH); px(6,13,BONSH);

  return c;
}

// Cooked beef — browned/seared with grill marks, no raw sheen.
function texCookedMeat() {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const ctx = c.getContext('2d');
  ctx.clearRect(0,0,16,16);
  const px = (x,y,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,1,1); };

  const BROWN   = '#8a4a24';
  const DKBROWN = '#5e3016';
  const LTBROWN = '#a8622f';
  const SEAR    = '#3a1c0c'; // char / grill marks
  const FAT     = '#e8c98a';
  const FATSH   = '#c9a866';
  const BONE    = '#e8dcb8';
  const BONSH   = '#b8a878';
  const OUTLINE = '#3a1c0c';

  const outline = [
    [3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],
    [2,2],[10,2],
    [1,3],[11,3],
    [1,4],[11,4],
    [1,5],[11,5],
    [1,6],[11,6],
    [2,7],[10,7],
    [2,8],[10,8],
    [2,9],[9,9],
    [3,10],[4,10],[5,10],[6,10],[7,10],[8,10],
    [3,11],[7,11],
    [4,12],[6,12],
    [5,13],
  ];
  outline.forEach(([x,y]) => px(x,y,OUTLINE));

  // Base fill — seared brown
  for (let y=2;y<=9;y++) for (let x=2;x<=10;x++) px(x,y,BROWN);
  px(2,2,OUTLINE); px(10,2,OUTLINE); px(1,3,OUTLINE); px(11,3,OUTLINE);
  [[2,2],[3,2],[2,3]].forEach(([x,y])=>px(x,y,BROWN));
  [[9,2],[10,2],[10,3]].forEach(([x,y])=>px(x,y,BROWN));

  // Fat cap — rendered golden, thinner than raw
  [3,4,5,6,7,8,9].forEach(x => px(x,2,FAT));
  [4,5,6,7,8].forEach(x => px(x,1,FAT));
  px(2,3,FATSH); px(2,4,FAT);

  // Grill sear marks — diagonal char stripes, the signature cooked-meat tell
  const grill = [
    [3,3],[4,4],[5,5],[6,6],[7,7],
    [4,3],[5,4],[6,5],[7,6],[8,7],
    [8,4],[9,5],
    [3,7],[4,8],
    [6,8],[7,8],
  ];
  grill.forEach(([x,y]) => px(x,y,SEAR));

  // Lighter browned highlights between sear marks
  [[5,3],[8,3],[4,6],[8,6],[3,9],[9,7]].forEach(([x,y]) => px(x,y,LTBROWN));

  // Shadow edge
  [3,4,5,6,7,8,9].forEach(x => px(x,9,DKBROWN));
  [7,8,9].forEach(y => px(10,y,DKBROWN));

  // Bone handle — slightly toasted colour vs raw's clean white bone
  px(4,10,BONE); px(5,10,BONE); px(6,10,BONE); px(7,10,BONE);
  px(4,11,BONE); px(5,11,BONE); px(6,11,BONE); px(7,11,BONE);
  px(5,12,BONE); px(6,12,BONE);
  px(5,13,BONE);
  px(7,12,BONSH); px(7,11,BONSH); px(6,13,BONSH);

  return c;
}

const T_rawMeat = toTexture(texRawMeat());
const T_cookedMeat = toTexture(texCookedMeat());
BLOCKS.meat     = { name:'Cooked Beef', mats:[ mat(T_cookedMeat, { transparent:true, alphaTest:0.1 }), mat(T_cookedMeat, { transparent:true, alphaTest:0.1 }), mat(T_cookedMeat, { transparent:true, alphaTest:0.1 }), mat(T_cookedMeat, { transparent:true, alphaTest:0.1 }), mat(T_cookedMeat, { transparent:true, alphaTest:0.1 }), mat(T_cookedMeat, { transparent:true, alphaTest:0.1 }) ] };
BLOCKS.raw_meat = { name:'Raw Beef',    mats:[ mat(T_rawMeat, { transparent:true, alphaTest:0.1 }), mat(T_rawMeat, { transparent:true, alphaTest:0.1 }), mat(T_rawMeat, { transparent:true, alphaTest:0.1 }), mat(T_rawMeat, { transparent:true, alphaTest:0.1 }), mat(T_rawMeat, { transparent:true, alphaTest:0.1 }), mat(T_rawMeat, { transparent:true, alphaTest:0.1 }) ] };

// Apple item — procedural pixel-art apple (Craft3D original, NOT a Minecraft asset).
// Hand-drawn red apple with stem, leaf, highlight, and shadow.
function texAppleProc() {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const ctx = c.getContext('2d');
  ctx.clearRect(0,0,16,16);
  const px = (x,y,col) => { ctx.fillStyle=col; ctx.fillRect(x,y,1,1); };
  // Palette
  const RED    = '#c62828';
  const RED_DK = '#8a1818';
  const RED_LT = '#e84848';
  const RED_HL = '#ff8080';
  const STEM   = '#5a3a1a';
  const STEM_DK= '#3a2410';
  const LEAF   = '#3a8a2a';
  const LEAF_LT= '#5cb030';
  const SEED   = '#7a4810';
  // Apple body — rounded shape, centered around (7, 10), spanning y=5..14
  // Outline (dark)
  const outline = [
    [4,5],[5,5],[6,5],[7,5],[8,5],[9,5],
    [3,6],[10,6],
    [2,7],[11,7],
    [2,8],[11,8],
    [2,9],[11,9],
    [2,10],[11,10],
    [3,11],[10,11],
    [3,12],[10,12],
    [4,13],[9,13],
    [5,14],[6,14],[7,14],[8,14],
  ];
  outline.forEach(([x,y]) => px(x,y,RED_DK));
  // Fill body
  for (let y=6;y<=13;y++) {
    for (let x=3;x<=10;x++) {
      // skip outline ring
      const isOutline = outline.some(([ox,oy]) => ox===x && oy===y);
      if (!isOutline) px(x,y,RED);
    }
  }
  // Bottom shadow (darker red on bottom-right)
  [[9,12],[10,11],[10,12],[10,13],[8,13],[9,13]].forEach(([x,y]) => px(x,y,RED_DK));
  // Top-left highlight
  [[4,6],[5,7],[4,7],[6,7],[5,8]].forEach(([x,y]) => px(x,y,RED_LT));
  px(4,7,RED_HL); // bright spot
  // Stem (vertical, brown) at top of apple
  px(7,3,STEM); px(7,4,STEM); px(8,3,STEM_DK);
  // Leaf (green) to the right of stem
  px(9,3,LEAF); px(10,3,LEAF); px(11,3,LEAF);
  px(9,2,LEAF); px(10,2,LEAF_LT);
  // Stem base shadow
  px(6,5,RED_DK);
  return c;
}
const T_apple = toTexture(texAppleProc());
const _appleMatOpts = { transparent:true, alphaTest:0.1 };
BLOCKS.apple = { name:'Apple', mats:[ mat(T_apple,_appleMatOpts), mat(T_apple,_appleMatOpts), mat(T_apple,_appleMatOpts), mat(T_apple,_appleMatOpts), mat(T_apple,_appleMatOpts), mat(T_apple,_appleMatOpts) ] };

// Procedural leather texture — Minecraft leather item style (tan hide)
function texLeather() {
  const c = makeCanvas(16), ctx = c.getContext('2d');
  ctx.fillStyle = '#8B5A2B';  // leather base (tan brown)
  ctx.fillRect(0, 0, 16, 16);
  // Darker speckles for hide texture
  ctx.fillStyle = '#6B4520';
  [[3,2],[10,4],[5,8],[12,10],[2,12],[14,2],[7,13]].forEach(([x,y]) => ctx.fillRect(x, y, 2, 2));
  // Lighter highlights
  ctx.fillStyle = '#A0703A';
  [[6,3],[11,7],[3,11],[8,9],[13,13]].forEach(([x,y]) => ctx.fillRect(x, y, 1, 1));
  // Edge shadow (bottom + right)
  ctx.fillStyle = '#5A3A1A';
  for (let x = 0; x < 16; x++) ctx.fillRect(x, 15, 1, 1);
  for (let y = 0; y < 16; y++) ctx.fillRect(15, y, 1, 1);
  return c;
}
const T_leather = toTexture(texLeather());
BLOCKS.leather = { name:'Leather', mats:[ mat(T_leather), mat(T_leather), mat(T_leather), mat(T_leather), mat(T_leather), mat(T_leather) ] };

// Oak Sign — thin placeable sign; rendered as custom mesh (not a cube voxel).
// Procedural sign icon: rectangular board on top of a thin post, pixel-art.
const T_signIcon = (() => {
  const c = makeCanvas(16), ctx = c.getContext('2d');
  const rng = mulberry32(0x51CC);
  const fillRect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const noise = (count, colors) => {
    for (let i = 0; i < count; i++) {
      const x = (rng() * 16) | 0, y = (rng() * 16) | 0;
      ctx.fillStyle = colors[(rng() * colors.length) | 0];
      ctx.fillRect(x, y, 1, 1);
    }
  };
  // Transparent background
  ctx.clearRect(0, 0, 16, 16);
  // Board: rectangular sign board at top (rows 1..9), with bevel
  // Oak plank colors
  const OAK       = '#a68151';
  const OAK_DK    = '#6b4f2a';
  const OAK_LT    = '#b89868';
  const OAK_DARK  = '#5a3f20';
  // Board outline (dark)
  fillRect(1, 1, 14, 9, OAK_DK);
  // Board fill (lighter oak)
  fillRect(2, 2, 12, 7, OAK);
  // Wood grain
  for (let i = 0; i < 14; i++) {
    const rx = 2 + ((rng() * 12) | 0), ry = 2 + ((rng() * 7) | 0);
    ctx.fillStyle = rng() < 0.5 ? OAK_DK : OAK_LT;
    ctx.fillRect(rx, ry, 1, 1);
  }
  // Top edge highlight (light)
  fillRect(2, 2, 12, 1, OAK_LT);
  // Bottom edge shadow (dark)
  fillRect(2, 8, 12, 1, OAK_DARK);
  // Side edges (vertical)
  fillRect(1, 2, 1, 7, OAK_DK);
  fillRect(14, 2, 1, 7, OAK_DK);
  // Post: thin vertical post below board (rows 10..15)
  fillRect(7, 10, 2, 6, OAK_DK);
  fillRect(7, 10, 1, 6, OAK);     // left highlight
  fillRect(8, 10, 1, 6, OAK_DARK); // right shadow
  return c;
})();
const T_sign = toTexture(T_signIcon);
BLOCKS.sign = { name:'Oak Sign', mats:[ mat(T_sign), mat(T_sign), mat(T_sign), mat(T_sign), mat(T_sign), mat(T_sign) ] };

// === Crafting Table block — procedural pixel-art texture ===
// Top face: oak planks with a dark grid (the 3x3 crafting grid pattern)
// Side faces: oak planks with darker border
function texCraftingTableTop() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xCA4F);
  ctx.fillStyle = '#a68151'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 25, ['#8a6e44', '#b89868'], rng);
  // Dark grid lines (the 3x3 crafting pattern)
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(0, 5, 16, 1); ctx.fillRect(0, 10, 16, 1);
  ctx.fillRect(5, 0, 1, 16); ctx.fillRect(10, 0, 1, 16);
  // Inner grid cell highlights
  ctx.fillStyle = '#c8a070';
  ctx.fillRect(6, 6, 3, 3); ctx.fillRect(11, 6, 3, 3);
  ctx.fillRect(6, 11, 3, 3); ctx.fillRect(11, 11, 3, 3);
  // Border
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
function texCraftingTableSide() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xCA27);
  ctx.fillStyle = '#8a6e44'; ctx.fillRect(0, 0, 16, 16);
  // Horizontal plank lines
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(0, 3, 16, 1); ctx.fillRect(0, 7, 16, 1); ctx.fillRect(0, 11, 16, 1);
  // Saw icon (dark) in the middle
  ctx.fillStyle = '#3a2810';
  ctx.fillRect(5, 8, 6, 1);  // saw blade
  ctx.fillRect(5, 7, 1, 1); ctx.fillRect(7, 7, 1, 1); ctx.fillRect(9, 7, 1, 1);  // teeth
  ctx.fillRect(4, 9, 2, 1);  // handle
  _blockNoise(ctx, 20, ['#a68151', '#6b4f2a'], rng);
  // Border
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
const T_craftTop = toTexture(texCraftingTableTop());
const T_craftSide = toTexture(texCraftingTableSide());
BLOCKS.craftingTable = {
  name:'Crafting Table',
  mats:[ mat(T_craftSide), mat(T_craftSide), mat(T_craftTop), mat(T_craftSide), mat(T_craftSide), mat(T_craftSide) ]
};

// === Chest block — procedural pixel-art texture ===
function texChestFront() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xC4E5);
  // Wood base
  ctx.fillStyle = '#8a5e34'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 20, ['#6b4520', '#a87844'], rng);
  // Lid line (horizontal, 1/3 down)
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(0, 5, 16, 1);
  // Lock (golden, center)
  ctx.fillStyle = '#f6d943';
  ctx.fillRect(7, 6, 3, 4);
  ctx.fillStyle = '#a88510';
  ctx.fillRect(7, 9, 3, 1);
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(8, 7, 1, 2);  // keyhole
  // Plank lines (vertical)
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(3, 0, 1, 5); ctx.fillRect(12, 0, 1, 5);
  ctx.fillRect(3, 6, 1, 10); ctx.fillRect(12, 6, 1, 10);
  // Border
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  // Corner highlights
  ctx.fillStyle = '#c89050';
  ctx.fillRect(1, 1, 1, 1); ctx.fillRect(14, 1, 1, 1);
  return c;
}
function texChestSide() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xC4ED);
  ctx.fillStyle = '#8a5e34'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 20, ['#6b4520', '#a87844'], rng);
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(0, 5, 16, 1);  // lid line
  // Vertical plank lines
  ctx.fillStyle = '#5a3f20';
  ctx.fillRect(5, 0, 1, 5); ctx.fillRect(10, 0, 1, 5);
  ctx.fillRect(5, 6, 1, 10); ctx.fillRect(10, 6, 1, 10);
  // Border
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
const T_chestFront = toTexture(texChestFront());
const T_chestSide = toTexture(texChestSide());
BLOCKS.chest = {
  name:'Chest',
  mats:[ mat(T_chestSide), mat(T_chestSide), mat(T_chestSide), mat(T_chestSide), mat(T_chestSide), mat(T_chestFront) ]
};

// === Furnace block — procedural pixel-art texture (Minecraft-style) ===
// Top: dark stone with central vent hole. Side: cobblestone-like brick.
// Front (unlit): dark arch opening. Front (lit): arch with fire + glow.
function texFurnaceTop() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xF05A);
  ctx.fillStyle = '#7d7d7d'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 30, ['#6a6a6a', '#8c8c8c', '#5e5e5e'], rng);
  // Central vent hole (dark)
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(6, 6, 4, 4);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(7, 7, 2, 2);
  // Border
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
function texFurnaceSide() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xF07B);
  ctx.fillStyle = '#7d7d7d'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 30, ['#6a6a6a', '#8c8c8c', '#5e5e5e'], rng);
  // Cobblestone-like bumps
  ctx.fillStyle = '#5e5e5e';
  const bumps = [[2,3],[5,2],[9,3],[12,2],[3,6],[7,7],[11,6],[2,10],[6,11],[10,10],[13,11],[4,13],[9,13]];
  bumps.forEach(([x,y]) => { ctx.fillRect(x, y, 2, 2); ctx.fillRect(x+1, y, 1, 1); });
  ctx.fillStyle = '#9a9a9a';
  bumps.forEach(([x,y]) => ctx.fillRect(x, y, 1, 1));
  // Border
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
function texFurnaceFrontUnlit() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xF0C1);
  ctx.fillStyle = '#7d7d7d'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 30, ['#6a6a6a', '#8c8c8c', '#5e5e5e'], rng);
  // Furnace opening: dark arch (rows 8..13, cols 4..11), filled black
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(4, 8, 8, 6);   // main opening
  ctx.fillRect(5, 7, 6, 1);   // arch top
  // Inner shadow gradient (top of arch darker)
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(5, 8, 6, 1);
  // A few embers at the bottom (dim, unlit)
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(6, 13, 1, 1); ctx.fillRect(9, 13, 1, 1); ctx.fillRect(11, 13, 1, 1);
  // Border
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
function texFurnaceFrontLit() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  const rng = mulberry32(0xF0C1);
  ctx.fillStyle = '#7d7d7d'; ctx.fillRect(0, 0, 16, 16);
  _blockNoise(ctx, 30, ['#6a6a6a', '#8c8c8c', '#5e5e5e'], rng);
  // Furnace opening
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(4, 8, 8, 6);
  ctx.fillRect(5, 7, 6, 1);
  // Fire: orange/yellow flames inside the opening
  ctx.fillStyle = '#ff8800';
  ctx.fillRect(5, 10, 6, 4);
  ctx.fillStyle = '#ffcc00';
  ctx.fillRect(6, 11, 4, 3);
  ctx.fillStyle = '#fff4a0';
  ctx.fillRect(7, 12, 2, 2);
  // Licking flames above (random pixels)
  ctx.fillStyle = '#ff8800';
  ctx.fillRect(5, 9, 1, 1); ctx.fillRect(7, 8, 1, 1); ctx.fillRect(9, 9, 1, 1); ctx.fillRect(11, 8, 1, 1);
  ctx.fillStyle = '#ffcc00';
  ctx.fillRect(6, 9, 1, 1); ctx.fillRect(8, 8, 1, 1); ctx.fillRect(10, 9, 1, 1);
  // Glow on stone around opening (warm tint)
  ctx.fillStyle = '#a08060';
  ctx.fillRect(3, 8, 1, 6); ctx.fillRect(12, 8, 1, 6);
  ctx.fillRect(4, 7, 1, 1); ctx.fillRect(11, 7, 1, 1);
  // Border
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
  return c;
}
const T_furnaceTop        = toTexture(texFurnaceTop());
const T_furnaceSide       = toTexture(texFurnaceSide());
const T_furnaceFrontUnlit = toTexture(texFurnaceFrontUnlit());
const T_furnaceFrontLit   = toTexture(texFurnaceFrontLit());
BLOCKS.furnace = {
  name:'Furnace',
  mats:[ mat(T_furnaceSide), mat(T_furnaceSide), mat(T_furnaceTop), mat(T_furnaceSide), mat(T_furnaceSide), mat(T_furnaceFrontUnlit) ]
};
BLOCKS.furnaceLit = {
  name:'Furnace',
  mats:[ mat(T_furnaceSide), mat(T_furnaceSide), mat(T_furnaceTop), mat(T_furnaceSide), mat(T_furnaceSide), mat(T_furnaceFrontLit) ]
};

// === Stick item — procedural pixel-art texture ===
function texStick() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  // Stick: diagonal brown rod
  ctx.fillStyle = '#8a5e34';
  // Diagonal from bottom-left to top-right
  for (let i = 0; i < 10; i++) {
    ctx.fillRect(3 + i, 11 - i, 2, 2);
  }
  // Highlight (lighter on top edge)
  ctx.fillStyle = '#c89050';
  for (let i = 0; i < 10; i++) {
    ctx.fillRect(3 + i, 11 - i, 1, 1);
  }
  // Shadow (darker on bottom edge)
  ctx.fillStyle = '#5a3f20';
  for (let i = 0; i < 10; i++) {
    ctx.fillRect(4 + i, 12 - i, 1, 1);
  }
  return c;
}
const T_stick = toTexture(texStick());
const _stickOpts = { transparent:true, alphaTest:0.1 };
BLOCKS.stick = { name:'Stick', mats:[ mat(T_stick, _stickOpts), mat(T_stick, _stickOpts), mat(T_stick, _stickOpts), mat(T_stick, _stickOpts), mat(T_stick, _stickOpts), mat(T_stick, _stickOpts) ] };

// === Boat item — procedural oak-plank icon ===
function texBoatItem() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  // Hull (flat boat shape seen from above/side)
  ctx.fillStyle = '#C49A3C';
  ctx.fillRect(1, 7, 14, 5);
  // Plank lines
  ctx.fillStyle = '#A87828';
  ctx.fillRect(1, 8, 14, 1);
  ctx.fillRect(1, 10, 14, 1);
  // Left wall
  ctx.fillStyle = '#8B6010';
  ctx.fillRect(1, 6, 1, 6);
  // Right wall
  ctx.fillRect(14, 6, 1, 6);
  // Front
  ctx.fillRect(1, 6, 14, 1);
  // Seat bar center
  ctx.fillStyle = '#D4AA50';
  ctx.fillRect(7, 7, 2, 5);
  return c;
}
const _boatItemOpts = { transparent:true, alphaTest:0.1 };
const T_boatItem = toTexture(texBoatItem());
BLOCKS.boat = { name:'Boat', mats:[ mat(T_boatItem,_boatItemOpts), mat(T_boatItem,_boatItemOpts), mat(T_boatItem,_boatItemOpts), mat(T_boatItem,_boatItemOpts), mat(T_boatItem,_boatItemOpts), mat(T_boatItem,_boatItemOpts) ] };
function texPickaxe() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  // Handle (diagonal, brown) from bottom-left to middle
  ctx.fillStyle = '#8a5e34';
  for (let i = 0; i < 8; i++) ctx.fillRect(4 + i, 13 - i, 2, 2);
  ctx.fillStyle = '#c89050';
  for (let i = 0; i < 8; i++) ctx.fillRect(4 + i, 13 - i, 1, 1);
  // Head (pickaxe head, gray/stone) at top — horizontal bar with pointed ends
  ctx.fillStyle = '#7e7e7e';
  ctx.fillRect(4, 2, 8, 2);     // main bar
  ctx.fillRect(3, 2, 1, 1);     // left point
  ctx.fillRect(12, 2, 1, 1);    // right point
  ctx.fillRect(5, 1, 6, 1);     // top edge
  // Highlight on head
  ctx.fillStyle = '#b8b8b8';
  ctx.fillRect(5, 2, 6, 1);
  // Shadow on head
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(5, 3, 6, 1);
  // Connect head to handle (bridges the gap up to where the diagonal
  // handle actually starts, so it doesn't look like a floating/cut piece)
  ctx.fillStyle = '#8a5e34';
  ctx.fillRect(11, 4, 2, 2);
  return c;
}
const T_pickaxe = toTexture(texPickaxe());
BLOCKS.pickaxe = { name:'Wood Pickaxe', mats:[ mat(T_pickaxe, _stickOpts), mat(T_pickaxe, _stickOpts), mat(T_pickaxe, _stickOpts), mat(T_pickaxe, _stickOpts), mat(T_pickaxe, _stickOpts), mat(T_pickaxe, _stickOpts) ] };

// Iron/Diamond pickaxes reuse the wood pickaxe silhouette but recolor the head.
function texPickaxeTier(headColor, headHighlight, headShadow) {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  // Handle (diagonal, brown) from bottom-left to middle
  ctx.fillStyle = '#8a5e34';
  for (let i = 0; i < 8; i++) ctx.fillRect(4 + i, 13 - i, 2, 2);
  ctx.fillStyle = '#c89050';
  for (let i = 0; i < 8; i++) ctx.fillRect(4 + i, 13 - i, 1, 1);
  // Head (tiered color) at top — horizontal bar with pointed ends
  ctx.fillStyle = headColor;
  ctx.fillRect(4, 2, 8, 2);     // main bar
  ctx.fillRect(3, 2, 1, 1);     // left point
  ctx.fillRect(12, 2, 1, 1);    // right point
  ctx.fillRect(5, 1, 6, 1);     // top edge
  // Highlight on head
  ctx.fillStyle = headHighlight;
  ctx.fillRect(5, 2, 6, 1);
  // Shadow on head
  ctx.fillStyle = headShadow;
  ctx.fillRect(5, 3, 6, 1);
  // Connect head to handle
  ctx.fillStyle = '#8a5e34';
  ctx.fillRect(11, 4, 2, 2);
  return c;
}
const T_ironPickaxe = toTexture(texPickaxeTier('#d8d8d8', '#f4f4f4', '#a0a0a0'));
BLOCKS.iron_pickaxe = { name:'Iron Pickaxe', mats:[ mat(T_ironPickaxe, _stickOpts), mat(T_ironPickaxe, _stickOpts), mat(T_ironPickaxe, _stickOpts), mat(T_ironPickaxe, _stickOpts), mat(T_ironPickaxe, _stickOpts), mat(T_ironPickaxe, _stickOpts) ] };
const T_diamondPickaxe = toTexture(texPickaxeTier('#5eead4', '#a7f3ec', '#20b2a0'));
BLOCKS.diamond_pickaxe = { name:'Diamond Pickaxe', mats:[ mat(T_diamondPickaxe, _stickOpts), mat(T_diamondPickaxe, _stickOpts), mat(T_diamondPickaxe, _stickOpts), mat(T_diamondPickaxe, _stickOpts), mat(T_diamondPickaxe, _stickOpts), mat(T_diamondPickaxe, _stickOpts) ] };

function texSword() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  // Handle (brown stick at bottom)
  ctx.fillStyle = '#8a5e34';
  ctx.fillRect(7, 11, 2, 4);
  ctx.fillStyle = '#c89050';
  ctx.fillRect(7, 11, 1, 4);
  // Guard (crossguard, dark gray horizontal bar)
  ctx.fillStyle = '#555';
  ctx.fillRect(5, 9, 6, 2);
  ctx.fillStyle = '#888';
  ctx.fillRect(5, 9, 6, 1);
  // Blade (light gray, diagonal going up-right)
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(7, 2, 2, 8);
  // Blade highlight
  ctx.fillStyle = '#efefef';
  ctx.fillRect(7, 2, 1, 8);
  // Blade shadow
  ctx.fillStyle = '#888';
  ctx.fillRect(8, 2, 1, 8);
  // Tip
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(7, 1, 2, 1);
  return c;
}
const T_sword = toTexture(texSword());
BLOCKS.sword = { name:'Sword', mats:[ mat(T_sword, _stickOpts), mat(T_sword, _stickOpts), mat(T_sword, _stickOpts), mat(T_sword, _stickOpts), mat(T_sword, _stickOpts), mat(T_sword, _stickOpts) ] };


// === Axe item — procedural pixel-art texture ===
function texAxe() {
  const c = makeCanvas(), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  // Handle (diagonal, brown)
  ctx.fillStyle = '#8a5e34';
  for (let i = 0; i < 8; i++) ctx.fillRect(5 + i, 13 - i, 2, 2);
  ctx.fillStyle = '#c89050';
  for (let i = 0; i < 8; i++) ctx.fillRect(5 + i, 13 - i, 1, 1);
  // Axe head (gray) at top — L-shaped blade
  ctx.fillStyle = '#7e7e7e';
  ctx.fillRect(7, 1, 5, 4);    // blade body
  ctx.fillRect(11, 2, 3, 3);   // blade edge (extends right)
  ctx.fillRect(13, 3, 1, 1);   // blade tip
  // Highlight
  ctx.fillStyle = '#b8b8b8';
  ctx.fillRect(8, 1, 3, 1); ctx.fillRect(7, 2, 1, 1);
  // Shadow
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(7, 4, 5, 1); ctx.fillRect(11, 4, 3, 1);
  // Connect head to handle
  ctx.fillStyle = '#8a5e34';
  ctx.fillRect(8, 5, 2, 2);
  return c;
}
const T_axe = toTexture(texAxe());
BLOCKS.axe = { name:'Axe', mats:[ mat(T_axe, _stickOpts), mat(T_axe, _stickOpts), mat(T_axe, _stickOpts), mat(T_axe, _stickOpts), mat(T_axe, _stickOpts), mat(T_axe, _stickOpts) ] };

// === Armour item textures — separate helmet/chestplate/leggings/boots icons ===
// Each piece has its own 16x16 silhouette matching real Minecraft armour shapes.
function texArmourHelmet(baseColor, lightColor, darkColor, trimColor) {
  const c = makeCanvas(16), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = baseColor;
  ctx.fillRect(4, 2, 8, 2);   // crown
  ctx.fillRect(3, 4, 10, 4);  // sides + face opening frame
  ctx.fillStyle = lightColor;
  ctx.fillRect(4, 2, 8, 1);
  ctx.fillRect(3, 4, 1, 4);
  ctx.fillStyle = darkColor;
  ctx.fillRect(3, 7, 10, 1);
  ctx.fillRect(12, 4, 1, 4);
  ctx.fillStyle = '#2a2a2a'; // eye slit
  ctx.fillRect(5, 5, 2, 1); ctx.fillRect(9, 5, 2, 1);
  ctx.fillStyle = trimColor;
  ctx.fillRect(3, 4, 10, 1);
  return c;
}
function texArmourChestplate(baseColor, lightColor, darkColor, trimColor) {
  const c = makeCanvas(16), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = baseColor;
  ctx.fillRect(2, 2, 12, 2);
  ctx.fillRect(3, 4, 10, 5);
  ctx.fillRect(4, 9, 3, 2);
  ctx.fillRect(9, 9, 3, 2);
  ctx.fillStyle = lightColor;
  ctx.fillRect(2, 2, 12, 1);
  ctx.fillRect(2, 2, 1, 2);
  ctx.fillRect(3, 4, 1, 5);
  ctx.fillRect(4, 9, 1, 2);
  ctx.fillRect(9, 9, 1, 2);
  ctx.fillStyle = darkColor;
  ctx.fillRect(2, 3, 12, 1);
  ctx.fillRect(13, 4, 1, 5);
  ctx.fillRect(3, 8, 10, 1);
  ctx.fillRect(6, 9, 1, 2);
  ctx.fillRect(11, 9, 1, 2);
  ctx.fillRect(4, 10, 3, 1);
  ctx.fillRect(9, 10, 3, 1);
  ctx.fillStyle = trimColor;
  ctx.fillRect(6, 4, 4, 1);
  ctx.fillRect(5, 7, 6, 1);
  return c;
}
function texArmourLeggings(baseColor, lightColor, darkColor, trimColor) {
  const c = makeCanvas(16), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = baseColor;
  ctx.fillRect(3, 2, 10, 3);   // waist/belt band
  ctx.fillRect(3, 5, 4, 8);    // left leg
  ctx.fillRect(9, 5, 4, 8);    // right leg
  ctx.fillStyle = lightColor;
  ctx.fillRect(3, 2, 10, 1);
  ctx.fillRect(3, 5, 1, 8);
  ctx.fillRect(9, 5, 1, 8);
  ctx.fillStyle = darkColor;
  ctx.fillRect(6, 5, 2, 8);    // inner leg gap shading
  ctx.fillRect(6, 5, 1, 8);
  ctx.fillRect(9, 5, 1, 8);
  ctx.fillStyle = trimColor;
  ctx.fillRect(3, 4, 10, 1);   // belt trim
  return c;
}
function texArmourBoots(baseColor, lightColor, darkColor, trimColor) {
  const c = makeCanvas(16), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = baseColor;
  ctx.fillRect(3, 6, 4, 6);    // left boot shaft
  ctx.fillRect(9, 6, 4, 6);    // right boot shaft
  ctx.fillRect(2, 11, 5, 2);   // left foot
  ctx.fillRect(9, 11, 5, 2);   // right foot
  ctx.fillStyle = lightColor;
  ctx.fillRect(3, 6, 1, 6);
  ctx.fillRect(9, 6, 1, 6);
  ctx.fillStyle = darkColor;
  ctx.fillRect(2, 12, 5, 1);
  ctx.fillRect(9, 12, 5, 1);
  ctx.fillStyle = trimColor;
  ctx.fillRect(3, 8, 4, 1);
  ctx.fillRect(9, 8, 4, 1);
  return c;
}

const ARMOUR_MATERIALS = {
  leather: { label:'Leather', base:'#8B5A2B', light:'#A0703A', dark:'#5A3A1A', trim:'#3A2510', bonus:{ helmet:1, chestplate:2, leggings:2, boots:1 }, recipeItem:'leather' },
  iron:    { label:'Iron',    base:'#D8D8D8', light:'#F0F0F0', dark:'#8A8A8A', trim:'#B0B0B0', bonus:{ helmet:2, chestplate:4, leggings:3, boots:2 }, recipeItem:'ironBlock' },
  diamond: { label:'Diamond', base:'#38C8C0', light:'#72EEE8', dark:'#1A8880', trim:'#92F8F4', bonus:{ helmet:3, chestplate:6, leggings:5, boots:3 }, recipeItem:'diamondBlock' },
};
const ARMOUR_PIECES = {
  helmet:     { label:'Helmet',     gen:texArmourHelmet },
  chestplate: { label:'Chestplate', gen:texArmourChestplate },
  leggings:   { label:'Leggings',   gen:texArmourLeggings },
  boots:      { label:'Boots',      gen:texArmourBoots },
};
const _armourOpts = { transparent:true, alphaTest:0.1 };
const ARMOUR_BONUS = {}; // itemType -> HP bonus, populated below
const ARMOUR_ITEM_SLOT = {}; // itemType -> which of the 4 slots it equips into
// === Pixel-art armour face textures for the 3D worn model — same blocky style ===
// as the Steve skin (flat colour regions, no gradients/stripes), matching real
// Minecraft armour: helmet has a visible face cutout, plates have flat panel
// blocks and a trim stripe, boots have a distinct sole colour.
function _armorFaceTex(fn) {
  return new THREE.MeshBasicMaterial({ map: toTexture(fn()) });
}
function texArmorHelmetFront(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 16);
  x.fillStyle = trim; x.fillRect(0, 0, 16, 3);      // brim
  x.fillStyle = dark; x.fillRect(0, 3, 16, 1);       // brim shadow line
  x.fillStyle = '#000000'; x.fillRect(4, 5, 3, 4); x.fillRect(9, 5, 3, 4); // eye slits
  return c;
}
function texArmorHelmetSide(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 16);
  x.fillStyle = trim; x.fillRect(0, 0, 16, 3);
  x.fillStyle = dark; x.fillRect(0, 3, 16, 1); x.fillRect(0, 8, 16, 8);
  return c;
}
function texArmorPlateFront(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 16);
  x.fillStyle = trim; x.fillRect(0, 0, 16, 2);       // collar trim
  x.fillStyle = dark; x.fillRect(0, 6, 16, 1);        // waist seam
  x.fillStyle = trim; x.fillRect(0, 14, 16, 2);       // belt trim
  return c;
}
function texArmorPlateSide(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 16);
  x.fillStyle = dark; x.fillRect(0, 0, 3, 16); x.fillRect(13, 0, 3, 16); // side shading
  x.fillStyle = trim; x.fillRect(0, 0, 16, 2);
  return c;
}
function texArmorLegFront(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 16);
  x.fillStyle = trim; x.fillRect(0, 0, 16, 2);
  x.fillStyle = dark; x.fillRect(0, 0, 2, 16); x.fillRect(14, 0, 2, 16);
  return c;
}
function texArmorBootFront(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 10);
  x.fillStyle = dark; x.fillRect(0, 10, 16, 6);       // sole
  x.fillStyle = trim; x.fillRect(0, 8, 16, 2);        // ankle trim
  return c;
}
function texArmorBootSide(base, dark, trim) {
  const c = makeCanvas(16), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 16, 10);
  x.fillStyle = dark; x.fillRect(0, 10, 16, 6);
  return c;
}
function makeArmorHelmetMats(base, dark, trim) {
  const front = texArmorHelmetFront(base, dark, trim), side = texArmorHelmetSide(base, dark, trim);
  return [_armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>front), _armorFaceTex(()=>side)];
}
function makeArmorPlateMats(base, dark, trim) {
  const front = texArmorPlateFront(base, dark, trim), side = texArmorPlateSide(base, dark, trim);
  return [_armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>front), _armorFaceTex(()=>front)];
}
function makeArmorLegMats(base, dark, trim) {
  const front = texArmorLegFront(base, dark, trim);
  return [_armorFaceTex(()=>front), _armorFaceTex(()=>front), _armorFaceTex(()=>front), _armorFaceTex(()=>front), _armorFaceTex(()=>front), _armorFaceTex(()=>front)];
}
function makeArmorBootMats(base, dark, trim) {
  const front = texArmorBootFront(base, dark, trim), side = texArmorBootSide(base, dark, trim);
  return [_armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>side), _armorFaceTex(()=>front), _armorFaceTex(()=>front)];
}
const ARMOUR_PLATE_TEX = {}; // matKey -> {base,dark,trim} colour set, used by buildPlayerModel

for (const matKey in ARMOUR_MATERIALS) {
  const m = ARMOUR_MATERIALS[matKey];
  ARMOUR_PLATE_TEX[matKey] = { base:m.base, dark:m.dark, trim:m.trim };
  for (const pieceKey in ARMOUR_PIECES) {
    const p = ARMOUR_PIECES[pieceKey];
    const itemType = matKey + '_' + pieceKey; // e.g. iron_helmet
    const tex = toTexture(p.gen(m.base, m.light, m.dark, m.trim));
    BLOCKS[itemType] = { name: m.label + ' ' + p.label, mats:[ mat(tex,_armourOpts), mat(tex,_armourOpts), mat(tex,_armourOpts), mat(tex,_armourOpts), mat(tex,_armourOpts), mat(tex,_armourOpts) ] };
    ARMOUR_BONUS[itemType] = m.bonus[pieceKey];
    ARMOUR_ITEM_SLOT[itemType] = pieceKey;
  }
}

const HOTBAR = ['dirt','stone','sand','log','leaves','glass','torch','ladder'];

/* ---------- 5. Scene setup ---------- */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 55, 110);

const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.getElementById('game').appendChild(renderer.domElement);

// Lights
const hemi = new THREE.HemisphereLight(0xffffff, 0x5a7a44, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfffbe8, 0.75);
sun.position.set(40, 80, 30);
scene.add(sun);

// Moonlight (opposite to sun, dim blue-white)
const moon = new THREE.DirectionalLight(0x8899cc, 0.0);
scene.add(moon);

// ===== Night sky visuals: stars + moon disc =====
// This group follows the camera like a skybox so it's never left behind
// as the player walks around. Opacity is faded in/out with the day cycle.
const skyGroup = new THREE.Group();
scene.add(skyGroup);
const SKY_RADIUS = 150; // stays inside camera far plane (200)

const STAR_COUNT = 800;
const starGeo = new THREE.BufferGeometry();
const starPositions = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT; i++) {
  const theta = Math.random() * Math.PI * 2;
  // Bias toward the upper hemisphere so most stars sit above the horizon.
  const phi = Math.acos(1 - Math.random() * 1.15);
  const x = SKY_RADIUS * Math.sin(phi) * Math.cos(theta);
  const y = Math.abs(SKY_RADIUS * Math.cos(phi)) + 5;
  const z = SKY_RADIUS * Math.sin(phi) * Math.sin(theta);
  starPositions[i * 3]     = x;
  starPositions[i * 3 + 1] = y;
  starPositions[i * 3 + 2] = z;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({
  color: 0xffffff, size: 1.7, sizeAttenuation: false,
  transparent: true, opacity: 0, fog: false, depthWrite: false
});
const stars = new THREE.Points(starGeo, starMat);
skyGroup.add(stars);

// Moon disc — small pixel-art canvas texture on a camera-facing sprite.
function _texMoon() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#f2efe4';
  ctx.beginPath(); ctx.arc(16, 16, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,190,180,0.55)';
  ctx.beginPath(); ctx.arc(11, 12, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, 10, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(18, 20, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, 21, 1.8, 0, Math.PI * 2); ctx.fill();
  return c;
}
const moonTex = new THREE.CanvasTexture(_texMoon());
moonTex.magFilter = THREE.NearestFilter;
moonTex.minFilter = THREE.NearestFilter;
const moonSpriteMat = new THREE.SpriteMaterial({
  map: moonTex, transparent: true, opacity: 0, fog: false, depthWrite: false
});
const moonSprite = new THREE.Sprite(moonSpriteMat);
moonSprite.scale.set(16, 16, 1);
skyGroup.add(moonSprite);

// Sun disc — bright pixel-art canvas texture on a camera-facing sprite.
function _texSun() {
  // Vanilla Minecraft's sun is literally a flat square block, not a circle —
  // a bright core square with a slightly darker border ring. No radial
  // shapes at all, so it can't read as a rounded "emoji sun".
  const GRID = 16;
  const SCALE = 4;
  const SIZE = GRID * SCALE; // 64
  const c = document.createElement('canvas'); c.width = c.height = SIZE;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SIZE, SIZE);

  function pxRect(gx, gy, gw, gh, color) {
    ctx.fillStyle = color;
    ctx.fillRect(gx * SCALE, gy * SCALE, gw * SCALE, gh * SCALE);
  }

  // Outer border ring (darker gold) — full square, inset 1px
  pxRect(1, 1, 14, 14, '#f2c400');
  // Inner core square (bright yellow-white)
  pxRect(3, 3, 10, 10, '#fff6b0');
  // Center highlight block, offset toward upper-left like vanilla sun.png
  pxRect(4, 4, 5, 5, '#ffffff');
  return c;
}
const sunTex = new THREE.CanvasTexture(_texSun());
sunTex.magFilter = THREE.NearestFilter;
sunTex.minFilter = THREE.NearestFilter;
const sunSpriteMat = new THREE.SpriteMaterial({
  map: sunTex, transparent: true, opacity: 0, fog: false, depthWrite: false
});
const sunSprite = new THREE.Sprite(sunSpriteMat);
sunSprite.scale.set(26, 26, 1);
skyGroup.add(sunSprite);

// ===== DAY / NIGHT CYCLE =====
// dayTime: 0 = midnight, 0.25 = noon, 0.5 = midnight, 0.75 = noon...
// Full cycle = 1200s (20 min), same as real Minecraft
let dayTime = 0.03; // start at sunrise (menu backdrop + fresh world start)
const DAY_SPEED = 1 / 1200;
let dayLocked = false; // when true, dayTime is frozen at noon

const _SKY_DAY   = new THREE.Color(0x87ceeb);
const _SKY_DAWN  = new THREE.Color(0xff8844);
const _SKY_NIGHT = new THREE.Color(0x07091a);
const _SUN_DAY   = new THREE.Color(0xfffbe8);
const _SUN_DAWN  = new THREE.Color(0xff9944);

function _lerpCol(a, b, t) {
  return new THREE.Color(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

function updateDayCycle(dt) {
  const inMenuNow = !overlay.classList.contains('hidden');
  if (!dayLocked && !inMenuNow) dayTime = (dayTime + DAY_SPEED * dt) % 1;

  // Sun orbits: at dayTime=0.25 → top (noon), dayTime=0/0.5 → horizon, dayTime=0.75 → bottom (midnight)
  const angle = dayTime * Math.PI * 2; // 0 at midnight, PI/2 at noon
  const sinA = Math.sin(angle);   // +1 = noon, -1 = midnight
  const cosA = Math.cos(angle);

  // Sun & moon positions (opposite sides)
  sun.position.set(cosA * 100, sinA * 100, 40);
  moon.position.set(-cosA * 100, -sinA * 100, 40);

  // Day factor: 0 = full night, 1 = full noon
  const dayF   = Math.max(0, sinA);             // 0 night → 1 noon
  const horizF = Math.max(0, 1 - Math.abs(sinA) / 0.35); // peaks at horizon (sunrise/sunset)
  // Sky colour
  let skyCol;
  if (sinA <= 0) {
    // Night
    skyCol = _SKY_NIGHT.clone();
  } else if (sinA < 0.35) {
    // Dawn / dusk blend: night → dawn → day
    const t = sinA / 0.35;
    const dawnMix = Math.sin(t * Math.PI);      // bell curve peaking at mid-transition
    skyCol = _lerpCol(_lerpCol(_SKY_NIGHT, _SKY_DAY, t), _SKY_DAWN, dawnMix * 0.7);
  } else {
    skyCol = _SKY_DAY.clone();
  }

  scene.background = skyCol;
  scene.fog.color.copy(skyCol);

  // Ambient (hemi) light
  hemi.intensity = 0.04 + dayF * 0.81;

  // Sun intensity & colour
  sun.intensity = Math.max(0, sinA) * 0.75;
  const sunT = Math.min(1, sinA / 0.35);
  sun.color.copy(_lerpCol(_SUN_DAWN, _SUN_DAY, sunT));

  // Moon — faint at night only
  moon.intensity = Math.max(0, -sinA) * 0.18;

  // Stars & moon disc — fade in as night falls, fade out by dawn.
  const nightF = Math.max(0, -sinA);
  starMat.opacity = Math.min(1, nightF * 1.6);
  moonSpriteMat.opacity = Math.min(1, nightF * 1.6);
  moonSprite.position.set(-cosA * 130, Math.max(10, -sinA * 130), 55);

  // Sun disc — visible during daytime, fades out near/below horizon.
  // Slightly brighten near dawn/dusk for the orange glow look.
  const sunVis = Math.max(0, sinA);
  sunSpriteMat.opacity = Math.min(1, sunVis * 3.5); // quick fade at horizon
  // Tint the sprite: pure white at noon, warm orange near horizon
  const sunDiscT = Math.min(1, sunVis / 0.25);
  sunSpriteMat.color.setRGB(1, 0.55 + 0.45 * sunDiscT, 0.1 + 0.9 * sunDiscT);
  sunSprite.position.set(cosA * 130, Math.max(5, sinA * 130), 55);
  // Keep the sky group centered on the camera so it always surrounds the
  // player, like a skybox, instead of being left behind as they walk.
  skyGroup.position.copy(camera.position);
}


// === HTML Audio sound helpers (no Web Audio API) ===
function playSound(id, volume=1.0) {
  const el = document.getElementById(id);
  if (!el) return;
  el.currentTime = 0;
  el.volume = Math.min(1, Math.max(0, volume));
  el.play().catch(()=>{});
}

/* ---------- SFX: synthesized via Web Audio API (no external files) ---------- */
const SFX = (() => {
  let ctx = null;
  let masterGain = null;
  let lastFootstep = 0;
  let enabled = true;

  function ensure() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.4;
      masterGain.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }
  // Resume on first user gesture (browsers require this)
  function resume() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
  document.addEventListener('click', resume, { once:false });
  document.addEventListener('touchstart', resume, { once:false });
  document.addEventListener('keydown', resume, { once:false });

  // Generic noise burst — used for footsteps, breaks, places
  function noiseBurst({ duration = 0.12, freq = 800, q = 1.0, gain = 0.4, type = 'bandpass', sweep = 0 } = {}) {
    if (!enabled) return;
    ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    // Generate a short buffer of white noise
    const len = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = type; filt.frequency.value = freq; filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    if (sweep !== 0) {
      filt.frequency.setValueAtTime(freq, now);
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, freq + sweep), now + duration);
    }
    src.connect(filt); filt.connect(g); g.connect(masterGain);
    src.start(now); src.stop(now + duration);
  }

  // Tone-ish thud (for place) — short sine + noise
  function thud({ freq = 180, gain = 0.45, duration = 0.18 } = {}) {
    if (!enabled) return;
    ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + duration);
    // plus a soft noise click for "block settling"
    noiseBurst({ duration: 0.06, freq: 2200, q: 0.7, gain: 0.15, type: 'bandpass' });
  }

  // Footstep: very short filtered noise — pitch varies with surface block type
  function footstep(surfaceType) {
    const now = performance.now();
    if (now - lastFootstep < 220) return; // throttle
    lastFootstep = now;
    let freq = 500, q = 0.8, gain = 0.18, dur = 0.07;
    if (surfaceType === 'stone') { freq = 380; q = 1.2; gain = 0.22; }
    else if (surfaceType === 'sand') { freq = 300; q = 0.6; gain = 0.16; dur = 0.09; }
    else if (surfaceType === 'wood' || surfaceType === 'log') { freq = 280; q = 1.4; gain = 0.24; dur = 0.08; }
    else if (surfaceType === 'leaves') { freq = 700; q = 0.4; gain = 0.12; }
    else { freq = 500; q = 0.8; } // grass/dirt default
    noiseBurst({ duration: dur, freq, q, gain, type: 'lowpass' });
  }

  // Break: noisy crunch with downward sweep. Pitch depends on block hardness.
  function breakBlock(type) {
    let freq = 900, sweep = -500, gain = 0.4, dur = 0.22, q = 0.7;
    if (type === 'stone') { freq = 700; sweep = -400; gain = 0.45; dur = 0.28; }
    else if (type === 'log') { freq = 600; sweep = -200; gain = 0.4; dur = 0.2; q = 1.2; }
    else if (type === 'sand') { freq = 1400; sweep = -700; gain = 0.35; dur = 0.25; q = 0.5; }
    else if (type === 'leaves') { freq = 2000; sweep = -800; gain = 0.25; dur = 0.18; q = 0.4; }
    else if (type === 'dirt' || type === 'grass') { freq = 800; sweep = -400; gain = 0.4; dur = 0.22; }
    noiseBurst({ duration: dur, freq, q, gain, sweep, type: 'bandpass' });
  }

  // Place: short tonal thud (block snapping into position)
  function placeBlock(type) {
    let freq = 200;
    if (type === 'stone') freq = 160;
    else if (type === 'log') freq = 240;
    else if (type === 'sand') freq = 220;
    else if (type === 'leaves') freq = 320;
    thud({ freq, gain: 0.4, duration: 0.16 });
  }

  // Explosion: layered boom + debris noise
  function explosion() {
    if (!enabled) return;
    ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.65);
    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.exponentialRampToValueAtTime(0.75, now + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc.connect(g1); g1.connect(masterGain);
    osc.start(now); osc.stop(now + 0.65);
    noiseBurst({ duration: 0.55, freq: 350, q: 0.25, gain: 0.65, sweep: -280, type: 'bandpass' });
    noiseBurst({ duration: 0.28, freq: 1600, q: 0.4, gain: 0.38, sweep: -1100, type: 'highpass' });
  }

  // Cow hit: fleshy thwack
  function cowHit() {
    noiseBurst({ duration: 0.09, freq: 320, q: 1.2, gain: 0.35, type: 'bandpass' });
    thud({ freq: 140, gain: 0.28, duration: 0.12 });
  }

  return {
    footstep, break: breakBlock, place: placeBlock,
    explosion, cowHit,
    setEnabled: (v) => { enabled = v; if (v) resume(); },
    isEnabled: () => enabled,
    resume,
  };
})();

/* ---------- 6. World generation ---------- */
const WORLD = 64;       // width/depth
const HALF = WORLD / 2;
const WATER_LEVEL = 6;  // y of water surface
const MAX_TERRAIN_Y = 52; // highest possible block

// ── Chunk system ───────────────────────────────────────────────────────────
// The world is split into CHUNK_SIZE × CHUNK_SIZE column chunks (full Y range).
// Each chunk owns its own set of block meshes, so a single block edit only
// triggers a rebuild of that chunk (and any neighbor chunk sharing a border
// face) instead of the entire world. For a 64-block world with CHUNK_SIZE=16
// this is a 16× speedup for typical place/break operations.
const CHUNK_SIZE = 16;
// Y scan ceiling for chunk mesh building. Must be high enough to catch the
// tallest possible above-terrain blocks: pine trees can reach
// MAX_TERRAIN_Y (52) + trunk (9) = 61, so 64 gives a safe margin.
const CHUNK_Y_MAX = 64;
// Convert a world coordinate to its chunk coordinate (handles negatives).
function chunkCoord(v) { return Math.floor(v / CHUNK_SIZE); }
// Build the string key used by the chunkMeshes / dirtyChunks maps.
function chunkKey(cx, cz) { return cx + ',' + cz; }
// Return the chunk key for a given world block coordinate.

// ---- Proper 2D gradient (Perlin) noise — seeded ----
function makePerlin2D(seed) {
  const rng2 = mulberry32(seed);
  const SZ = 256;
  const perm = new Uint8Array(SZ * 2);
  const tmp  = new Uint8Array(SZ);
  for (let i = 0; i < SZ; i++) tmp[i] = i;
  for (let i = SZ - 1; i > 0; i--) { const j=(rng2()*(i+1))|0; const t=tmp[i]; tmp[i]=tmp[j]; tmp[j]=t; }
  for (let i = 0; i < SZ*2; i++) perm[i] = tmp[i & (SZ-1)];
  const G2 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  function fade(t){ return t*t*t*(t*(t*6-15)+10); }
  function lerp(a,b,t){ return a+t*(b-a); }
  function grad(h,x,z){ const g=G2[h&7]; return g[0]*x+g[1]*z; }
  return function(x, z) {
    const xi=Math.floor(x)&255, zi=Math.floor(z)&255;
    const xf=x-Math.floor(x), zf=z-Math.floor(z);
    const u=fade(xf), v=fade(zf);
    const a=perm[xi]+zi, b=perm[xi+1]+zi;
    return lerp(
      lerp(grad(perm[a  ],xf  ,zf  ), grad(perm[b  ],xf-1,zf  ), u),
      lerp(grad(perm[a+1],xf  ,zf-1), grad(perm[b+1],xf-1,zf-1), u), v);
  };
}

// ---- 3D Perlin noise for cave carving ----
function makePerlin3D(seed) {
  const rng2 = mulberry32(seed);
  const SZ = 256;
  const perm = new Uint8Array(SZ * 2);
  const tmp  = new Uint8Array(SZ);
  for (let i = 0; i < SZ; i++) tmp[i] = i;
  for (let i = SZ-1; i > 0; i--) { const j=(rng2()*(i+1))|0; const t=tmp[i]; tmp[i]=tmp[j]; tmp[j]=t; }
  for (let i = 0; i < SZ*2; i++) perm[i] = tmp[i & (SZ-1)];
  const G3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
  function fade(t){ return t*t*t*(t*(t*6-15)+10); }
  function lerp(a,b,t){ return a+t*(b-a); }
  function grad(h,x,y,z){ const g=G3[h%12]; return g[0]*x+g[1]*y+g[2]*z; }
  return function(x,y,z) {
    const xi=Math.floor(x)&255, yi=Math.floor(y)&255, zi=Math.floor(z)&255;
    const xf=x-Math.floor(x), yf=y-Math.floor(y), zf=z-Math.floor(z);
    const u=fade(xf), v=fade(yf), w=fade(zf);
    const aaa=perm[perm[perm[xi  ]+yi  ]+zi  ],aba=perm[perm[perm[xi  ]+yi+1]+zi  ];
    const aab=perm[perm[perm[xi  ]+yi  ]+zi+1],abb=perm[perm[perm[xi  ]+yi+1]+zi+1];
    const baa=perm[perm[perm[xi+1]+yi  ]+zi  ],bba=perm[perm[perm[xi+1]+yi+1]+zi  ];
    const bab=perm[perm[perm[xi+1]+yi  ]+zi+1],bbb=perm[perm[perm[xi+1]+yi+1]+zi+1];
    return lerp(
      lerp(lerp(grad(aaa,xf,yf,zf),grad(baa,xf-1,yf,zf),u),lerp(grad(aba,xf,yf-1,zf),grad(bba,xf-1,yf-1,zf),u),v),
      lerp(lerp(grad(aab,xf,yf,zf-1),grad(bab,xf-1,yf,zf-1),u),lerp(grad(abb,xf,yf-1,zf-1),grad(bbb,xf-1,yf-1,zf-1),u),v),
      w);
  };
}

// Fractal Brownian Motion (layered octaves of noise)
function fbm2(nfn, x, z, octs, persist, lacun) {
  let v=0, amp=1, freq=1, mx=0;
  for (let i=0; i<octs; i++) { v+=nfn(x*freq,z*freq)*amp; mx+=amp; amp*=persist; freq*=lacun; }
  return v/mx;
}

// block store: key "x,y,z" -> type
const blocks = new Map();
function key(x,y,z){ return x+','+y+','+z; }
function setBlock(x,y,z,type){ blocks.set(key(x,y,z), type); }
function getBlock(x,y,z){ return blocks.get(key(x,y,z)); }
function delBlock(x,y,z){ blocks.delete(key(x,y,z)); }

/* ================= MULTIPLAYER (Supabase Realtime) ================= */
const MP_URL = 'https://jkhhmdtvxzexvokkjbfd.supabase.co';
const MP_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraGhtZHR2eHpleHZva2tqYmZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3MTMxODksImV4cCI6MjA5OTI4OTE4OX0.jMcGY-9jwsEfSLOyjnNZ5Kc7WXXe3JPRvz4DG6rNxDI';
let mpClient = null;
function mpGetClient() {
  if (!mpClient && window.supabase) mpClient = window.supabase.createClient(MP_URL, MP_ANON_KEY);
  return mpClient;
}

const MP = {
  active: false,
  isHost: false,
  code: null,
  channel: null,
  myId: Math.random().toString(36).slice(2, 10),
  myName: 'Player' + Math.floor(Math.random() * 9000 + 1000),
  peers: new Map(),
  lastSentAt: 0,
  sendInterval: 90,
};

function mpMakeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function mpBuildPeerMesh(name) {
  const group = new THREE.Group();
  const bodyGeo = new THREE.BoxGeometry(0.55, 1.5, 0.3);
  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x4a9ad4 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.75;
  group.add(body);
  const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  const headMat = new THREE.MeshLambertMaterial({ color: 0xe0a978 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.75;
  group.add(head);

  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 8, 256, 40);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(name, 128, 38);
  const tex = new THREE.CanvasTexture(canvas);
  const spriteMat = new THREE.SpriteMaterial({ map: tex, depthTest: false });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.6, 0.4, 1);
  sprite.position.y = 2.35;
  group.add(sprite);

  scene.add(group);
  return group;
}

function mpRemovePeer(id) {
  const p = MP.peers.get(id);
  if (p && p.mesh) scene.remove(p.mesh);
  MP.peers.delete(id);
  if (typeof addChatLine === 'function') addChatLine(`${p ? p.name : id} left the game`, 'system');
}

function mpUpsertPeer(id, name, x, y, z, yaw) {
  if (id === MP.myId) return;
  let p = MP.peers.get(id);
  if (!p) {
    p = { name: name || 'Player', mesh: mpBuildPeerMesh(name || 'Player'), x, y, z, yaw, targetX: x, targetY: y, targetZ: z, targetYaw: yaw, lastSeen: performance.now() };
    MP.peers.set(id, p);
    if (typeof addChatLine === 'function') addChatLine(`${p.name} joined the game`, 'system');
    return;
  }
  p.name = name || p.name;
  p.targetX = x; p.targetY = y; p.targetZ = z; p.targetYaw = yaw;
  p.lastSeen = performance.now();
}

function mpUpdatePeers(dt) {
  if (!MP.active) return;
  const now = performance.now();
  for (const [id, p] of MP.peers) {
    if (now - p.lastSeen > 8000) { mpRemovePeer(id); continue; }
    const lerp = Math.min(1, dt * 10);
    p.x += (p.targetX - p.x) * lerp;
    p.y += (p.targetY - p.y) * lerp;
    p.z += (p.targetZ - p.z) * lerp;
    let dyaw = p.targetYaw - p.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    p.yaw += dyaw * lerp;
    if (p.mesh) {
      p.mesh.position.set(p.x, p.y - player.height, p.z);
      p.mesh.rotation.y = p.yaw;
    }
  }
}

function mpBroadcastPosition() {
  if (!MP.active || !MP.channel) return;
  const now = performance.now();
  if (now - MP.lastSentAt < MP.sendInterval) return;
  MP.lastSentAt = now;
  MP.channel.send({
    type: 'broadcast',
    event: 'pos',
    payload: { id: MP.myId, name: MP.myName, x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw }
  });
}

function mpBroadcastBlock(x, y, z, type) {
  if (!MP.active || !MP.channel) return;
  MP.channel.send({
    type: 'broadcast',
    event: 'block',
    payload: { id: MP.myId, x, y, z, t: type }
  });
}

function mpApplyRemoteBlock(x, y, z, t) {
  if (t) {
    setBlock(x, y, z, t);
  } else {
    delBlock(x, y, z);
  }
  if (typeof markBlockDirty === 'function') markBlockDirty(x, y, z, true);
}

async function mpTeardown() {
  if (MP.channel) {
    try { mpGetClient().removeChannel(MP.channel); } catch (e) {}
    MP.channel = null;
  }
  for (const id of Array.from(MP.peers.keys())) mpRemovePeer(id);
  if (MP.isHost && MP.code) {
    try { await mpGetClient().from('mp_rooms').delete().eq('code', MP.code); } catch (e) {}
  }
  MP.active = false;
  MP.isHost = false;
  MP.code = null;
}

function mpSetupChannelHandlers(ch) {
  ch.on('broadcast', { event: 'pos' }, (msg) => {
    const d = msg.payload;
    if (!d || d.id === MP.myId) return;
    mpUpsertPeer(d.id, d.name, d.x, d.y, d.z, d.yaw);
  });
  ch.on('broadcast', { event: 'block' }, (msg) => {
    const d = msg.payload;
    if (!d || d.id === MP.myId) return;
    mpApplyRemoteBlock(d.x, d.y, d.z, d.t);
  });
  ch.on('broadcast', { event: 'leave' }, (msg) => {
    const d = msg.payload;
    if (d && d.id) mpRemovePeer(d.id);
  });
}

async function mpHostSession(seed) {
  const client = mpGetClient();
  if (!client) { addChatLine('Multiplayer unavailable (network blocked).', 'error'); return null; }
  await mpTeardown();
  const code = mpMakeCode();
  try {
    const { error } = await client.from('mp_rooms').insert({ code, host_name: MP.myName, world_seed: (seed !== undefined && seed !== null) ? seed : null });
    if (error) throw error;
  } catch (e) {
    addChatLine('Failed to create room: ' + (e.message || e), 'error');
    return null;
  }
  const ch = client.channel('mp_room_' + code, { config: { broadcast: { self: false } } });
  mpSetupChannelHandlers(ch);
  await new Promise((resolve) => { ch.subscribe((status) => { if (status === 'SUBSCRIBED') resolve(); }); });
  MP.channel = ch;
  MP.active = true;
  MP.isHost = true;
  MP.code = code;
  return code;
}

// Returns { seed, hostName } on success, or null on failure. Also sets up
// MP.channel/active/code as a side effect.
async function mpJoinSession(codeRaw) {
  const client = mpGetClient();
  if (!client) { addChatLine('Multiplayer unavailable (network blocked).', 'error'); return null; }
  const code = (codeRaw || '').trim().toUpperCase();
  if (!code) { addChatLine('Enter a room code.', 'error'); return null; }
  await mpTeardown();
  let roomData;
  try {
    const { data, error } = await client.from('mp_rooms').select('code, world_seed, host_name').eq('code', code).maybeSingle();
    if (error) throw error;
    if (!data) { addChatLine(`Room "${code}" not found.`, 'error'); return null; }
    roomData = data;
  } catch (e) {
    addChatLine('Failed to join: ' + (e.message || e), 'error');
    return null;
  }
  const ch = client.channel('mp_room_' + code, { config: { broadcast: { self: false } } });
  mpSetupChannelHandlers(ch);
  await new Promise((resolve) => { ch.subscribe((status) => { if (status === 'SUBSCRIBED') resolve(); }); });
  MP.channel = ch;
  MP.active = true;
  MP.isHost = false;
  MP.code = code;
  return { seed: roomData.world_seed, hostName: roomData.host_name };
}
/* =============== END MULTIPLAYER (Supabase Realtime) =============== */

// Seedable PRNG (mulberry32) so a multiplayer world_id always generates the
// SAME terrain (tree placement etc.) on every player's machine. Singleplayer
// just uses Math.random (no need to reproduce it elsewhere).
let rng = Math.random;
function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Fast integer hash for deterministic ore placement (no RNG needed)
function hashOre(x, y, z) {
  let h = (x * 374761393 + y * 1234567891 + z * 987654321) | 0;
  h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15;
  return (h >>> 0);
}

// ── Terrain gen helpers (used by deferred _requestChunkGen) ───────────────
// These are pure functions that take (wSet, wGet) injected block accessors so
// they work whether called on the main thread or inside a Worker later.

const _nContinent = makePerlin2D(13579);
const _nRidge     = makePerlin2D(24680);
const _nDetail    = makePerlin2D(97531);
const _nTemp      = makePerlin2D(55123);
const _nMoist     = makePerlin2D(86420);
const _nCave1     = makePerlin3D(11111);
const _nCave2     = makePerlin3D(33333);

function _clamp01(t){ return t<0?0:t>1?1:t; }
function _sstep(e0,e1,x){ const t=_clamp01((x-e0)/(e1-e0)); return t*t*(3-2*t); }
const _SPLINE=[[-0.55,1],[-0.38,2],[-0.18,4],[-0.05,6],[0.00,7],[0.06,9],[0.20,11],[0.30,16],[0.40,24],[0.50,32],[0.58,40]];
function _splineH(c){
  for(let i=1;i<_SPLINE.length;i++){
    if(c<=_SPLINE[i][0]){const t=(c-_SPLINE[i-1][0])/(_SPLINE[i][0]-_SPLINE[i-1][0]);return _SPLINE[i-1][1]+_clamp01(t)*(_SPLINE[i][1]-_SPLINE[i-1][1]);}
  }
  return _SPLINE[_SPLINE.length-1][1];
}
function _getHeight(x,z){
  const continent=fbm2(_nContinent,x*0.018,z*0.018,4,0.52,2.05);
  const base=_splineH(continent);
  const mtnMask=_sstep(0.30,0.46,continent);
  const rv=fbm2(_nRidge,x*0.060,z*0.060,3,0.55,2.1);
  const ridge=Math.pow(Math.max(0,1-Math.abs(rv)*1.8),2.5);
  const landMask=_sstep(-0.15,0.15,continent);
  const detail=fbm2(_nDetail,x*0.14,z*0.14,4,0.5,2.1)*1.6*landMask;
  const hills=fbm2(_nDetail,x*0.045+100,z*0.045+100,3,0.5,2.0)*2.6*_sstep(-0.05,0.25,continent);
  const temp=fbm2(_nTemp,x*0.04+300,z*0.04+300,2,0.6,2.0);
  const moist=fbm2(_nMoist,x*0.04-300,z*0.04-300,2,0.6,2.0);
  const dunes=Math.sin(x*0.22+fbm2(_nDetail,x*0.05,z*0.05,2,0.5,2.0)*3)*Math.cos(z*0.19)*1.4
    *_sstep(0.22,0.30,temp)*_sstep(0.12,0.0,moist)*landMask;
  const rawH=base+ridge*mtnMask*16+detail+hills+dunes;
  // Flatten a guaranteed clearing around world spawn (0,0) into a level
  // meadow, with a smooth blend ring so it doesn't cut off sharply into
  // the surrounding terrain.
  const SPAWN_FLAT_RADIUS = 24, SPAWN_BLEND_RADIUS = 34, SPAWN_FLAT_HEIGHT = 8;
  const d = Math.max(Math.abs(x), Math.abs(z));
  if (d <= SPAWN_FLAT_RADIUS) return SPAWN_FLAT_HEIGHT;
  if (d < SPAWN_BLEND_RADIUS) {
    const t = _sstep(SPAWN_FLAT_RADIUS, SPAWN_BLEND_RADIUS, d);
    return SPAWN_FLAT_HEIGHT + t * (rawH - SPAWN_FLAT_HEIGHT);
  }
  return rawH;
}
function _getBiome(x,z,continent,height){
  if(Math.max(Math.abs(x),Math.abs(z))<=24)return 'plains'; // spawn clearing always plains/grass
  if(continent<-0.05)return 'ocean';
  const temp=fbm2(_nTemp,x*0.04+300,z*0.04+300,2,0.6,2.0);
  const moist=fbm2(_nMoist,x*0.04-300,z*0.04-300,2,0.6,2.0);
  if(height>=26)return temp<-0.1?'tundra':'mountains';
  if(temp<-0.28)return 'tundra';
  if(temp>0.22&&moist<0.12)return 'desert';
  if(moist>0.10)return 'forest';
  return 'plains';
}
function _treeChance(x,z,ws){
  let h=(x*374761393+z*668265263+ws*2147483647)|0;
  h^=h>>>13;h=Math.imul(h,1274126177);h^=h>>>16;
  return(h>>>0)/4294967296;
}
function _treeRng(x,z,ws){
  let h=(x*12251+z*90121+ws*65537)|0;
  h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;
  return mulberry32(h>>>0);
}
function _plantTree(x,y,z,style,rr,wSet,wGet){
  if(style==='birch'){
    // Birch: slim trunk 5-7 tall, small round-ish canopy
    const trunk=5+((rr()*3)|0);
    for(let i=0;i<trunk;i++)wSet(x,y+i,z,'birchLog');
    const ty=y+trunk;
    for(let ly=ty-2;ly<=ty+1;ly++){
      const r=(ly<=ty-1)?2:1;
      for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
        if(Math.abs(dx)===r&&Math.abs(dz)===r)continue;
        if(dx===0&&dz===0&&ly<ty)continue;
        if(!wGet(x+dx,ly,z+dz))wSet(x+dx,ly,z+dz,'birchLeaves');
      }
    }
  }else if(style==='tall'){
    const trunk=6+((rr()*3)|0);
    for(let i=0;i<trunk;i++)wSet(x,y+i,z,'log');
    const ty=y+trunk;
    for(let ly=ty-3;ly<=ty+1;ly++){
      const r=(ly<=ty-1)?2:1;
      for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
        if(Math.abs(dx)===r&&Math.abs(dz)===r)continue;
        if(dx===0&&dz===0&&ly<ty-1)continue;
        if(!wGet(x+dx,ly,z+dz))wSet(x+dx,ly,z+dz,'leaves');
      }
    }
  }else if(style==='pine'){
    const trunk=7+((rr()*3)|0);
    for(let i=0;i<trunk;i++)wSet(x,y+i,z,'log');
    const ty=y+trunk;
    for(let layer=0;layer<=5;layer++){
      const ly=ty-layer,r=Math.min(3,Math.floor(layer*0.7));
      for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
        if(Math.abs(dx)+Math.abs(dz)>r+(r>1?1:0))continue;
        if(!wGet(x+dx,ly,z+dz))wSet(x+dx,ly,z+dz,'leaves');
      }
    }
  }else{
    const trunk=4+((rr()*2)|0);
    for(let i=0;i<trunk;i++)wSet(x,y+i,z,'log');
    const ty=y+trunk;
    for(let ly=ty-1;ly<=ty+1;ly++){
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
        if(dx===0&&dz===0&&ly<ty)continue;
        if(ly===ty+1&&Math.abs(dx)+Math.abs(dz)>1)continue;
        if(!wGet(x+dx,ly,z+dz))wSet(x+dx,ly,z+dz,'leaves');
      }
    }
  }
}
function _genCol(x,z,wSet,wGet,ws){
  const continent=fbm2(_nContinent,x*0.018,z*0.018,4,0.52,2.05);
  const height=Math.max(1,Math.min(MAX_TERRAIN_Y,Math.round(_getHeight(x,z))));
  const biome=_getBiome(x,z,continent,height);
  if(!wGet(x,0,z))wSet(x,0,z,'bedrock');
  for(let y=1;y<=height;y++){
    if(y>=2&&y<=height-2&&height>9){
      const c1=_nCave1(x*0.08,y*0.10,z*0.08),c2=_nCave2(x*0.08+53,y*0.10+53,z*0.08+53);
      if(c1*c1+c2*c2<0.065)continue;
    }
    const ft=height-y;
    let block;
    if(ft===0){
      if(height<=WATER_LEVEL+1||biome==='desert')block='sand';
      else if(biome==='tundra'||height>=30)block='snow';
      else if(height>=24)block='stone';
      else block='grass';
    }else if(ft<=3){
      if(biome==='desert'||height<=WATER_LEVEL+2)block='sand';
      else if(height>=24||biome==='tundra')block='stone';
      else block='dirt';
    }else{
      block='stone';
      if(y<=height-4){const h=hashOre(x,y,z);if(y<=8&&(h%30)===0)block='diamondOre';else if(y<=12&&(h%14)===0)block='ironOre';else if((h%7)===0)block='coalOre';}
    }
    if(!wGet(x,y,z))wSet(x,y,z,block);
  }
  if(height<WATER_LEVEL)for(let y=height+1;y<=WATER_LEVEL;y++)if(!wGet(x,y,z))wSet(x,y,z,'water');
}
function _genTrees(x,z,wSet,wGet,ws){
  // Keep a generous clearing around world spawn (0,0) completely tree-free,
  // so there's always an easy, guaranteed-flat spot to build a house without
  // having to chop down a forest first.
  const SPAWN_CLEARING_RADIUS = 24;
  if (Math.abs(x) <= SPAWN_CLEARING_RADIUS && Math.abs(z) <= SPAWN_CLEARING_RADIUS) return;

  let topY=-1,topBlock=null;
  for(let y=MAX_TERRAIN_Y;y>=1;y--){const b=wGet(x,y,z);if(b&&b!=='water'){topY=y;topBlock=b;break;}}
  if(topY<0||topY<=WATER_LEVEL+1)return;
  const continent=fbm2(_nContinent,x*0.018,z*0.018,4,0.52,2.05);
  const biome=_getBiome(x,z,continent,topY);
  const t=_treeChance(x,z,ws);
  if(topBlock==='grass'){
    if(biome==='forest'&&t<0.10){
      // 70% of forest trees are birch, 30% oak
      const treeRng=_treeRng(x,z,ws);
      const style=treeRng()<0.70?'birch':'tall';
      _plantTree(x,topY+1,z,style,_treeRng(x,z,ws),wSet,wGet);
    }
    else if(biome==='plains'&&t<0.020)_plantTree(x,topY+1,z,'normal',_treeRng(x,z,ws),wSet,wGet);
    else if(biome==='mountains'&&t<0.012)_plantTree(x,topY+1,z,'pine',_treeRng(x,z,ws),wSet,wGet);
  }else if(topBlock==='sand'&&biome==='desert'&&t<0.052){
    // Desert birch spawn at 52% chance (sparse dead-looking birch)
    _plantTree(x,topY+1,z,'birch',_treeRng(x,z,ws),wSet,wGet);
  }else if(topBlock==='snow'&&biome==='tundra'&&t<0.015){
    _plantTree(x,topY+1,z,'pine',_treeRng(x,z,ws),wSet,wGet);
  }
}

// ── Chunk streaming state ──────────────────────────────────────────────────
const RENDER_DIST_CHUNKS = 3;
const UNLOAD_DIST_CHUNKS = 5;
const MESH_REBUILDS_PER_FRAME = 1;
let worldSeed = 1;
const generatedChunks = new Set();

// ── Worker code (all pure math — no DOM, no Three.js) ──────────────────────
// We serialise the entire terrain-gen pipeline into a Blob URL so it runs on
// a background thread. Main thread only does mesh-building (Three.js) which
// must stay on the main thread anyway.
// ── Chunk gen: deferred via setTimeout so it never runs inside animate() ──
// Same effect as a Web Worker for frame-rate purposes — terrain gen is pushed
// to a future macro-task, so the rAF callback always returns quickly.
// We also keep a _inFlightChunks set so we never double-queue a chunk.

function _requestChunkGen(cx, cz, ws, cb) {
  setTimeout(() => {
    // All terrain gen runs here, off the rAF critical path.
    const localBlocks = {};
    function wSet(x,y,z,t){ localBlocks[x+','+y+','+z]=t; }
    function wGet(x,y,z){ return localBlocks[x+','+y+','+z]; }

    const xs = cx * CHUNK_SIZE, zs = cz * CHUNK_SIZE;
    for (let x = xs; x < xs+CHUNK_SIZE; x++)
      for (let z = zs; z < zs+CHUNK_SIZE; z++)
        _genCol(x, z, wSet, wGet, ws);
    for (let x = xs; x < xs+CHUNK_SIZE; x++)
      for (let z = zs; z < zs+CHUNK_SIZE; z++)
        _genTrees(x, z, wSet, wGet, ws);

    // Deliver results as flat [key, type] array.
    const out = [];
    for (const [k, t] of Object.entries(localBlocks)) out.push(k, t);
    cb(cx, cz, out);
  }, 0);
}


// ── Streaming ──────────────────────────────────────────────────────────────
let _lastStreamCX = null, _lastStreamCZ = null;
// Chunks currently being generated in the worker (so we don't double-request).
const _inFlightChunks = new Set();

function queueMissingChunks(pcx, pcz) {
  // Collect missing chunks sorted nearest-first and dispatch to workers.
  const missing = [];
  for (let dx = -RENDER_DIST_CHUNKS; dx <= RENDER_DIST_CHUNKS; dx++) {
    for (let dz = -RENDER_DIST_CHUNKS; dz <= RENDER_DIST_CHUNKS; dz++) {
      const cx = pcx + dx, cz = pcz + dz;
      const k = chunkKey(cx, cz);
      if (!generatedChunks.has(k) && !_inFlightChunks.has(k))
        missing.push([cx, cz, dx*dx + dz*dz]);
    }
  }
  missing.sort((a, b) => a[2] - b[2]);
  for (const [cx, cz] of missing) {
    const k = chunkKey(cx, cz);
    _inFlightChunks.add(k);
    _requestChunkGen(cx, cz, worldSeed, (rcx, rcz, out) => {
      _inFlightChunks.delete(chunkKey(rcx, rcz));
      generatedChunks.add(chunkKey(rcx, rcz));
      // Apply blocks (don't overwrite player edits).
      for (let i = 0; i < out.length; i += 2) {
        const bk = out[i], type = out[i+1];
        if (!blocks.has(bk)) blocks.set(bk, type);
      }
      dirtyChunks.add(chunkKey(rcx, rcz));
      dirtyChunks.add(chunkKey(rcx-1, rcz)); dirtyChunks.add(chunkKey(rcx+1, rcz));
      dirtyChunks.add(chunkKey(rcx, rcz-1)); dirtyChunks.add(chunkKey(rcx, rcz+1));
      markTuftChunkDirty(rcx, rcz);
      meshDirty = true; grassDirty = true;
    });
  }
}

function streamChunksAroundPlayer() {
  if (!player || !player.pos) return;
  const pcx = chunkCoord(Math.floor(player.pos.x));
  const pcz = chunkCoord(Math.floor(player.pos.z));

  if (pcx !== _lastStreamCX || pcz !== _lastStreamCZ) {
    _lastStreamCX = pcx; _lastStreamCZ = pcz;
    queueMissingChunks(pcx, pcz);
    // Unload meshes far behind the player (block data stays).
    for (const k of Array.from(chunkMeshes.keys())) {
      const [ccx, ccz] = k.split(',').map(Number);
      if (Math.abs(ccx-pcx) > UNLOAD_DIST_CHUNKS || Math.abs(ccz-pcz) > UNLOAD_DIST_CHUNKS)
        disposeChunkMeshes(ccx, ccz);
    }
  }
}

// ── Helpers used by startWorld / joinWorld ─────────────────────────────────
function disposeAllChunkMeshes() {
  for (const k of Array.from(chunkMeshes.keys())) {
    const [cx, cz] = k.split(',').map(Number);
    disposeChunkMeshes(cx, cz);
  }
}
function ensureSpawnChunks(ox, oz, radius) {
  const ocx = chunkCoord(ox), ocz = chunkCoord(oz);
  for (let dx = -radius; dx <= radius; dx++)
    for (let dz = -radius; dz <= radius; dz++)
      (function(cx, cz) {
        const k = chunkKey(cx, cz);
        if (generatedChunks.has(k) || _inFlightChunks.has(k)) return;
        _inFlightChunks.add(k);
        _requestChunkGen(cx, cz, worldSeed, (rcx, rcz, out) => {
          _inFlightChunks.delete(chunkKey(rcx, rcz));
          generatedChunks.add(chunkKey(rcx, rcz));
          for (let i = 0; i < out.length; i += 2) {
            const bk = out[i], type = out[i+1];
            if (!blocks.has(bk)) blocks.set(bk, type);
          }
          dirtyChunks.add(chunkKey(rcx, rcz));
          markTuftChunkDirty(rcx, rcz);
          meshDirty = true; grassDirty = true;
        });
      })(ocx + dx, ocz + dz);
}

ensureSpawnChunks(0, 0, 2);


/* ---------- 4b. Grass detail tufts ---------- */
// Taller cross-plane (X shape) billboard so tufts look 3D from all angles.
// Two perpendicular 1.0 x 1.1 planes merged into one BufferGeometry so
// the whole field still renders in a single InstancedMesh draw call.
(function buildTuftGeo() {
  const W = 0.95, H = 1.1; // width, height of each plane
  // Two PlaneGeometry merged at 90 degrees
  const p1 = new THREE.PlaneGeometry(W, H);
  const p2 = new THREE.PlaneGeometry(W, H);
  p2.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 2));
  const merged = mergeBufferGeometries([p1, p2]);
  window._tuftGeoMerged = merged || p1; // fallback if merge unavailable
})();
// mergeBufferGeometries helper (inline, no BufferGeometryUtils import needed)
function mergeBufferGeometries(geos) {
  try {
    const positions = [], uvs = [], normals = [], indices = [];
    let vertOffset = 0;
    for (const g of geos) {
      const pos = g.attributes.position.array;
      const uv  = g.attributes.uv.array;
      const nor = g.attributes.normal.array;
      const idx = g.index ? g.index.array : null;
      for (let i = 0; i < pos.length; i++) positions.push(pos[i]);
      for (let i = 0; i < uv.length;  i++) uvs.push(uv[i]);
      for (let i = 0; i < nor.length; i++) normals.push(nor[i]);
      const vCount = pos.length / 3;
      if (idx) {
        for (let i = 0; i < idx.length; i++) indices.push(idx[i] + vertOffset);
      } else {
        for (let i = 0; i < vCount; i++) indices.push(i + vertOffset);
      }
      vertOffset += vCount;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    geo.setAttribute('uv',       new THREE.BufferAttribute(new Float32Array(uvs), 2));
    geo.setAttribute('normal',   new THREE.BufferAttribute(new Float32Array(normals), 3));
    geo.setIndex(indices);
    return geo;
  } catch(e) { return null; }
}
const tuftGeo = (function() {
  const W = 0.95, H = 1.1;
  const p1 = new THREE.PlaneGeometry(W, H);
  const p2 = new THREE.PlaneGeometry(W, H);
  p2.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 2));
  return mergeBufferGeometries([p1, p2]) || p1;
})();
const tuftMat = new THREE.MeshLambertMaterial({
  map: T.grassTuft,
  transparent: true,
  alphaTest: 0.35,
  side: THREE.DoubleSide,
  depthWrite: false,
});
let tuftMesh = null;

// Per-chunk tuft cache: chunkKey -> {positions:[Vector3], rotY:[num]}.
// Previously rebuildGrassTufts() rescanned EVERY generated chunk's full
// column range from scratch on every call — as the explored world grew,
// this got more expensive each time it ran (every ~400ms while moving),
// causing multi-second stutters. Now each chunk's tufts are computed once
// and cached; rebuilds only (re)compute chunks that are actually dirty,
// then just re-flatten the cached arrays into the InstancedMesh.
const tuftChunkCache = new Map();
const tuftDirtyChunks = new Set();
// Maps "x,z" -> topY for every live tuft — used by raycast to detect breakable tufts.
const tuftWorldMap = new Map();

function markTuftChunkDirty(cx, cz) {
  tuftDirtyChunks.add(chunkKey(cx, cz));
}

function computeTuftsForChunk(ccx, ccz) {
  // Seeded per-chunk so placement is deterministic and stable across rebuilds.
  const rng = mulberry32(98765 ^ ((ccx * 73856093) ^ (ccz * 19349663)));
  const positions = [];
  const rotY = [];
  const xs = ccx * CHUNK_SIZE, xe = xs + CHUNK_SIZE;
  const zs = ccz * CHUNK_SIZE, ze = zs + CHUNK_SIZE;
  for (let x = xs; x < xe; x++) {
    for (let z = zs; z < ze; z++) {
      // find top solid (non-water) block
      let topY = -1, topType = null;
      for (let y = MAX_TERRAIN_Y; y >= 1; y--) {
        const b = getBlock(x, y, z);
        if (b && b !== 'water') { topY = y; topType = b; break; }
      }
      if (topType !== 'grass') continue;
      // skip if there's a block directly above (e.g. tree trunk or player-built)
      if (getBlock(x, topY + 1, z)) continue;
      if (rng() < 0.4) {
        const n = 1 + Math.floor(rng() * 2);
        for (let t = 0; t < n; t++) {
          positions.push(new THREE.Vector3(
            x + 0.5 + (rng() - 0.5) * 0.5,
            topY + 1.55,
            z + 0.5 + (rng() - 0.5) * 0.5
          ));
          rotY.push(rng() * Math.PI);
        }
      }
    }
  }
  tuftChunkCache.set(chunkKey(ccx, ccz), { positions, rotY });
  // Rebuild world map entries for this chunk
  for (let x = xs; x < xe; x++)
    for (let z = zs; z < ze; z++)
      tuftWorldMap.delete(x + ',' + z);
  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];
    tuftWorldMap.set(Math.round(p.x - 0.5) + ',' + Math.round(p.z - 0.5), Math.round(p.y - 1.55));
  }
}

function rebuildGrassTufts() {
  // (Re)compute only chunks flagged dirty (new chunks, or chunks whose grass
  // may have changed due to block edits). Everything else reuses its cache.
  if (tuftDirtyChunks.size > 0) {
    for (const ck of tuftDirtyChunks) {
      const parts = ck.split(',');
      computeTuftsForChunk(+parts[0], +parts[1]);
    }
    tuftDirtyChunks.clear();
  } else if (tuftChunkCache.size === 0) {
    // First run / nothing cached yet — compute everything currently generated.
    for (const ck of generatedChunks) {
      const parts = ck.split(',');
      computeTuftsForChunk(+parts[0], +parts[1]);
    }
  }

  if (tuftMesh) {
    scene.remove(tuftMesh);
    tuftMesh.dispose && tuftMesh.dispose();
    tuftMesh = null;
  }

  // Flatten cached per-chunk data (cheap — no world scanning here).
  const positions = [];
  const rotY = [];
  for (const ck of generatedChunks) {
    const cached = tuftChunkCache.get(ck);
    if (!cached) continue;
    for (let i = 0; i < cached.positions.length; i++) {
      positions.push(cached.positions[i]);
      rotY.push(cached.rotY[i]);
    }
  }

  if (positions.length === 0) return;
  tuftMesh = new THREE.InstancedMesh(tuftGeo, tuftMat, positions.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  const axis = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < positions.length; i++) {
    q.setFromAxisAngle(axis, rotY[i]);
    m.compose(positions[i], q, s);
    tuftMesh.setMatrixAt(i, m);
  }
  tuftMesh.instanceMatrix.needsUpdate = true;
  scene.add(tuftMesh);
}
rebuildGrassTufts();

/* ---------- 7. Build merged BufferGeometry per block type ---------- */
// Face definitions: normal + 4 corner offsets (CCW when viewed from outside)
const FACES = [
  { dir:[ 1,0,0], n:[ 1,0,0], corners:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]] }, // +X
  { dir:[-1,0,0], n:[-1,0,0], corners:[[0,0,1],[0,1,1],[0,1,0],[0,0,0]] }, // -X
  { dir:[0, 1,0], n:[0, 1,0], corners:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]] }, // +Y top
  { dir:[0,-1,0], n:[0,-1,0], corners:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]] }, // -Y bottom
  { dir:[0,0, 1], n:[0,0, 1], corners:[[1,0,1],[1,1,1],[0,1,1],[0,0,1]] }, // +Z
  { dir:[0,0,-1], n:[0,0,-1], corners:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]] }, // -Z
];

// per face UVs (matching corner order)
const FACE_UV = [
  [ [0,0],[0,1],[1,1],[1,0] ],
];

function isTransparent(type) { return type === 'water' || type === 'leaves' || type === 'torch' || type === 'slab'; }

function buildMeshes() {
  // LEGACY ENTRY POINT — kept for any external callers. Now backed by the
  // chunk system: marks every chunk dirty and flushes. Returns a flat array
  // of all current chunk meshes (some callers expect a return value).
  markAllChunksDirty();
  flushDirtyChunks();
  const all = [];
  for (const arr of chunkMeshes.values()) for (const m of arr) all.push(m);
  return all;
}

// ── Chunk mesh store ───────────────────────────────────────────────────────
// chunkMeshes: chunkKey("cx,cz") -> array of Mesh objects for that chunk.
// dirtyChunks: Set of chunkKeys that need to be rebuilt on the next flush.
const chunkMeshes = new Map();
const dirtyChunks = new Set();
let meshDirty = false;       // any chunk dirty — drives the per-frame flush
let grassDirty = false;

// Build all meshes for a single chunk (cx, cz). Returns an array of Mesh
// objects (NOT yet added to the scene — caller adds them). Iterates only the
// CHUNK_SIZE × CHUNK_SIZE column range of this chunk, scanning Y up to
// CHUNK_Y_MAX. Neighbor lookups still use the global blocks Map so faces
// crossing chunk borders are culled correctly.
function buildChunkMeshes(cx, cz) {
  const xStart = cx * CHUNK_SIZE;
  const xEnd   = xStart + CHUNK_SIZE;   // exclusive
  const zStart = cz * CHUNK_SIZE;
  const zEnd   = zStart + CHUNK_SIZE;   // exclusive

  const groups = {}; // type -> {positions, normals, uvs, indices, idx}
  for (const t of Object.keys(BLOCKS)) groups[t] = geoBucket();
  function geoBucket() { return { positions:[], normals:[], uvs:[], indices:[], idx:0 }; }

  function addFace(g, x, y, z, f, type, heightScale) {
    const uv = FACE_UV[0];
    for (let i = 0; i < 4; i++) {
      const c = f.corners[i];
      const cy = c[1] === 1 ? (heightScale === 1 ? 1 : heightScale) : c[1];
      g.positions.push(x + c[0], y + cy, z + c[2]);
      g.normals.push(...f.n);
      g.uvs.push(uv[i][0], uv[i][1]);
    }
    const base = g.idx;
    g.indices.push(base, base+1, base+2, base, base+2, base+3);
    g.idx += 4;
  }

  for (let x = xStart; x < xEnd; x++) {
    for (let z = zStart; z < zEnd; z++) {
      for (let y = 0; y <= CHUNK_Y_MAX; y++) {
        const type = getBlock(x, y, z);
        if (!type) continue;
        if (type === 'sign' || type === 'torch' || type === 'bed' || type === 'door' || type === 'fence') continue; // custom sprite meshes
        if (type === 'water') {
          // only render top face of water (and skip if block above is water)
          for (const f of FACES) {
            const nx = x + f.dir[0], ny = y + f.dir[1], nz = z + f.dir[2];
            const nb = getBlock(nx, ny, nz);
            if (nb === 'water') continue;
            if (nb && nb !== 'leaves') {
              if (f.dir[1] !== 1) continue;
            }
            addFace(groups.water, x, y, z, f, type, 0.9);
          }
          continue;
        }
        if (type === 'slab') {
          // Half-height block sitting on the floor of its cell. Bottom face
          // always shows; top/side faces only show if not covered.
          for (const f of FACES) {
            const nx = x + f.dir[0], ny = y + f.dir[1], nz = z + f.dir[2];
            const nb = getBlock(nx, ny, nz);
            // Side faces (dir.y === 0): only skip if the neighbor is a slab too
            // (which would otherwise leave a sliver of empty space visible).
            if (f.dir[1] === 0 && nb === 'slab') continue;
            if (f.dir[1] === 1) {
              // Top face is always drawn at half-height (nothing above a slab
              // can hide it since it sits at y+0.5, not y+1).
            } else if (nb && !isTransparent(nb) && nb !== 'slab') {
              continue;
            }
            addFace(groups.slab, x, y, z, f, type, 0.5);
          }
          continue;
        }

        for (const f of FACES) {
          const nx = x + f.dir[0], ny = y + f.dir[1], nz = z + f.dir[2];
          const nb = getBlock(nx, ny, nz);
          if (nb && !isTransparent(nb)) continue;
          if (type === 'leaves' && nb === 'leaves') continue;
          addFace(groups[type], x, y, z, f, type, 1.0);
        }
      }
    }
  }

  const out = [];
  for (const type of Object.keys(BLOCKS)) {
    if (type === 'sign') continue;    // rendered as custom mesh
    if (type === 'ladder') continue;  // rendered as custom flat plane
    if (type === 'bed') continue;     // rendered as custom low-profile mesh
    const g = groups[type];
    if (g.positions.length === 0) continue;

    if (type === 'grass' || type === 'log' || type === 'snow') {
      // 6 materials; one geometry per type with 6 face groups for 6 materials
      const mesh = buildChunkGroupedGeometry(cx, cz, type);
      if (mesh) out.push(mesh);
    } else {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.positions, 3));
      geo.setAttribute('normal',   new THREE.Float32BufferAttribute(g.normals, 3));
      geo.setAttribute('uv',       new THREE.Float32BufferAttribute(g.uvs, 2));
      geo.setIndex(g.indices);
      geo.computeBoundingSphere();
      const mat = BLOCKS[type].mats[0];
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.type = type;
      if (type === 'water') mesh.renderOrder = 10; // render water last for transparency
      out.push(mesh);
    }
  }
  return out;
}

// Per-chunk version of buildGroupedGeometry: builds a single Mesh with 6
// material groups (one per face direction) for multi-material blocks
// (grass / log / snow). Only iterates this chunk's column range — the rest
// of the world is untouched, giving the chunk system its speedup.
function buildChunkGroupedGeometry(cx, cz, type) {
  const xStart = cx * CHUNK_SIZE, xEnd = xStart + CHUNK_SIZE;
  const zStart = cz * CHUNK_SIZE, zEnd = zStart + CHUNK_SIZE;
  const positions = [], normals = [], uvs = [];
  const faceGroups = [[],[],[],[],[],[]]; // 6 face dirs
  let idx = 0;

  for (let x = xStart; x < xEnd; x++) {
    for (let z = zStart; z < zEnd; z++) {
      for (let y = 0; y <= CHUNK_Y_MAX; y++) {
        if (getBlock(x, y, z) !== type) continue;
        for (let fi = 0; fi < FACES.length; fi++) {
          const f = FACES[fi];
          const nx = x + f.dir[0], ny = y + f.dir[1], nz = z + f.dir[2];
          const nb = getBlock(nx, ny, nz);
          if (nb && !isTransparent(nb)) continue;
          if (type === 'leaves' && nb === 'leaves') continue;
          const uv = FACE_UV[0];
          for (let i = 0; i < 4; i++) {
            const c = f.corners[i];
            positions.push(x + c[0], y + c[1], z + c[2]);
            normals.push(...f.n);
            uvs.push(uv[i][0], uv[i][1]);
          }
          const base = idx;
          faceGroups[fi].push(base, base+1, base+2, base, base+2, base+3);
          idx += 4;
        }
      }
    }
  }

  if (positions.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal',   new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv',       new THREE.Float32BufferAttribute(uvs, 2));

  let offset = 0;
  const allIdx = [];
  const groups = [];
  for (let fi = 0; fi < 6; fi++) {
    if (faceGroups[fi].length === 0) {
      groups.push({ start: offset, count: 0, materialIndex: fi });
      continue;
    }
    allIdx.push(...faceGroups[fi]);
    groups.push({ start: offset, count: faceGroups[fi].length, materialIndex: fi });
    offset += faceGroups[fi].length;
  }
  geo.setIndex(allIdx);
  for (const gr of groups) geo.addGroup(gr.start, gr.count, gr.materialIndex);

  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, BLOCKS[type].mats); // multi-material array
  mesh.userData.type = type;
  return mesh;
}

// Remove & dispose all meshes for a chunk.
function disposeChunkMeshes(cx, cz) {
  const k = chunkKey(cx, cz);
  const arr = chunkMeshes.get(k);
  if (!arr) return;
  for (const m of arr) {
    scene.remove(m);
    if (m.geometry) m.geometry.dispose();
  }
  chunkMeshes.delete(k);
}

// Rebuild a single chunk: dispose old meshes, build new ones, add to scene.
function rebuildChunk(cx, cz) {
  disposeChunkMeshes(cx, cz);
  const arr = buildChunkMeshes(cx, cz);
  for (const m of arr) scene.add(m);
  chunkMeshes.set(chunkKey(cx, cz), arr);
}

// Mark every currently-generated chunk as dirty. Used by full-world
// rebuilds (world load, TNT, large edits, multiplayer sync). With streaming
// chunk-gen there's no fixed world range anymore — "all chunks" means all
// chunks that have actually been generated so far.
function markAllChunksDirty() {
  for (const k of generatedChunks) dirtyChunks.add(k);
  meshDirty = true;
}

// Mark only the chunk(s) affected by a block edit at (x, y, z) as dirty.
// If the block sits on a chunk border, the neighbor chunk sharing that
// border face is also marked dirty (its border faces may need re-culling).
// Optional `affectsGrass` (boolean, default true) also flags grass tufts
// for rebuild — pass false when the edit definitely doesn't touch grass.
function markBlockDirty(x, y, z, affectsGrass) {
  const cx = chunkCoord(x), cz = chunkCoord(z);
  dirtyChunks.add(chunkKey(cx, cz));
  const lx = x - cx * CHUNK_SIZE;   // local x within chunk [0..CHUNK_SIZE-1]
  const lz = z - cz * CHUNK_SIZE;   // local z within chunk [0..CHUNK_SIZE-1]
  if (lx === 0)            dirtyChunks.add(chunkKey(cx - 1, cz));
  if (lx === CHUNK_SIZE-1) dirtyChunks.add(chunkKey(cx + 1, cz));
  if (lz === 0)            dirtyChunks.add(chunkKey(cx, cz - 1));
  if (lz === CHUNK_SIZE-1) dirtyChunks.add(chunkKey(cx, cz + 1));
  meshDirty = true;
  if (affectsGrass !== false) { grassDirty = true; markTuftChunkDirty(cx, cz); }
}

// Flush all dirty chunks: rebuild each and clear the set.
function flushDirtyChunks() {
  if (dirtyChunks.size === 0) { meshDirty = false; return; }
  for (const k of dirtyChunks) {
    const parts = k.split(',');
    rebuildChunk(+parts[0], +parts[1]);
  }
  dirtyChunks.clear();
  meshDirty = false;
}

// Like flushDirtyChunks, but only rebuilds up to `budget` chunks and leaves
// the rest queued for the next call. Used during movement so a big batch of
// newly-streamed chunks doesn't all mesh-rebuild in a single frame (which is
// what caused the stutter when crossing chunk borders).
function flushDirtyChunksBudgeted(budget) {
  if (dirtyChunks.size === 0) { meshDirty = false; return; }
  let n = 0;
  for (const k of Array.from(dirtyChunks)) {
    if (n >= budget) break;
    const parts = k.split(',');
    rebuildChunk(+parts[0], +parts[1]);
    dirtyChunks.delete(k);
    n++;
  }
  if (dirtyChunks.size === 0) meshDirty = false;
}

// Initial full build: mark every chunk dirty and flush right now so the
// world is visible before the first animation frame.
markAllChunksDirty();
flushDirtyChunks();

// Ocean floor under everything — visible past the world's edges as open water
// instead of a black void. Uses the water texture with a high repeat and a deep
// blue tint so it reads as ocean. The texture offset is animated in the loop.
const floorTex = T.water.clone();
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(WORLD / 2, WORLD / 2);
floorTex.needsUpdate = true;
const floorGeo = new THREE.PlaneGeometry(WORLD * 6, WORLD * 6);
floorGeo.rotateX(-Math.PI / 2);
const floor = new THREE.Mesh(floorGeo, new THREE.MeshLambertMaterial({
  map: floorTex,
  color: 0x3a6a9a,
  transparent: true,
  opacity: 0.92,
}));
floor.position.y = -0.5;
scene.add(floor);

/* ---------- 8. Player controller ---------- */
const player = {
  pos: new THREE.Vector3(0, 14, 0),
  vel: new THREE.Vector3(),
  yaw: Math.atan2(-(Math.cos(0.03 * Math.PI * 2) * 130), -55), pitch: 0,
  onGround: false,
  height: 1.7,
  width: 0.3,
  eye: 1.6,
  // --- vitals (Minecraft-style: 20 = 10 icons, each icon = 2 points) ---
  health: 20, maxHealth: 20,
  // --- armour bonus (extra max HP from wearing armour; 0 = none) ---
  armourBonus: 0,
  hunger: 20, maxHunger: 20,
  // --- XP / level (Minecraft-style) ---
  xp: 0,           // 0..1 within current level
  level: 0,        // displayed level number

  // --- fall-damage tracking ---
  fallStart: null,   // y-coord where the fall began
  hungerTimer: 0,    // accumulates dt for slow hunger drain
  regenTimer: 0,     // accumulates dt for slow health regen
  flying: false,     // fly mode toggle
  sneaking: false,   // sneak toggle
};
function spawnPlayer() {
  // find a grass top near center
  for (let r = 0; r < 6; r++) {
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
      for (let y = MAX_TERRAIN_Y + 5; y >= 1; y--) {
        const b = getBlock(x, y, z);
        if (b && b !== 'water') {
          player.pos.set(x + 0.5, y + 1 + player.height, z + 0.5);
          return;
        }
      }
    }
  }
  player.pos.set(0.5, 20, 0.5);
}
spawnPlayer();

const keys = {};
function isTypingInInput() {
  const el = document.activeElement;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
}
addEventListener('keydown', e => { if (chatOpen || isTypingInInput()) return; keys[e.code] = true; if (e.code === 'Space') e.preventDefault(); });
addEventListener('keyup',   e => { if (chatOpen || isTypingInInput()) return; keys[e.code] = false; });

// ---------- Fly toggle ----------
function setFly(enabled) {
  player.flying = enabled;
  if (enabled) {
    player.vel.y = 0;
    player.fallStart = null;
    document.getElementById('m-fly-down').classList.remove('hidden');
    document.getElementById('m-jump').textContent = '▲ UP';
  } else {
    joy.flyDown = false;
    document.getElementById('m-fly-down').classList.add('hidden');
    document.getElementById('m-jump').textContent = 'JUMP';
  }
}
addEventListener('keydown', e => {
  if (chatOpen || isTypingInInput()) return;
  if (e.code === 'KeyF' && (locked || isMobile())) {
    setFly(!player.flying);
  }
});

// pointer lock
const canvas = renderer.domElement;
let locked = false;
canvas.addEventListener('click', () => { if (!locked && !isMobile()) canvas.requestPointerLock(); });
document.addEventListener('pointerlockchange', () => {
  locked = (document.pointerLockElement === canvas);
  if (!locked) {
    if (chatOpen) closeChat();
    // Only show pause menu when a world is loaded (overlay is hidden)
    if (overlay.classList.contains('hidden')) openPauseMenu();
  } else { closePauseMenu(); hideOverlay(); showChatHint(); }
});
document.addEventListener('mousemove', e => {
  if (!locked) return;
  player.yaw   -= e.movementX * getMouseSens();
  player.pitch -= e.movementY * getMouseSens();
  player.pitch = Math.max(-Math.PI/2 + 0.01, Math.min(Math.PI/2 - 0.01, player.pitch));
});

/* ---------- 9. Collision ---------- */
function solidAt(x, y, z) {
  const b = getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
  if (b === 'door') {
    const k = key(Math.floor(x), Math.floor(y), Math.floor(z));
    return !doorOpen.get(k); // solid only while closed
  }
  // Doors are 2 blocks tall visually — also block the empty space above a
  // closed door's base block (mirrors vanilla Minecraft door collision).
  const below = getBlock(Math.floor(x), Math.floor(y) - 1, Math.floor(z));
  if (!b && below === 'door') {
    const k = key(Math.floor(x), Math.floor(y) - 1, Math.floor(z));
    return !doorOpen.get(k);
  }
  if (!b) return false;
  if (b === 'water' || b === 'torch' || b === 'ladder' || b === 'bed') return false;
  return true; // includes 'slab' — visually half-height but solid for collision (simplified)
}
function collidesPlayer(px, py, pz) {
  const w = player.width, h = player.height;
  const minX = Math.floor(px - w), maxX = Math.floor(px + w);
  const minY = Math.floor(py - h), maxY = Math.floor(py + 0.1);
  const minZ = Math.floor(pz - w), maxZ = Math.floor(pz + w);
  for (let x = minX; x <= maxX; x++)
    for (let y = minY; y <= maxY; y++)
      for (let z = minZ; z <= maxZ; z++)
        if (solidAt(x + 0.5, y + 0.5, z + 0.5)) return true;
  return false;
}

function moveAndCollide(dt) {
  const speed = 4.3;
  const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right   = new THREE.Vector3( Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const move = new THREE.Vector3();
  if (keys['KeyW']) move.add(forward);
  if (keys['KeyS']) move.sub(forward);
  if (keys['KeyD']) move.add(right);
  if (keys['KeyA']) move.sub(right);

  // joystick input (mobile)
  if (joy.active) {
    move.add(forward.clone().multiplyScalar(-joy.y));
    move.add(right.clone().multiplyScalar(joy.x));
  }
  // D-pad input (mobile)
  if (dpadState.up)    move.add(forward);
  if (dpadState.down)  move.sub(forward);
  if (dpadState.right) move.add(right);
  if (dpadState.left)  move.sub(right);

  // Keyboard sneak: hold Shift while on ground (desktop)
  if (!player.flying) {
    if ((keys['ShiftLeft'] || keys['ShiftRight']) && player.onGround) {
      player.sneaking = true;
    } else if (!(keys['ShiftLeft'] || keys['ShiftRight'])) {
      // Only clear keyboard-sneak if not mobile-sneaking
      // (mobile sneak toggled separately via dpad center)
    }
  }

  // Sneak cancels when going airborne; sync UI
  if (player.sneaking && !player.onGround) {
    player.sneaking = false;
    const ce = document.getElementById('dpad-center');
    const sl = document.getElementById('sneak-label');
    if (ce) ce.classList.remove('sneaking');
    if (sl) sl.classList.remove('active');
  }

  const sneakMult = player.sneaking ? 0.3 : 1.0;
  if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed * sneakMult * dt);

  if (player.flying) {
    // ---- FLY MODE: no gravity, free vertical movement ----
    player.vel.y = 0;
    let flyVert = 0;
    if (keys['Space'] || joy.jump)                                flyVert =  1;
    if (keys['ShiftLeft'] || keys['ShiftRight'] || joy.flyDown)  flyVert = -1;
    const FLY_SPEED = 6;
    // horizontal
    let nx = player.pos.x + move.x;
    if (!collidesPlayer(nx, player.pos.y, player.pos.z)) player.pos.x = nx;
    let nz = player.pos.z + move.z;
    if (!collidesPlayer(player.pos.x, player.pos.y, nz)) player.pos.z = nz;
    // vertical
    let ny = player.pos.y + flyVert * FLY_SPEED * dt;
    if (!collidesPlayer(player.pos.x, ny, player.pos.z)) player.pos.y = ny;
    player.onGround = false;
    player.fallStart = null;
  } else {
  // ---- NORMAL MODE ----

  // Water immersion check (feet block or mid-body block)
  const _wbx = Math.floor(player.pos.x), _wbz = Math.floor(player.pos.z);
  const _feetY = Math.floor(player.pos.y - player.height + 0.1);
  const _midY  = Math.floor(player.pos.y - player.height * 0.5);
  const inWater = getBlock(_wbx, _feetY, _wbz) === 'water'
               || getBlock(_wbx, _midY,  _wbz) === 'water';

  // Ladder climbing check — scan from feet to head
  let onLadder = false;
  for (let ldy = 0; ldy <= Math.ceil(player.height); ldy++) {
    if (getBlock(_wbx, Math.floor(player.pos.y - player.height + ldy), _wbz) === 'ladder') {
      onLadder = true; break;
    }
  }

  if (inWater) {
    // Buoyancy: net upward force makes player float to surface
    // Equilibrium speed = net_force / drag_coeff = 4/5 ≈ 0.8 m/s upward
    player.vel.y -= 22 * dt;        // gravity
    player.vel.y += 26 * dt;        // buoyancy (net +4 upward)
    player.vel.y -= player.vel.y * 5 * dt; // water drag
    player.vel.y = Math.max(-3, Math.min(5, player.vel.y));

    // Swim up with Space / jump button
    if (keys['Space'] || joy.jump) player.vel.y = Math.max(player.vel.y, 3.0);
    // Sink with sneak
    if (player.sneaking || keys['ShiftLeft'] || keys['ShiftRight']) player.vel.y = -2.0;
    // D-pad jump button also swims up
    if (joy.jump) player.vel.y = Math.max(player.vel.y, 3.0);

    // Slow horizontal movement in water
    move.multiplyScalar(0.45);

    player.fallStart = null; // no fall damage entering water
    playSound('sfx-splash', 0.7);
  } else if (onLadder) {
    // ---- LADDER CLIMBING: cancel gravity, move vertically with Space/Shift ----
    const CLIMB_SPEED = 3.2;
    player.vel.y = 0;
    if (keys['Space'] || joy.jump) {
      player.vel.y = CLIMB_SPEED;
    } else if (keys['ShiftLeft'] || keys['ShiftRight'] || joy.flyDown) {
      player.vel.y = -CLIMB_SPEED;
    }
    player.fallStart = null;
    player.onGround = false;
  } else {
    // gravity
    player.vel.y -= 22 * dt;
    if (player.vel.y < -30) player.vel.y = -30;

    // jump
    if ((keys['Space'] || joy.jump) && player.onGround) {
      player.vel.y = 7.6;
      player.onGround = false;
    }
  }

  // Sneak edge prevention: check all 4 foot corners for solid ground below
  function hasGroundBelow(px, py, pz) {
    const w = player.width;
    const feetY = Math.floor(py - player.height - 0.1);
    const corners = [
      [px - w, pz - w], [px + w, pz - w],
      [px - w, pz + w], [px + w, pz + w]
    ];
    return corners.some(([cx, cz]) => solidAt(Math.floor(cx) + 0.5, feetY + 0.5, Math.floor(cz) + 0.5));
  }

  // X axis
  let nx = player.pos.x + move.x;
  if (!collidesPlayer(nx, player.pos.y, player.pos.z)) {
    if (!player.sneaking || !player.onGround || hasGroundBelow(nx, player.pos.y, player.pos.z)) {
      player.pos.x = nx;
    }
  }
  // Z axis
  let nz = player.pos.z + move.z;
  if (!collidesPlayer(player.pos.x, player.pos.y, nz)) {
    if (!player.sneaking || !player.onGround || hasGroundBelow(player.pos.x, player.pos.y, nz)) {
      player.pos.z = nz;
    }
  }
  // Y axis
  let ny = player.pos.y + player.vel.y * dt;
  player.onGround = false;
  if (!collidesPlayer(player.pos.x, ny, player.pos.z)) {
    player.pos.y = ny;
    // Track fall start: when beginning to descend
    if (player.vel.y < 0 && player.fallStart === null) {
      player.fallStart = player.pos.y;
    }
  } else {
    if (player.vel.y < 0) {
      player.onGround = true;
      // Compute fall damage on landing
      if (player.fallStart !== null) {
        const fallDist = player.fallStart - player.pos.y;
        // 3-block fall = no damage; >3 blocks = (dist-3) damage
        if (fallDist > 3.5) {
          const dmg = Math.floor(fallDist - 3);
          damagePlayer(dmg, 'fell from a high place');
        }
        player.fallStart = null;
      }
    }
    player.vel.y = 0;
  }
  // floor safety
  if (player.pos.y < -5) {
    player.vel.set(0,0,0);
    player.fallStart = null;
    damagePlayer(player.maxHealth, 'fell out of the world');
  }

  } // end normal mode

  // Footstep audio: when on ground & moving horizontally, play footstep sound
  // for the surface block type beneath the player.
  if (player.onGround && move.lengthSq() > 0) {
    const bx = Math.floor(player.pos.x);
    const by = Math.floor(player.pos.y - player.height - 0.1);
    const bz = Math.floor(player.pos.z);
    const surface = getBlock(bx, by, bz) || 'grass';
    // Map grass top to a "grass" footstep
    SFX.footstep(surface === 'water' ? 'grass' : surface);
  }

  // --- Vitals tick ---
  // Slow hunger drain: -1 hunger per ~25 s when moving, ~50 s when idle.
  player.hungerTimer += dt;
  const drainInterval = move.lengthSq() > 0 ? 25 : 50;
  if (player.hungerTimer >= drainInterval) {
    player.hungerTimer = 0;
    if (player.hunger > 0) {
      player.hunger = Math.max(0, player.hunger - 1);
      updateHungerIcons();
    }
  }
  // Health regen: if hunger >= 18 and not full health, heal 1 hp per ~3 s.
  if (player.hunger >= 18 && player.health < player.maxHealth + (player.armourBonus || 0)) {
    player.regenTimer += dt;
    if (player.regenTimer >= 3) {
      player.regenTimer = 0;
      player.health = Math.min(player.maxHealth + (player.armourBonus || 0), player.health + 1);
      updateHeartIcons();
    }
  } else {
    player.regenTimer = 0;
  }
  // Starvation: if hunger is 0, lose 1 hp per ~4 s down to 1 hp (don't die from it).
  if (player.hunger === 0 && player.health > 1) {
    player.regenTimer += dt;
    if (player.regenTimer >= 4) {
      player.regenTimer = 0;
      player.health = Math.max(1, player.health - 1);
      updateHeartIcons();
    }
  }
}

/* Damage player by n HP, clamp to 0; show game over if dead. Triggers heart refresh. */
function damagePlayer(n, reason) {
  if (n <= 0) return;
  player.health = Math.max(0, player.health - n);
  updateHeartIcons();
  if (player.health <= 0) {
    showGameOver(reason || 'took damage');
  }
}

/* Show the game over screen with Minecraft-style death message */
function showGameOver(reason) {
  if (currentGameMode !== 'survival') return; // no death in creative
  const name = 'Player';
  const goScreen = document.getElementById('gameover-screen');
  document.getElementById('gameover-msg').textContent = name + ' ' + reason;
  document.getElementById('gameover-score').textContent =
    'Score: 0';
  if (document.pointerLockElement) document.exitPointerLock();
  document.getElementById('hud-bottom').classList.add('hidden');
  document.getElementById('hearts').classList.add('hidden');
  document.getElementById('hunger').classList.add('hidden');
  goScreen.classList.remove('hidden');
  // Slight delay so transition animates in
  requestAnimationFrame(() => { goScreen.classList.add('show'); });
}

function hideGameOver() {
  const goScreen = document.getElementById('gameover-screen');
  goScreen.classList.remove('show');
  setTimeout(() => {
    goScreen.classList.add('hidden');
    document.getElementById('hud-bottom').classList.remove('hidden');
    document.getElementById('hearts').classList.remove('hidden');
    document.getElementById('hunger').classList.remove('hidden');
  }, 400);
}

function doRespawn() {
  recomputeArmourBonus();
  player.health = player.maxHealth + (player.armourBonus || 0);
  player.hunger = player.maxHunger;
  updateHeartIcons();
  updateHungerIcons();
  spawnPlayer();
  player.vel.set(0,0,0);
  player.fallStart = null;
  hideGameOver();
  if (!isMobile()) canvas.requestPointerLock();
}

/* ---------- 10. Camera & look ---------- */
function updateCamera(dt) {
  const sneakEyeOffset = player.sneaking ? -0.35 : 0;
  const eyeY = player.pos.y + player.eye - player.height + sneakEyeOffset;
  const dir = new THREE.Vector3(
    -Math.sin(player.yaw) * Math.cos(player.pitch),
    Math.sin(player.pitch),
    -Math.cos(player.yaw) * Math.cos(player.pitch)
  );

  if (settings.cameraMode === 'third') {
    // Camera behind and above player (opposite of forward direction)
    const flatDir = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const thirdPos = new THREE.Vector3(
      player.pos.x - flatDir.x * 4,
      eyeY + 2.5,
      player.pos.z - flatDir.z * 4
    );
    const camBlock = getBlock(Math.floor(thirdPos.x), Math.floor(thirdPos.y), Math.floor(thirdPos.z));
    if (camBlock && camBlock !== 'water') thirdPos.y += 1.5;
    camera.position.copy(thirdPos);
    camera.lookAt(player.pos.x, eyeY + 0.3, player.pos.z);
    handContainer.visible = false;

    // Show and update local player model
    localPlayerModel.visible = true;
    localPlayerModel.position.set(player.pos.x, player.pos.y - player.height, player.pos.z);
    localPlayerModel.rotation.y = player.yaw + Math.PI; // face forward

    // Walk animation
    const isMoving = (keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'] ||
                      (joy.active && (Math.abs(joy.x) > 0.1 || Math.abs(joy.y) > 0.1)) ||
                      dpadState.up || dpadState.down || dpadState.left || dpadState.right);
    const dtt = dt || 0.016;
    localSwingPhase += dtt * (isMoving && player.onGround ? 8 : 0);
    const targetAmp = (isMoving && player.onGround) ? 0.6 : 0;
    localSwingAmp += (targetAmp - localSwingAmp) * Math.min(1, dtt * 6);
    const swing = Math.sin(localSwingPhase) * localSwingAmp;
    const parts = localPlayerModel.userData.parts;
    parts.legL.rotation.x =  swing;
    parts.legR.rotation.x = -swing;
    parts.armL.rotation.x = -swing;
    parts.armR.rotation.x =  swing;
  } else {
    camera.position.set(player.pos.x, eyeY, player.pos.z);
    camera.lookAt(camera.position.clone().add(dir));
    handContainer.visible = true;
    localPlayerModel.visible = false;
  }
}

/* ---------- 11. Block targeting (raycast) ---------- */
const raycaster = new THREE.Raycaster();
raycaster.far = 6;
let targetBlock = null; // {x,y,z, nx,ny,nz (face normal), point}
let targetTuft  = null; // {x,z,y} 2014 grass tuft being aimed at

function raycastTarget() {
  targetTuft = null;
  const origin = camera.position.clone();
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  // DDA voxel traversal
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x), stepY = Math.sign(dir.y), stepZ = Math.sign(dir.z);
  const tDeltaX = stepX !== 0 ? Math.abs(1 / dir.x) : Infinity;
  const tDeltaY = stepY !== 0 ? Math.abs(1 / dir.y) : Infinity;
  const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dir.z) : Infinity;
  let tMaxX = stepX > 0 ? (x + 1 - origin.x) * tDeltaX : (origin.x - x) * tDeltaX;
  let tMaxY = stepY > 0 ? (y + 1 - origin.y) * tDeltaY : (origin.y - y) * tDeltaY;
  let tMaxZ = stepZ > 0 ? (z + 1 - origin.z) * tDeltaZ : (origin.z - z) * tDeltaZ;
  if (stepX === 0) tMaxX = Infinity;
  if (stepY === 0) tMaxY = Infinity;
  if (stepZ === 0) tMaxZ = Infinity;

  let lastFace = { x:0, y:0, z:0 };
  let t = 0;
  let lastTorch = null; // remember nearest torch passed through for fallback targeting
  for (let i = 0; i < 80 && t < 6; i++) {
    const b = getBlock(x, y, z);
    if (b === 'torch' && !lastTorch) {
      // Remember the first torch encountered so we can still target it for breaking
      lastTorch = { x, y, z, nx:lastFace.x, ny:lastFace.y, nz:lastFace.z };
      // If we're close to the torch, prefer targeting it directly rather than
      // whatever solid block happens to be behind it along the ray.
      if (t < 4.5) { targetBlock = lastTorch; return; }
    }
    if (b && b !== 'water' && b !== 'torch') {
      targetBlock = { x, y, z, nx:lastFace.x, ny:lastFace.y, nz:lastFace.z };
      return;
    }
    if (tMaxX < tMaxY && tMaxX < tMaxZ) {
      x += stepX; t = tMaxX; tMaxX += tDeltaX;
      lastFace = { x:-stepX, y:0, z:0 };
    } else if (tMaxY < tMaxZ) {
      y += stepY; t = tMaxY; tMaxY += tDeltaY;
      lastFace = { x:0, y:-stepY, z:0 };
    } else {
      z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ;
      lastFace = { x:0, y:0, z:-stepZ };
    }
  }
  // No solid block found — fall back to the nearest torch so player can still break it
  targetBlock = lastTorch || null;

  // Also check for a grass tuft in front of the player (within 4 blocks).
  // Walk the ray in 0.25-block steps and test each XZ cell for a tuft.
  if (!targetBlock) {
    const steps = 16;
    for (let s = 1; s <= steps; s++) {
      const tx = Math.floor(origin.x + dir.x * s * 0.25);
      const tz = Math.floor(origin.z + dir.z * s * 0.25);
      const key = tx + ',' + tz;
      if (tuftWorldMap.has(key)) {
        const ty = tuftWorldMap.get(key);
        const py = origin.y + dir.y * s * 0.25;
        // Only target if the ray is within the tuft height range (topY+1 to topY+2.1)
        if (py >= ty + 0.9 && py <= ty + 2.2) {
          targetTuft = { x: tx, z: tz, y: ty };
          break;
        }
      }
    }
  }
}

/* ---------- 10. Block highlight & breaking animation ---------- */
const hlGeo = new THREE.BoxGeometry(1.001, 1.001, 1.001);
const hlEdges = new THREE.EdgesGeometry(hlGeo);
const hlMat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2, depthTest:true });
const highlight = new THREE.LineSegments(hlEdges, hlMat);
highlight.visible = false;
scene.add(highlight);

// Crack overlay: 10 stages of progressive crack textures applied to a slightly
// larger transparent box placed over the targeted block while breaking.
const CRACK_STAGES = 10;
const crackTextures = [];
for (let i = 0; i < CRACK_STAGES; i++) {
  const tex = new THREE.CanvasTexture(texCracks(i));
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  crackTextures.push(tex);
}
const crackMat = new THREE.MeshBasicMaterial({
  map: crackTextures[0],
  transparent: true,
  opacity: 0.9,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});
const crackMesh = new THREE.Mesh(new THREE.BoxGeometry(1.005, 1.005, 1.005), crackMat);
crackMesh.visible = false;
scene.add(crackMesh);

// Breaking state. `breaking` holds the current target + accumulated time.
// `breakDuration` depends on block type (harder blocks take longer).
const BREAK_DURATIONS = { stone: 1.2, log: 0.9, birchLog: 0.9, dirt: 0.55, grass: 0.55, sand: 0.45, leaves: 0.3, birchLeaves: 0.3, water: 0.1, torch: 0.05, ladder: 0.25, bed: 0.4, door: 0.5, slab: 0.5, fence: 0.6, furnace: 1.5, furnaceLit: 1.5, cobble: 1.4, craftingTable: 1.0, chest: 1.0 };
// Blocks that need a pickaxe to actually yield a drop (like real Minecraft).
// Breaking them bare-handed still removes the block, but MUCH slower, and
// nothing drops — you need a pickaxe equipped in your hand slot.
const PICKAXE_REQUIRED = new Set(['stone', 'cobble', 'coalOre', 'ironOre', 'diamondOre', 'ironBlock', 'goldBlock', 'diamondBlock', 'furnace', 'furnaceLit']);
// Ore/blocks that need a specific pickaxe TIER to drop anything at all
// (like real Minecraft: stone pickaxe can't mine diamond, etc).
// Here: wood pickaxe mines everything except diamond ore/block, which needs iron+.
const IRON_TIER_REQUIRED = new Set(['diamondOre', 'diamondBlock']);
const PICKAXE_TIERS = { pickaxe: 1, iron_pickaxe: 2, diamond_pickaxe: 3 };
// Relative mining speed multiplier per tier (higher tier = faster on hard blocks)
const PICKAXE_SPEED = { pickaxe: 1, iron_pickaxe: 1.6, diamond_pickaxe: 2.4 };
const BARE_HAND_MULTIPLIER = 4; // how much longer pickaxe-needing blocks take with bare hands
function heldPickaxeTier() {
  const held = HOTBAR[selectedSlot];
  return PICKAXE_TIERS[held] || 0;
}
function isHoldingPickaxe() {
  return heldPickaxeTier() > 0;
}
function hasRequiredPickaxeTier(blockType) {
  if (IRON_TIER_REQUIRED.has(blockType)) return heldPickaxeTier() >= 2;
  return true;
}
function getBreakDuration(blockType) {
  const base = BREAK_DURATIONS[blockType] || 0.6;
  if (PICKAXE_REQUIRED.has(blockType)) {
    const tier = heldPickaxeTier();
    if (tier === 0) return base * BARE_HAND_MULTIPLIER;
    const held = HOTBAR[selectedSlot];
    return base / (PICKAXE_SPEED[held] || 1);
  }
  return base;
}
let breaking = null;       // { x, y, z, duration, t }
let mouseDown = false;     // left mouse button held

function startBreaking() {
  if (!targetBlock) { stopBreaking(); return; }
  const { x, y, z } = targetBlock;
  const b = getBlock(x, y, z);
  if (!b || b === 'bedrock') {
    stopBreaking();
    if (b === 'bedrock') showActionMessage('Cannot break bedrock');
    return;
  }
  // (Re)start if target changed. Require the new target to persist for a
  // couple frames before resetting progress — single-frame raycast jitter
  // (e.g. aiming at a block edge/corner) shouldn't wipe break progress.
  if (!breaking || breaking.x !== x || breaking.y !== y || breaking.z !== z) {
    if (breaking && breaking.pendingX === x && breaking.pendingY === y && breaking.pendingZ === z) {
      breaking.pendingCount = (breaking.pendingCount || 0) + 1;
    } else if (breaking) {
      breaking.pendingX = x; breaking.pendingY = y; breaking.pendingZ = z; breaking.pendingCount = 1;
    }
    if (!breaking || breaking.pendingCount >= 3) {
      breaking = { x, y, z, duration: getBreakDuration(b), t: 0 };
      updateCrackOverlay();
      if (currentGameMode === 'survival' && PICKAXE_REQUIRED.has(b) && !isHoldingPickaxe()) {
        showActionMessage('Need a pickaxe to collect this');
      } else if (currentGameMode === 'survival' && !hasRequiredPickaxeTier(b)) {
        showActionMessage('Need an iron pickaxe or better');
      }
    }
  } else {
    // Target confirmed stable again — clear any pending-switch tracking.
    breaking.pendingCount = 0;
  }
}
function stopBreaking() {
  if (breaking) {
    breaking = null;
    crackMesh.visible = false;
  }
}

function breakGrassTuft(x, z) {
  const key = x + ',' + z;
  if (!tuftWorldMap.has(key)) return;
  const topY = tuftWorldMap.get(key);
  tuftWorldMap.delete(key);
  // Remove from chunk cache so it stays broken
  const ck = chunkKey(Math.floor(x / CHUNK_SIZE), Math.floor(z / CHUNK_SIZE));
  const cached = tuftChunkCache.get(ck);
  if (cached) {
    const keep = { positions: [], rotY: [] };
    for (let i = 0; i < cached.positions.length; i++) {
      const p = cached.positions[i];
      if (Math.round(p.x - 0.5) === x && Math.round(p.z - 0.5) === z) continue;
      keep.positions.push(p);
      keep.rotY.push(cached.rotY[i]);
    }
    tuftChunkCache.set(ck, keep);
  }
  // Drop seeds (like Minecraft tall grass)
  if (Math.random() < 0.12) spawnDrop(x + 0.5, topY + 1.5, z + 0.5, 'seeds');
  SFX.break('grass');
  flashBreak();
  rebuildGrassTufts();
}
function updateCrackOverlay() {
  if (!breaking) { crackMesh.visible = false; return; }
  const progress = Math.min(breaking.t / breaking.duration, 1);
  const stage = Math.min(CRACK_STAGES - 1, Math.floor(progress * CRACK_STAGES));
  crackMesh.position.set(breaking.x + 0.5, breaking.y + 0.5, breaking.z + 0.5);
  crackMesh.material.map = crackTextures[stage];
  crackMesh.material.needsUpdate = true;
  crackMesh.visible = true;
}
function tickBreaking(dt) {
  if (!mouseDown && !joy.breakBtn) { stopBreaking(); return; }
  // Tuft break — instant (like Minecraft tall grass)
  if (!targetBlock && targetTuft) {
    breakGrassTuft(targetTuft.x, targetTuft.z);
    return;
  }
  if (!targetBlock) { stopBreaking(); return; }
  startBreaking();
  if (!breaking) return;
  breaking.t += dt;
  updateCrackOverlay();
  if (breaking.t >= breaking.duration) {
    breakBlockNow(breaking.x, breaking.y, breaking.z);
    stopBreaking();
  }
}

function updateHighlight() {
  raycastTarget();
  if (targetBlock) {
    highlight.position.set(targetBlock.x + 0.5, targetBlock.y + 0.5, targetBlock.z + 0.5);
    highlight.scale.set(1, 1, 1);
    highlight.visible = true;
  } else if (targetTuft) {
    // Show a thin highlight box over the tuft (tall, narrow)
    highlight.position.set(targetTuft.x + 0.5, targetTuft.y + 1.55, targetTuft.z + 0.5);
    highlight.scale.set(0.55, 1.1, 0.55);
    highlight.visible = true;
  } else {
    highlight.visible = false;
    stopBreaking();
  }
}

/* ---------- 11. Break / place ---------- */
// `breakBlockNow` is called when the hold-to-break timer completes.
// It removes the block, rebuilds meshes, and plays a break sound.
function explodeTNT(cx, cy, cz) {
  const RADIUS = 3;
  for (let dx = -RADIUS; dx <= RADIUS; dx++) {
    for (let dy = -RADIUS; dy <= RADIUS; dy++) {
      for (let dz = -RADIUS; dz <= RADIUS; dz++) {
        if (dx*dx + dy*dy + dz*dz > RADIUS*RADIUS) continue;
        const bx = cx+dx, by = cy+dy, bz = cz+dz;
        const b = getBlock(bx, by, bz);
        if (b && b !== 'bedrock') {
          delBlock(bx, by, bz);
          if (currentSingleplayerWorldId) worldMods.set(key(bx,by,bz), null);
          // Mark this destroyed block's chunk(s) dirty so only the affected
          // chunks rebuild (TNT affects a 7×7×7 area = at most ~4 chunks).
          markBlockDirty(bx, by, bz, b === 'grass');
        }
      }
    }
  }
  if (currentSingleplayerWorldId) saveWorldMods(currentSingleplayerWorldId);
  // Damage player if close
  const pd = Math.sqrt((player.pos.x-cx)**2 + (player.pos.y-cy)**2 + (player.pos.z-cz)**2);
  if (pd < RADIUS + 1.5) damagePlayer(Math.ceil((RADIUS + 1.5 - pd) * 3.5), 'was blown up');
  SFX.explosion();
  // Screen flash
  const fl = document.getElementById('break-flash');
  fl.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;background:rgba(255,200,60,0.55);border:none;opacity:1;transition:none;z-index:9;pointer-events:none;';
  requestAnimationFrame(() => {
    fl.style.transition = 'opacity 0.45s ease-out';
    fl.style.opacity = '0';
    setTimeout(() => { fl.style.cssText = ''; }, 500);
  });
}

function breakBlockNow(x, y, z) {
  const __mpPrevType = getBlock(x, y, z);
  __breakBlockNowImpl(x, y, z);
  if (MP.active && __mpPrevType && __mpPrevType !== 'bedrock' && getBlock(x, y, z) === undefined) {
    mpBroadcastBlock(x, y, z, null);
  }
}
function __breakBlockNowImpl(x, y, z) {
  const b = getBlock(x, y, z);
  if (!b || b === 'bedrock') return; // bedrock protected
  if (b === 'tnt') { delBlock(x,y,z); if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); } explodeTNT(x,y,z); return; }
  delBlock(x, y, z);
  if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
  // Remove sign mesh and data if breaking a sign
  if (b === 'sign') {
    removeSignMesh(x, y, z);
    signTexts.delete(key(x,y,z));
    signFacings.delete(key(x,y,z));
    saveSignData();
    triggerSwing();
    flashBreak(); SFX.break('log');
    return;
  }
  if (b === 'torch') {
    delBlock(x, y, z);
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
    removeTorchMesh(x, y, z);
    spawnDrop(x, y, z, 'torch');
    triggerSwing();
    flashBreak(); SFX.break('log');
    return;
  }
  if (b === 'ladder') {
    delBlock(x, y, z);
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
    removeLadderMesh(x, y, z);
    ladderFacings.delete(key(x,y,z));
    saveLadderData();
    spawnDrop(x, y, z, 'ladder');
    triggerSwing();
    flashBreak(); SFX.break('log');
    return;
  }
  if (b === 'bed') {
    delBlock(x, y, z);
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
    removeBedMesh(x, y, z);
    bedFacings.delete(key(x,y,z));
    saveBedData();
    spawnDrop(x, y, z, 'bed');
    triggerSwing();
    flashBreak(); SFX.break('log');
    return;
  }
  if (b === 'door') {
    delBlock(x, y, z);
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
    removeDoorMesh(x, y, z);
    doorFacings.delete(key(x,y,z));
    doorOpen.delete(key(x,y,z));
    saveDoorData();
    spawnDrop(x, y, z, 'door');
    triggerSwing();
    flashBreak(); SFX.break('log');
    return;
  }
  if (b === 'fence') {
    delBlock(x, y, z);
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
    removeFenceMesh(x, y, z);
    for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (getBlock(x+dx, y, z+dz) === 'fence') buildFenceMesh(x+dx, y, z+dz);
    }
    spawnDrop(x, y, z, 'fence');
    triggerSwing();
    flashBreak(); SFX.break('log');
    return;
  }
  // Furnace (lit or unlit): drop the furnace block + spill its contents.
  // The lit block type is converted to a plain 'furnace' drop so the player
  // picks up a furnace, not a "furnaceLit" item.
  if (b === 'furnace' || b === 'furnaceLit') {
    delBlock(x, y, z);
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), null); saveWorldMods(currentSingleplayerWorldId); }
    // If furnace UI was open for this block, close it.
    if (furnaceOpen && currentFurnaceKey === key(x,y,z)) closeFurnace();
    // Spill contents as item drops.
    const fs = furnaceStates.get(key(x,y,z));
    if (fs) {
      if (fs.input)  spawnDrop(x, y + 0.4, z, fs.input);
      if (fs.fuel)   spawnDrop(x, y + 0.4, z, fs.fuel);
      if (fs.output) spawnDrop(x, y + 0.4, z, fs.output);
      furnaceStates.delete(key(x,y,z));
      saveFurnaceData();
    }
    if (currentGameMode !== 'survival' || isHoldingPickaxe()) {
      spawnDrop(x, y, z, 'furnace');
    }
    markBlockDirty(x, y, z, false);
    triggerSwing();
    flashBreak(); SFX.break('stone');
    return;
  }
  const needsPickaxe = PICKAXE_REQUIRED.has(b) && currentGameMode === 'survival';
  const hasPickaxe = isHoldingPickaxe() && hasRequiredPickaxeTier(b);
  if (!needsPickaxe || hasPickaxe) {
    spawnDrop(x, y, z, b);
  }
  // Leaves have a 30% chance to drop an apple (like real Minecraft oak leaves)
  if ((b === 'leaves' || b === 'birchLeaves') && Math.random() < 0.30) {
    spawnDrop(x, y + 0.2, z, 'apple');
  }
  // Grass tufts affected if breaking a grass block or block above grass.
  // Use chunk-local rebuild: only the block's chunk (+ any border neighbor)
  // is marked dirty, so a single block break is ~16× cheaper than before.
  markBlockDirty(x, y, z, b === 'grass' || getBlock(x, y - 1, z) === 'grass');
  flashBreak();
  SFX.break(b);
  // Award XP: ores and stone give XP, grass/leaves don't
  if (typeof addXP === 'function') {
    if (b === 'coalOre')      addXP(0.20);
    else if (b === 'ironOre')  addXP(0.25);
    else if (b === 'stone' || b === 'cobble' || b === 'gravel') addXP(0.02);
    else if (b === 'log' || b === 'birchLog') addXP(0.05);
    else if (b === 'diamondBlock' || b === 'goldBlock' || b === 'ironBlock') addXP(0.50);
  }
  triggerSwing();
}

// Legacy `breakBlock` — kept for one-shot triggers (e.g. legacy mobile tap),
// but now also routes through the timed break for consistency.
function breakBlock() {
  if (!targetBlock) return;
  startBreaking();
  // For one-tap callers, immediately tick once; the rest happens on hold.
  if (breaking) {
    breaking.t = Math.max(breaking.t, breaking.duration * 0.5);
    updateCrackOverlay();
  }
}
function eatMeat() {
  if (player.hunger >= player.maxHunger) return;
  player.hunger = Math.min(player.maxHunger, player.hunger + 6);
  updateHungerIcons();
  survivalCounts['meat'] = Math.max(0, (survivalCounts['meat'] || 1) - 1);
  if (survivalCounts['meat'] <= 0) {
    const idx = HOTBAR.indexOf('meat');
    if (idx !== -1) {
      HOTBAR[idx] = undefined;
      const slot = hotbarEl.children[idx];
      if (slot) { slot.querySelector('canvas.icon')?.remove(); slot.querySelector('.count-badge')?.remove(); slot.onclick = null; slot.ontouchstart = null; }
    }
    delete survivalCounts['meat'];
  } else {
    const idx = HOTBAR.indexOf('meat');
    const badge = idx >= 0 && hotbarEl.children[idx]?.querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts['meat'];
  }
  SFX.break('leaves');
  startEating();
}
// Consume one unit of a held/placeable block type from the player's inventory.
// Survival-only (creative has unlimited blocks). Removes the hotbar slot
// entirely once the count reaches zero, matching the eat*() consumable pattern.
function consumeHeldBlock(type) {
  if (currentGameMode !== 'survival') return; // creative mode: unlimited blocks
  if (!type) return;
  survivalCounts[type] = Math.max(0, (survivalCounts[type] || 1) - 1);
  const idx = HOTBAR.indexOf(type);
  if (survivalCounts[type] <= 0) {
    delete survivalCounts[type];
    if (idx !== -1) {
      HOTBAR[idx] = undefined;
      const slot = hotbarEl.children[idx];
      if (slot) { slot.querySelector('canvas.icon')?.remove(); slot.querySelector('.count-badge')?.remove(); slot.onclick = null; slot.ontouchstart = null; }
    }
    updateHeldItem();
  } else {
    const badge = idx >= 0 && hotbarEl.children[idx]?.querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts[type];
  }
}

function eatRawMeat() {
  if (player.hunger >= player.maxHunger) return;
  player.hunger = Math.min(player.maxHunger, player.hunger + 3);
  updateHungerIcons();
  survivalCounts['raw_meat'] = Math.max(0, (survivalCounts['raw_meat'] || 1) - 1);
  if (survivalCounts['raw_meat'] <= 0) {
    const idx = HOTBAR.indexOf('raw_meat');
    if (idx !== -1) {
      HOTBAR[idx] = undefined;
      const slot = hotbarEl.children[idx];
      if (slot) { slot.querySelector('canvas.icon')?.remove(); slot.querySelector('.count-badge')?.remove(); slot.onclick = null; slot.ontouchstart = null; }
    }
    delete survivalCounts['raw_meat'];
  } else {
    const idx = HOTBAR.indexOf('raw_meat');
    const badge = idx >= 0 && hotbarEl.children[idx]?.querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts['raw_meat'];
  }
  SFX.break('leaves');
  startEating();
}

function eatApple() {
  if (player.hunger >= player.maxHunger) return;
  player.hunger = Math.min(player.maxHunger, player.hunger + 4);
  updateHungerIcons();
  survivalCounts['apple'] = Math.max(0, (survivalCounts['apple'] || 1) - 1);
  if (survivalCounts['apple'] <= 0) {
    const idx = HOTBAR.indexOf('apple');
    if (idx !== -1) {
      HOTBAR[idx] = undefined;
      const slot = hotbarEl.children[idx];
      if (slot) { slot.querySelector('canvas.icon')?.remove(); slot.querySelector('.count-badge')?.remove(); slot.onclick = null; slot.ontouchstart = null; }
    }
    delete survivalCounts['apple'];
  } else {
    const idx = HOTBAR.indexOf('apple');
    const badge = idx >= 0 && hotbarEl.children[idx]?.querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts['apple'];
  }
  SFX.break('leaves');
  startEating();
}

function placeBlock() {
  const __mpTb = targetBlock;
  const __mpX = __mpTb ? __mpTb.x + __mpTb.nx : null;
  const __mpY = __mpTb ? __mpTb.y + __mpTb.ny : null;
  const __mpZ = __mpTb ? __mpTb.z + __mpTb.nz : null;
  __placeBlockImpl();
  if (MP.active && __mpTb && __mpX !== null) {
    const newType = getBlock(__mpX, __mpY, __mpZ);
    if (newType) mpBroadcastBlock(__mpX, __mpY, __mpZ, newType);
  }
}
function __placeBlockImpl() {
  if (!targetBlock) return;
  // Right-click on an existing sign → open editor
  const tbType = getBlock(targetBlock.x, targetBlock.y, targetBlock.z);
  if (tbType === 'sign') {
    openSignEditor(targetBlock.x, targetBlock.y, targetBlock.z);
    return;
  }
  // Right-click on crafting table → open 3x3 crafting UI
  if (tbType === 'craftingTable') {
    openCraftTable();
    return;
  }
  // Right-click on chest → open chest storage UI
  if (tbType === 'chest') {
    openChest(targetBlock.x, targetBlock.y, targetBlock.z);
    return;
  }
  // Right-click on furnace (lit or unlit) → open furnace smelting UI
  if (tbType === 'furnace' || tbType === 'furnaceLit') {
    openFurnace(targetBlock.x, targetBlock.y, targetBlock.z);
    return;
  }
  // Right-click on existing bed → try to sleep (no item needed)
  if (tbType === 'bed') { trySleepInBed(); return; }
  // Right-click on existing door → open/close it (no item needed)
  if (tbType === 'door') { toggleDoor(targetBlock.x, targetBlock.y, targetBlock.z); return; }
  // Right-click on existing boat → enter it (no item needed)
  if (tryEnterNearbyBoat()) return;
  const held = HOTBAR[selectedSlot];
  if (!held) return; // empty slot
  if (held === 'meat') { eatMeat(); return; }
  if (held === 'raw_meat') { eatRawMeat(); return; }
  if (held === 'apple') { eatApple(); return; }
  // Place boat on water surface
  if (held === 'boat') {
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    for (let t = 0.5; t < 5.5; t += 0.2) {
      const bx = Math.floor(camera.position.x + dir.x * t);
      const by = Math.floor(camera.position.y + dir.y * t);
      const bz = Math.floor(camera.position.z + dir.z * t);
      if (getBlock(bx, by, bz) === 'water' && !getBlock(bx, by + 1, bz)) {
        spawnBoat(bx + 0.5, WATER_LEVEL + 0.35, bz + 0.5);
        consumeHeldBlock('boat');
        SFX.place('log');
        triggerSwing();
        break;
      }
    }
    return;
  }
  const NON_PLACEABLE = new Set(['pickaxe','iron_pickaxe','diamond_pickaxe','axe','shovel','stick','leather','sword','boat']);
  for (const t in ARMOUR_ITEM_SLOT) NON_PLACEABLE.add(t);
  if (NON_PLACEABLE.has(held)) return;
  const x = targetBlock.x + targetBlock.nx;
  const y = targetBlock.y + targetBlock.ny;
  const z = targetBlock.z + targetBlock.nz;
  // bounds check (y only — x/z are unbounded now that the world streams)
  if (y < 1 || y > 30) return;
  if (getBlock(x, y, z)) return;
  // don't place inside player
  const px = player.pos.x, py = player.pos.y - player.height, pz = player.pos.z;
  if (Math.abs(x + 0.5 - px) < 0.8 + player.width && Math.abs(z + 0.5 - pz) < 0.8 + player.width &&
      y + 0.5 > py && y + 0.5 < py + player.height + 0.2) return;
  // Sign placement — store block, build 3D mesh (no auto-editor; right-click to edit)
  if (held === 'sign') {
    setBlock(x, y, z, 'sign');
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), 'sign'); saveWorldMods(currentSingleplayerWorldId); }
    signFacings.set(key(x,y,z), player.yaw);
    saveSignData();
    buildSignMesh(x, y, z);
    consumeHeldBlock('sign');
    SFX.place('log');
    triggerSwing();
    return;
  }
  if (held === 'torch') {
    setBlock(x, y, z, 'torch');
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), 'torch'); saveWorldMods(currentSingleplayerWorldId); }
    buildTorchMesh(x, y, z);
    consumeHeldBlock('torch');
    SFX.place('log');
    triggerSwing();
    return;
  }
  if (held === 'ladder') {
    setBlock(x, y, z, 'ladder');
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), 'ladder'); saveWorldMods(currentSingleplayerWorldId); }
    ladderFacings.set(key(x,y,z), player.yaw);
    saveLadderData();
    buildLadderMesh(x, y, z);
    consumeHeldBlock('ladder');
    SFX.place('log');
    triggerSwing();
    return;
  }
  if (held === 'bed') {
    setBlock(x, y, z, 'bed');
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), 'bed'); saveWorldMods(currentSingleplayerWorldId); }
    bedFacings.set(key(x,y,z), player.yaw);
    saveBedData();
    buildBedMesh(x, y, z);
    consumeHeldBlock('bed');
    SFX.place('log');
    triggerSwing();
    return;
  }
  if (held === 'door') {
    setBlock(x, y, z, 'door');
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), 'door'); saveWorldMods(currentSingleplayerWorldId); }
    doorFacings.set(key(x,y,z), snapFacing(player.yaw));
    doorOpen.set(key(x,y,z), false);
    saveDoorData();
    buildDoorMesh(x, y, z);
    consumeHeldBlock('door');
    SFX.place('log');
    triggerSwing();
    return;
  }
  if (held === 'fence') {
    setBlock(x, y, z, 'fence');
    if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), 'fence'); saveWorldMods(currentSingleplayerWorldId); }
    buildFenceMesh(x, y, z);
    // Rebuild neighboring fences so their rails connect to this new post.
    for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (getBlock(x+dx, y, z+dz) === 'fence') buildFenceMesh(x+dx, y, z+dz);
    }
    consumeHeldBlock('fence');
    SFX.place('log');
    triggerSwing();
    return;
  }
  setBlock(x, y, z, held);
  if (currentSingleplayerWorldId) { worldMods.set(key(x,y,z), held); saveWorldMods(currentSingleplayerWorldId); }
  consumeHeldBlock(held);
  // Only rebuild grass tufts if placing on top of a grass block (covers the tuft).
  // Chunk-local rebuild: only the block's chunk (+ any border neighbor) is
  // marked dirty, so a single block place is ~16× cheaper than before.
  const affectsGrass = getBlock(x, y - 1, z) === 'grass';
  markBlockDirty(x, y, z, affectsGrass);
  SFX.place(held);
  triggerSwing();
}

// rebuildMeshes(affectsGrass) — FULL-WORLD rebuild trigger.
// Marks every chunk dirty so the next animation-frame flush rebuilds them
// all. Used by world load, TNT explosions, multiplayer block sync, etc.
// For single-block place/break, prefer markBlockDirty(x,y,z) for a chunk-
// local rebuild instead.
function rebuildMeshes(affectsGrass) {
  markAllChunksDirty();
  if (affectsGrass !== false) {
    grassDirty = true;
    for (const k of generatedChunks) tuftDirtyChunks.add(k);
  }
}

// doRebuildMeshes — synchronously flush every dirty chunk right now.
// Rebuilds grass tufts, torches, and ladders afterward so all auxiliary
// meshes match the new world state.
function doRebuildMeshes() {
  flushDirtyChunks();
  // Rebuild grass tufts so they match the new world state (e.g. a grass block
  // being broken removes its tuft, placing a block on grass removes the tuft).
  rebuildGrassTufts();
  rebuildAllTorchMeshes();
  rebuildAllLadderMeshes();
  rebuildAllBedMeshes();
}

/* ---------- 11b. Block drop system ---------- */
// Small rotating cube with the block's own texture, spawned when a block is broken.
// Falls with gravity, bobs on the ground, magnets toward the player, collects on touch.
const drops = []; // { mesh, type, x, y, z, vy, age, onGround }
const DROP_SIZE       = 0.38;  // bigger = easier to see
const DROP_LIFETIME   = 25;   // seconds until despawn
const DROP_MAGNET_R   = 3.2;  // start drifting toward player within this radius
const DROP_COLLECT_R  = 0.85; // pick up within this radius
const DROP_GRAVITY    = -14;

function spawnDrop(bx, by, bz, type) {
  if (type === 'water') return; // water drops nothing
  if (currentGameMode === 'creative') return; // creative: blocks just vanish, no floating item to chase
  const blockDef = BLOCKS[type];
  if (!blockDef) return;
  const geo = new THREE.BoxGeometry(DROP_SIZE, DROP_SIZE, DROP_SIZE);
  const mats = blockDef.mats.length === 6 ? blockDef.mats : blockDef.mats[0];
  const mesh = new THREE.Mesh(geo, mats);
  mesh.position.set(bx + 0.5, by + 0.6, bz + 0.5);
  scene.add(mesh);
  drops.push({
    mesh, type,
    x: bx + 0.5, y: by + 0.6, z: bz + 0.5,
    spawnY: by + 0.6,   // never let drop fall below this
    vy: 2.0 + Math.random() * 1.5,
    age: 0, onGround: false,
    collectDelay: 0.5,  // can't be picked up for 0.5s after spawning
  });
}

// Add a collected block to the survival hotbar.
// If the block type already exists in a slot, stack it (count++).
// Otherwise fill the first empty slot.
const survivalCounts = {}; // type -> count

function collectBlock(type) {
  if (!type || type === 'water' || type === 'bedrock') return true;

  const slots = [...hotbarEl.children];

  // Check if this block type is already in a slot
  const existing = HOTBAR.indexOf(type);
  if (existing !== -1) {
    survivalCounts[type] = (survivalCounts[type] || 0) + 1;
    // Update count badge on that slot
    const badge = slots[existing] && slots[existing].querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts[type];
    recomputeArmourBonus();
    return true;
  }

  // Find first empty slot (slot with no block type assigned)
  let emptyIdx = -1;
  for (let i = 0; i < HOTBAR.length; i++) {
    if (HOTBAR[i] === undefined || HOTBAR[i] === null) { emptyIdx = i; break; }
  }
  if (emptyIdx === -1) { showActionMessage('Hotbar full'); return false; } // hotbar full — leave drop on ground

  // Assign block to that slot
  HOTBAR[emptyIdx] = type;
  survivalCounts[type] = 1;

  // Update slot DOM
  const slot = slots[emptyIdx];
  if (!slot) return;

  // Draw icon
  const icon = document.createElement('canvas');
  icon.className = 'icon'; icon.width = icon.height = 64;
  drawBlockIcon(icon.getContext('2d'), 64, type);
  slot.insertBefore(icon, slot.firstChild);

  // Count badge
  const badge = document.createElement('div');
  badge.className = 'count-badge';
  badge.textContent = '1';
  badge.style.cssText = 'position:absolute;bottom:1px;right:2px;font-size:9px;color:#fff;font-weight:bold;font-family:Minecraftia,monospace;text-shadow:1px 1px 0 #000,-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000;';
  slot.appendChild(badge);

  // Make slot clickable
  slot.onclick = () => selectSlot(emptyIdx);
  slot.ontouchstart = e => { e.stopPropagation(); e.preventDefault(); selectSlot(emptyIdx); };
  recomputeArmourBonus();
  return true;
}

function tickDrops(dt) {
  const px = player.pos.x;
  const py = player.pos.y + player.height * 0.5; // mid-body height (pos.y is feet level)
  const pz = player.pos.z;
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.age += dt;
    if (d.age > DROP_LIFETIME) {
      scene.remove(d.mesh); d.mesh.geometry.dispose(); drops.splice(i, 1); continue;
    }
    const cdx = px - d.x, cdy = py - d.y, cdz = pz - d.z;
    const cdist = Math.sqrt(cdx*cdx + cdy*cdy + cdz*cdz);
    if (cdist < DROP_COLLECT_R && d.age >= d.collectDelay) {
      const collectedType = d.type;
      const shouldCollect = currentGameMode === 'survival' || collectedType === 'meat' || collectedType === 'apple';
      const collected = shouldCollect ? collectBlock(collectedType) : true;
      if (collected) {
        scene.remove(d.mesh); d.mesh.geometry.dispose(); drops.splice(i, 1);
        const el = document.getElementById('break-flash');
        el.style.transition = 'none';
        el.style.background = 'rgba(255,255,160,0.18)';
        el.style.opacity = '1';
        requestAnimationFrame(() => { el.style.transition = 'opacity 0.3s ease-out'; el.style.opacity = '0'; });
      }
      continue;
    }
    if (!d.onGround) { d.vy += DROP_GRAVITY * dt; d.y += d.vy * dt; }
    const gbx = Math.floor(d.x), gbz = Math.floor(d.z);
    let groundY = Math.floor(d.spawnY); // fallback: float at spawn height, never underground
    const scanStart = Math.min(Math.ceil(d.y) + 1, Math.floor(d.spawnY) + 1);
    for (let gy = scanStart; gy >= 0; gy--) {
      const b = getBlock(gbx, gy, gbz);
      if (b && b !== 'water' && b !== 'leaves' && b !== 'birchLeaves') { groundY = gy + 1; break; }
    }
    const floorTarget = groundY + DROP_SIZE * 0.5;
    if (d.y <= floorTarget) {
      d.y = floorTarget;
      d.vy = d.vy < -0.5 ? -d.vy * 0.28 : 0;
      if (Math.abs(d.vy) < 0.3) { d.vy = 0; d.onGround = true; }
    } else { d.onGround = false; }
    if (cdist < DROP_MAGNET_R) {
      const speed = (1 - cdist / DROP_MAGNET_R) * 9.0 * dt;
      d.x += (cdx / cdist) * speed;
      d.z += (cdz / cdist) * speed;
      if (d.onGround) d.y += (cdy / cdist) * speed * 0.6;
    }
    const bob = d.onGround ? Math.sin(d.age * 2.8 + i) * 0.04 : 0;
    d.mesh.position.set(d.x, d.y + bob, d.z);
    d.mesh.rotation.y += dt * 2.2;
    d.mesh.rotation.x = Math.sin(d.age * 1.4 + i * 0.7) * 0.18;
  }
}


/* ---------- 11c. Cow entity (procedural cow texture + model) ----------
   The cow texture is a 64x32 hand-drawn pixel-art canvas (Craft3D original,
   NOT a Minecraft asset). It uses the standard Minecraft entity UV layout
   so the existing cropCowTex() + buildCowBox() cropping logic works unchanged:
     Head: 8x8x8  at offset (0, 0)
     Body: 8x8x10 at offset (18, 4)
     Legs: 3x10x3 at offset (0, 16)  — all 4 legs share the same texture region
*/
let cows = [];              // array of cow state objects (was a single `cow`)
const MAX_COWS = 8;         // hard cap on simultaneous cows
let cowSpawnTimer = 3;      // seconds until next spawn attempt
let cowHitCooldown = 0;     // shared attack-swing cooldown (matches old cowAttackCooldown)

// === Procedural cow texture (64x32 canvas, no CDN fetch) ===
// makeCowTextureCanvas() returns the full 64x32 source canvas; cropCowTex()
// below crops sub-regions from it just like the original cropped from cow.png.
function makeCowTextureCanvas() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 32);

  const rng = mulberry32(0xC0FFE);
  const fillRect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const px = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
  const noise = (x, y, w, h, count, colors) => {
    for (let i = 0; i < count; i++) {
      const nx = x + ((rng() * w) | 0), ny = y + ((rng() * h) | 0);
      ctx.fillStyle = colors[(rng() * colors.length) | 0];
      ctx.fillRect(nx, ny, 1, 1);
    }
  };

  // Palette — brown cow with cream face/chest
  const HIDE     = '#6b4f2a';
  const HIDE_DK  = '#4a3520';
  const HIDE_LT  = '#8a6e44';
  const CREAM    = '#e8d4a8';
  const CREAM_DK = '#b89870';
  const PINK     = '#d8a890';
  const BLACK    = '#1a1a1a';
  const HORN     = '#e0d8b0';
  const HORN_DK  = '#a89868';

  // ===== HEAD: 8x8x8 at offset (0,0) =====
  // Top of head (8,0,8,8) — brown hide
  fillRect(8, 0, 8, 8, HIDE);
  noise(8, 0, 8, 8, 12, [HIDE_DK, HIDE_LT]);
  // Bottom of head (16,0,8,8) — chin/neck
  fillRect(16, 0, 8, 8, HIDE_LT);
  noise(16, 0, 8, 8, 10, [HIDE, HIDE_DK]);
  // Right side of head (0,8,8,8)
  fillRect(0, 8, 8, 8, HIDE);
  noise(0, 8, 8, 8, 12, [HIDE_DK, HIDE_LT]);
  // Front face (8,8,8,8) — FACE: horns, eyes, snout
  fillRect(8, 8, 8, 8, CREAM);
  // Horns at top corners (2x2 each)
  fillRect(8, 8, 2, 2, HORN);
  fillRect(14, 8, 2, 2, HORN);
  px(8, 10, HORN_DK); px(15, 10, HORN_DK);
  // Forehead (between horns)
  fillRect(10, 8, 4, 2, CREAM);
  px(11, 9, CREAM_DK); px(12, 9, CREAM_DK);
  // Eyes (black, with white highlight)
  px(10, 11, BLACK); px(13, 11, BLACK);
  px(10, 10, '#ffffff'); px(13, 10, '#ffffff');
  // Snout (bottom 3 rows, pink)
  fillRect(9, 13, 6, 3, PINK);
  px(8, 14, PINK); px(15, 14, PINK);
  // Nostrils
  px(10, 14, BLACK); px(13, 14, BLACK);
  px(9, 15, CREAM_DK); px(14, 15, CREAM_DK);
  // Left side of head (16,8,8,8)
  fillRect(16, 8, 8, 8, HIDE);
  noise(16, 8, 8, 8, 12, [HIDE_DK, HIDE_LT]);
  // Back of head (24,8,8,8)
  fillRect(24, 8, 8, 8, HIDE);
  noise(24, 8, 8, 8, 12, [HIDE_DK, HIDE_LT]);
  fillRect(26, 8, 4, 2, CREAM);

  // ===== BODY: 8x8x10 at offset (18,4) =====
  // Top of body (28,4,8,10) — back/spine
  fillRect(28, 4, 8, 10, HIDE);
  noise(28, 4, 8, 10, 18, [HIDE_DK, HIDE_LT]);
  fillRect(31, 4, 2, 10, HIDE_LT);
  // Bottom of body (36,4,8,10) — belly
  fillRect(36, 4, 8, 10, CREAM_DK);
  noise(36, 4, 8, 10, 15, [HIDE_LT, CREAM]);
  // Right side of body (18,14,10,8) — hide with cream patches
  fillRect(18, 14, 10, 8, HIDE);
  noise(18, 14, 10, 8, 25, [HIDE_DK, HIDE_LT]);
  fillRect(20, 16, 3, 2, CREAM);
  fillRect(24, 17, 2, 2, CREAM);
  fillRect(22, 20, 3, 1, CREAM);
  fillRect(18, 21, 10, 1, HIDE_DK);
  // Front of body (28,14,8,8) — chest, mostly cream
  fillRect(28, 14, 8, 8, CREAM);
  noise(28, 14, 8, 8, 10, [CREAM_DK, HIDE_LT]);
  fillRect(30, 16, 2, 2, HIDE);
  fillRect(33, 18, 2, 2, HIDE);
  fillRect(28, 14, 8, 1, HIDE_DK);
  // Left side of body (36,14,10,8) — mirror of right
  fillRect(36, 14, 10, 8, HIDE);
  noise(36, 14, 10, 8, 25, [HIDE_DK, HIDE_LT]);
  fillRect(38, 17, 3, 2, CREAM);
  fillRect(42, 16, 2, 2, CREAM);
  fillRect(40, 20, 3, 1, CREAM);
  fillRect(36, 21, 10, 1, HIDE_DK);
  // Back of body (46,14,8,8) — hindquarters
  fillRect(46, 14, 8, 8, HIDE);
  noise(46, 14, 8, 8, 12, [HIDE_DK, HIDE_LT]);
  fillRect(48, 17, 2, 2, CREAM);

  // ===== LEGS: 3x10x3 at offset (0,16) — shared by all 4 legs =====
  // Top of leg (3,16,3,3) — hip
  fillRect(3, 16, 3, 3, HIDE);
  noise(3, 16, 3, 3, 4, [HIDE_DK, HIDE_LT]);
  // Bottom of leg (6,16,3,3) — hoof
  fillRect(6, 16, 3, 3, BLACK);
  fillRect(6, 16, 3, 1, '#3a3a3a');
  // Right side of leg (0,19,3,10)
  fillRect(0, 19, 3, 10, HIDE);
  noise(0, 19, 3, 10, 8, [HIDE_DK, HIDE_LT]);
  fillRect(0, 27, 3, 2, '#2a2a2a');
  // Front of leg (3,19,3,10)
  fillRect(3, 19, 3, 10, HIDE);
  noise(3, 19, 3, 10, 8, [HIDE_DK, HIDE_LT]);
  fillRect(3, 27, 3, 2, '#2a2a2a');
  // Left side of leg (6,19,3,10)
  fillRect(6, 19, 3, 10, HIDE);
  noise(6, 19, 3, 10, 8, [HIDE_DK, HIDE_LT]);
  fillRect(6, 27, 3, 2, '#2a2a2a');
  // Back of leg (9,19,3,10)
  fillRect(9, 19, 3, 10, HIDE);
  noise(9, 19, 3, 10, 8, [HIDE_DK, HIDE_LT]);
  fillRect(9, 27, 3, 2, '#2a2a2a');

  return c;
}

// Procedural cow texture — generated once, synchronously, at script load time.
// No CDN fetch, no Image() object, no onload handler.
const cowPngCanvas = makeCowTextureCanvas();
const cowPngLoaded = true;  // always true — canvas is ready immediately

// Cache for cropped cow textures (avoids recreating when cow is rebuilt)
const cowTexCache = {};

// Helper: crop a region from the procedural cow canvas → CanvasTexture
// (NearestFilter, pixel-perfect). Interface unchanged from the original.
function cropCowTex(px, py, pw, ph) {
  const key = px + '_' + py + '_' + pw + '_' + ph;
  if (cowTexCache[key]) return cowTexCache[key];
  const c = document.createElement('canvas');
  c.width = Math.max(1, pw);
  c.height = Math.max(1, ph);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cowPngCanvas, px, py, pw, ph, 0, 0, pw, ph);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  cowTexCache[key] = t;
  return t;
}

// Helper: build a cow cube with per-face textures cropped from cow.png
// Uses the standard Minecraft entity UV layout (then swaps FRONT/BACK, see note):
//   For a box at texture offset (texU, texV) with dimensions (w, h, d):
//     RIGHT (+X):  (texU,          texV+d)     size (d, h)
//     LEFT  (-X):  (texU+d+w,      texV+d)     size (d, h)
//     TOP   (+Y):  (texU+d,        texV)       size (w, d)
//     BOTTOM(-Y):  (texU+d,        texV+d+h)   size (w, d)
//     FRONT tex:   (texU+d,        texV+d)     size (w, h)  → applied to -Z face (snout)
//     BACK  tex:   (texU+2d+w,     texV+d)     size (w, h)  → applied to +Z face
// Material order returned matches Three.js BoxGeometry: [+X, -X, +Y, -Y, +Z, -Z]
// NOTE: Cow faces -Z in this game (head is at -Z, forward = -Z).
// Minecraft's UV layout assumes forward = +Z, so we SWAP FRONT/BACK
// to put the snout/face texture on the -Z face (cow's actual forward).
// We also pass `offsetPush` to enable polygonOffset on parts that overlap
// the body (head, legs), preventing z-fighting on coplanar faces.
function buildCowBox(w, h, d, texU, texV, offsetPush = false) {
  const mkMat = (tex) => {
    const m = new THREE.MeshLambertMaterial({ map: tex });
    if (offsetPush) {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    }
    return m;
  };
  const mats = [
    mkMat(cropCowTex(texU,            texV+d,     d, h)),  // +X RIGHT
    mkMat(cropCowTex(texU+d+w,        texV+d,     d, h)),  // -X LEFT
    mkMat(cropCowTex(texU+d,          texV,       w, d)),  // +Y TOP
    mkMat(cropCowTex(texU+d,          texV+d+h,   w, d)),  // -Y BOTTOM
    mkMat(cropCowTex(texU+2*d+w,      texV+d,     w, h)),  // +Z BACK  (swapped: was FRONT)
    mkMat(cropCowTex(texU+d,          texV+d,     w, h)),  // -Z FRONT (swapped: was BACK — snout goes here)
  ];
  return mats;
}

function buildCowMesh() {
  const g = new THREE.Group();
  // Scale: Minecraft cow hitbox is ~1.4 blocks tall. The model is 18px tall
  // (top of head). At 1/16 scale that's only 1.125 blocks — too small.
  // 0.085 gives 18 * 0.085 = 1.53 blocks, matching the real cow hitbox.
  const SCALE = 0.085;

  // ===== Minecraft cow model dimensions (model pixels) + texture offsets =====
  // These match the vanilla Minecraft Java Edition cow model.
  // Texture: cow.png (64×32 pixels)
  //
  // Head: 8×8×8,  texture offset (0, 0)
  // Body: 8×8×10, texture offset (18, 4)
  // Legs: 3×10×3, texture offset (0, 16) — all 4 legs share the same texture

  const HEAD_W = 8, HEAD_H = 8, HEAD_D = 8;
  const BODY_W = 8, BODY_H = 8, BODY_D = 10;
  const LEG_W  = 3, LEG_H  = 10, LEG_D  = 3;

  // === BODY === (centered, sits on top of legs with slight overlap)
  // Legs are 10px tall (y=0 to y=10). Body center at y=12 (8 tall → y=8..16, overlaps legs by 2px)
  const bodyMats = buildCowBox(BODY_W, BODY_H, BODY_D, 18, 4, false);
  const body = new THREE.Mesh(new THREE.BoxGeometry(BODY_W * SCALE, BODY_H * SCALE, BODY_D * SCALE), bodyMats);
  body.position.set(0, 12 * SCALE, 0);
  g.add(body);

  // === HEAD === (in front of body at -Z, slightly raised)
  // Body front is at z = -BODY_D/2 = -5. Head depth = 8, overlap 3 → center at -5 - 4 + 3 = -6
  // Head y center at 14 (slightly above body center of 12, so head pokes up above the body)
  // offsetPush=true so head's coplanar +X/-X faces don't z-fight with body's +X/-X faces.
  const headMats = buildCowBox(HEAD_W, HEAD_H, HEAD_D, 0, 0, true);
  const head = new THREE.Mesh(new THREE.BoxGeometry(HEAD_W * SCALE, HEAD_H * SCALE, HEAD_D * SCALE), headMats);
  head.position.set(0, 14 * SCALE, -6 * SCALE);
  g.add(head);

  // === LEGS === (4 legs with pivot Groups at the hip for walk animation)
  // Build shared leg materials (all 4 legs use the same texture region).
  // offsetPush=true so leg's coplanar +X/-X faces don't z-fight with body.
  const legTexU = 0, legTexV = 16;
  const mkLegMat = (tex) => {
    const m = new THREE.MeshLambertMaterial({ map: tex });
    m.polygonOffset = true;
    m.polygonOffsetFactor = -1;
    m.polygonOffsetUnits = -1;
    return m;
  };
  const legMats = [
    mkLegMat(cropCowTex(legTexU,                   legTexV+LEG_D,       LEG_D, LEG_H)),  // +X RIGHT
    mkLegMat(cropCowTex(legTexU+LEG_D+LEG_W,        legTexV+LEG_D,       LEG_D, LEG_H)),  // -X LEFT
    mkLegMat(cropCowTex(legTexU+LEG_D,              legTexV,             LEG_W, LEG_D)),  // +Y TOP
    mkLegMat(cropCowTex(legTexU+LEG_D,              legTexV+LEG_D+LEG_H, LEG_W, LEG_D)),  // -Y BOTTOM (hoof)
    mkLegMat(cropCowTex(legTexU+2*LEG_D+LEG_W,      legTexV+LEG_D,       LEG_W, LEG_H)),  // +Z BACK  (swapped)
    mkLegMat(cropCowTex(legTexU+LEG_D,              legTexV+LEG_D,       LEG_W, LEG_H)),  // -Z FRONT (swapped)
  ];
  const legGeo = new THREE.BoxGeometry(LEG_W * SCALE, LEG_H * SCALE, LEG_D * SCALE);

  // Leg positions at the 4 corners of the body (inset slightly)
  const legX = BODY_W/2 - LEG_W/2;   // 2.5px from center
  const legZ = BODY_D/2 - LEG_D/2;   // 3.5px from center
  // Order: front-left, front-right, back-left, back-right (for walk animation)
  const legPositions = [
    [-legX, -legZ],  // front-left  (cow faces -Z, so front = -Z)
    [ legX, -legZ],  // front-right
    [-legX,  legZ],  // back-left
    [ legX,  legZ],  // back-right
  ];

  const legPivots = [];
  legPositions.forEach(([lx, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx * SCALE, 10 * SCALE, lz * SCALE);  // hip at y=10px (top of legs = body bottom area)
    const leg = new THREE.Mesh(legGeo, legMats);
    leg.position.set(0, -LEG_H/2 * SCALE, 0);  // leg hangs below the pivot
    pivot.add(leg);
    g.add(pivot);
    legPivots.push(pivot);
  });

  // Save references for animation + hit flash
  g.userData.legs = legPivots;
  g.userData.body = body;
  g.userData.head = head;
  return g;
}

function spawnCow() {
  if (cows.length >= MAX_COWS) return;
  // Try several random spots around the player (not a fixed origin), so
  // cows keep appearing near wherever the player currently is exploring.
  for (let attempt = 0; attempt < 12; attempt++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 8 + Math.random() * 24; // 8-32 blocks away
    const sx = Math.floor(player.pos.x + Math.cos(angle) * dist);
    const sz = Math.floor(player.pos.z + Math.sin(angle) * dist);
    for (let y = MAX_TERRAIN_Y + 10; y >= 1; y--) {
      if (getBlock(sx, y, sz) === 'grass' && !getBlock(sx, y+1, sz) && !getBlock(sx, y+2, sz)) {
        const mesh = buildCowMesh();
        mesh.frustumCulled = false;
        mesh.traverse(o => { o.frustumCulled = false; });
        mesh.position.set(sx + 0.5, y + 1, sz + 0.5);
        scene.add(mesh);
        cows.push({ mesh, x: sx+0.5, y: y+1, z: sz+0.5,
                    hp: 3, dead: false,
                    wanderTimer: 1, wanderDx: 0, wanderDz: 0,
                    legPhase: 0, vy: 0, onGround: true });
        return;
      }
    }
  }
}

function despawnCow(c) {
  if (!c || !c.mesh) return;
  scene.remove(c.mesh);
  c.mesh.traverse(m => {
    if (!m.isMesh) return;
    if (m.geometry) m.geometry.dispose();
  });
  const i = cows.indexOf(c);
  if (i >= 0) cows.splice(i, 1);
}

function tickCow(dt) {
  if (cowHitCooldown > 0) cowHitCooldown -= dt;

  // Spawn timer: try to spawn a cow every ~6-10 seconds, up to MAX_COWS.
  cowSpawnTimer -= dt;
  if (cowSpawnTimer <= 0) {
    cowSpawnTimer = 6 + Math.random() * 4;
    spawnCow();
  }

  for (let ci = cows.length - 1; ci >= 0; ci--) {
    const cow = cows[ci];
    if (!cow || cow.dead) { cows.splice(ci, 1); continue; }

  // --- Stuck detection: if cow barely moved in 1.5s, force new direction ---
  cow._stuckTimer = (cow._stuckTimer || 0) + dt;
  if (cow._stuckTimer > 1.5) {
    const moved = Math.abs(cow.x - (cow._lastX || cow.x)) + Math.abs(cow.z - (cow._lastZ || cow.z));
    if (moved < 0.08 && (cow.wanderDx !== 0 || cow.wanderDz !== 0)) {
      // Stuck against a wall — pick a fresh random direction
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.7 + Math.random() * 0.4;
      cow.wanderDx = Math.sin(ang) * spd;
      cow.wanderDz = Math.cos(ang) * spd;
      cow.wanderTimer = 1.5 + Math.random() * 2;
    }
    cow._lastX = cow.x; cow._lastZ = cow.z;
    cow._stuckTimer = 0;
  }

  // --- Wander AI ---
  cow.wanderTimer -= dt;
  if (cow.wanderTimer <= 0) {
    cow.wanderTimer = 2.5 + Math.random() * 4;
    if (Math.random() < 0.3) { cow.wanderDx = 0; cow.wanderDz = 0; }
    else {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 0.5;
      cow.wanderDx = Math.sin(ang) * spd;
      cow.wanderDz = Math.cos(ang) * spd;
    }
  }

  // --- canMoveTo: returns groundY if passable at current height, false if blocked ---
  function canMoveTo(tx, tz) {
    const bx = Math.floor(tx), bz = Math.floor(tz);
    const footY = Math.floor(cow.y);
    if (getBlock(bx, footY, bz) || getBlock(bx, footY + 1, bz)) return false;
    for (let y = footY + 1; y >= Math.max(0, footY - 1); y--) {
      const b = getBlock(bx, y, bz);
      if (b && b !== 'water') {
        const gY = y + 1;
        if (gY - cow.y > 0.6) return false;
        return gY;
      }
    }
    return false;
  }

  // --- canMoveAirborne: only checks wall collision, no ground required (used while jumping) ---
  function canMoveAirborne(tx, tz) {
    const bx = Math.floor(tx), bz = Math.floor(tz);
    const footY = Math.floor(cow.y);
    return !getBlock(bx, footY, bz) && !getBlock(bx, footY + 1, bz);
  }

  // --- isJumpable: true if there's a 1-block wall ahead the cow can hop over ---
  function isJumpable(tx, tz) {
    const bx = Math.floor(tx), bz = Math.floor(tz);
    const footY = Math.floor(cow.y);
    // Wall = solid block at foot level
    if (!getBlock(bx, footY, bz)) return false;
    // Clear space above the wall top for cow body (footY+1 and footY+2)
    if (getBlock(bx, footY + 1, bz)) return false;
    if (getBlock(bx, footY + 2, bz)) return false;
    return true;
  }

  // --- Gravity ---
  if (!cow.onGround) {
    cow.vy -= 14 * dt;
    cow.y += cow.vy * dt;
    const bx = Math.floor(cow.x), bz = Math.floor(cow.z);
    const footY = Math.floor(cow.y);
    if (cow.vy <= 0) {
      // Scan for ground to land on
      for (let y = footY + 1; y >= 0; y--) {
        const b = getBlock(bx, y, bz);
        if (b && b !== 'water') {
          if (cow.y <= y + 1 + 0.1) {
            cow.y = y + 1;
            cow.vy = 0;
            cow.onGround = true;
          }
          break;
        }
      }
    }
  } else {
    // Keep grounded — snap to terrain
    const bx = Math.floor(cow.x), bz = Math.floor(cow.z);
    for (let y = Math.floor(cow.y) + 1; y >= 0; y--) {
      const b = getBlock(bx, y, bz);
      if (b && b !== 'water') { cow.y = y + 1; break; }
    }
  }

  // --- Movement with wall sliding ---
  const isMoving = cow.wanderDx !== 0 || cow.wanderDz !== 0;
  if (isMoving) {
    const nx = cow.x + cow.wanderDx * dt;
    const nz = cow.z + cow.wanderDz * dt;

    const fullGY = canMoveTo(nx, nz);
    if (fullGY !== false) {
      // Clear path — move freely
      cow.x = nx; cow.z = nz; cow.y = fullGY;
      cow.mesh.rotation.y = Math.atan2(-cow.wanderDx, -cow.wanderDz);
    } else if (!cow.onGround) {
      // Airborne — allow XZ movement through space, walls still block
      if (canMoveAirborne(nx, nz)) { cow.x = nx; cow.z = nz; }
      else if (canMoveAirborne(nx, cow.z)) { cow.x = nx; }
      else if (canMoveAirborne(cow.x, nz)) { cow.z = nz; }
    } else {
      // Try sliding along X only
      const slideXgY = canMoveTo(nx, cow.z);
      if (slideXgY !== false) {
        cow.x = nx; cow.y = slideXgY;
        cow.wanderDz = -cow.wanderDz * 0.5;
        cow.mesh.rotation.y = Math.atan2(-cow.wanderDx, -cow.wanderDz);
      } else {
        // Try sliding along Z only
        const slideZgY = canMoveTo(cow.x, nz);
        if (slideZgY !== false) {
          cow.z = nz; cow.y = slideZgY;
          cow.wanderDx = -cow.wanderDx * 0.5;
          cow.mesh.rotation.y = Math.atan2(-cow.wanderDx, -cow.wanderDz);
        } else {
          // Check if we can JUMP the 1-block wall ahead
          if (isJumpable(nx, nz) || isJumpable(nx, cow.z) || isJumpable(cow.x, nz)) {
            cow.vy = 5.5;
            cow.onGround = false;
          } else {
            // Fully blocked — bounce away
            const bounceAng = Math.atan2(-cow.wanderDz, -cow.wanderDx)
              + (Math.PI * 0.6 + Math.random() * Math.PI * 0.8);
            const spd = 0.6 + Math.random() * 0.4;
            cow.wanderDx = Math.cos(bounceAng) * spd;
            cow.wanderDz = Math.sin(bounceAng) * spd;
            cow.wanderTimer = 0.6 + Math.random();
          }
        }
      }
    }

    // Leg swing animation (Minecraft diagonal gait)
    cow.legPhase = (cow.legPhase || 0) + dt * 6;
    const swing = Math.sin(cow.legPhase) * 0.45;
    const legs = cow.mesh.userData.legs;
    if (legs && legs.length === 4) {
      legs[0].rotation.x =  swing;
      legs[3].rotation.x =  swing;
      legs[1].rotation.x = -swing;
      legs[2].rotation.x = -swing;
    }
  } else {
    const legs = cow.mesh.userData.legs;
    if (legs) legs.forEach(p => { p.rotation.x *= 0.85; });
  }

  // Body bob
  const bob = Math.sin(performance.now() * 0.0012) * 0.025;
  cow.mesh.position.set(cow.x, cow.y + bob, cow.z);
  } // end for-each cow
}

// Player left-click on a cow: check all cows, pick the closest one that's
// roughly in front of the player's look direction (matches the original
// single-cow aim-cone check, just applied across the whole herd now).
function tryHitCow() {
  if (cowHitCooldown > 0) return false;
  const lookX = -Math.sin(player.yaw) * Math.cos(player.pitch);
  const lookY =  Math.sin(player.pitch);
  const lookZ = -Math.cos(player.yaw) * Math.cos(player.pitch);
  let best = null, bestDist = Infinity;
  for (const c of cows) {
    if (!c || c.dead) continue;
    const dx = c.x - player.pos.x;
    const dy = (c.y + 1.02) - player.pos.y;  // body center (~12px above feet, at scale 0.085)
    const dz = c.z - player.pos.z;
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
    if (dist > 4.5) continue;
    if ((dx*lookX + dy*lookY + dz*lookZ) / dist < 0.55) continue;
    if (dist < bestDist) { bestDist = dist; best = c; }
  }
  if (!best) return false;

  cowHitCooldown = 0.45;
  best.hp--;
  SFX.cowHit();
  playSound('sfx-moo', 0.85);
  triggerSwing();
  // Flash the whole cow red (handles shared materials via Map dedup)
  flashCowRed(best);
  if (best.hp <= 0) { killCow(best); return true; }
  return true;
}

// Flash every material on a cow red for ~150ms.
// Works correctly even when multiple meshes share the same material instance
// (e.g. left/right body faces), by deduping via a Map.
function flashCowRed(c) {
  if (!c || !c.mesh) return;
  const states = new Map();
  c.mesh.traverse(m => {
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach(mat => {
      if (!states.has(mat)) {
        states.set(mat, {
          color: mat.color.getHex(),
          emissive: mat.emissive ? mat.emissive.getHex() : null
        });
        mat.color.set(0xff3333);
        if (mat.emissive) mat.emissive.set(0x661111);
      }
    });
  });
  setTimeout(() => {
    states.forEach((s, mat) => {
      mat.color.setHex(s.color);
      if (mat.emissive && s.emissive !== null) mat.emissive.setHex(s.emissive);
    });
  }, 150);
}

function killCow(c) {
  if (!c) return;
  const cx = c.x, cy = c.y, cz = c.z;
  c.dead = true;
  despawnCow(c);
  // Drop 1-3 raw beef
  const meatCount = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < meatCount; i++) {
    const ox = (Math.random()-0.5)*0.8, oz = (Math.random()-0.5)*0.8;
    const geo = new THREE.BoxGeometry(DROP_SIZE, DROP_SIZE, DROP_SIZE);
    const dropMat = new THREE.MeshLambertMaterial({
      map: T_rawMeat,
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.1
    });
    const mesh = new THREE.Mesh(geo, dropMat);
    mesh.position.set(cx+ox, cy+0.6, cz+oz);
    scene.add(mesh);
    drops.push({ mesh, type:'raw_meat', x:cx+ox, y:cy+0.6, z:cz+oz, spawnY:cy+0.5,
                 vy: 2.8 + Math.random(), age:0, onGround:false, collectDelay:0.5 });
  }
  // Drop 0-2 wool
  const woolCount = Math.floor(Math.random() * 3);
  for (let i = 0; i < woolCount; i++) {
    const ox = (Math.random()-0.5)*0.8, oz = (Math.random()-0.5)*0.8;
    const geo = new THREE.BoxGeometry(DROP_SIZE, DROP_SIZE, DROP_SIZE);
    const dropMat = new THREE.MeshLambertMaterial({
      map: T.wool,
      color: 0xffffff
    });
    const mesh = new THREE.Mesh(geo, dropMat);
    mesh.position.set(cx+ox, cy+0.6, cz+oz);
    scene.add(mesh);
    drops.push({ mesh, type:'wool', x:cx+ox, y:cy+0.6, z:cz+oz, spawnY:cy+0.5,
                 vy: 2.8 + Math.random(), age:0, onGround:false, collectDelay:0.5 });
  }
}

/* ---------- 11d. Zombie entity (procedural zombie texture + biped model) ----------
   Zombies spawn ONLY at night (when sin(dayTime*2π) < -0.05, i.e. the sun is
   below the horizon). They despawn when the sun comes back up (burn in daylight
   like vanilla Minecraft). Their AI:
     1. Idle wander when player is not visible.
     2. Line-of-sight check (DDA voxel raycast) within 16 blocks → aggro.
     3. While aggro, walk toward the player, jump 1-block walls, attack on contact.
     4. Melee attack: 2-3 HP damage, 0.9s cooldown.
*/

// === Procedural zombie texture (64x32 canvas, no CDN fetch) ===
// makeZombieTextureCanvas() returns the full 64x32 source canvas matching the
// vanilla zombie.png UV layout. cropZombieTex() below crops sub-regions from
// it just like the original cropped from zombie.png.
function makeZombieTextureCanvas() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 32);

  const rng = mulberry32(0x2BEEF);
  const fillRect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const px = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
  const noise = (x, y, w, h, count, colors) => {
    for (let i = 0; i < count; i++) {
      const nx = x + ((rng() * w) | 0), ny = y + ((rng() * h) | 0);
      ctx.fillStyle = colors[(rng() * colors.length) | 0];
      ctx.fillRect(nx, ny, 1, 1);
    }
  };

  // Palette — green skin, teal shirt, dark blue pants
  const SKIN     = '#4a8a3a';
  const SKIN_DK  = '#2f6318';
  const SKIN_LT  = '#5cab3a';
  const SHIRT    = '#3a8a8a';
  const SHIRT_DK = '#1a5a5a';
  const SHIRT_LT = '#5ab0b0';
  const PANTS    = '#2a2a5a';
  const PANTS_DK = '#1a1a3a';
  const PANTS_LT = '#3a3a7a';
  const BLACK    = '#0a0a0a';
  const TOOTH    = '#d8d4a0';
  const RED      = '#8a1818';

  // ===== HEAD: 8x8x8 at offset (0,0) =====
  fillRect(8, 0, 8, 8, SKIN);
  noise(8, 0, 8, 8, 12, [SKIN_DK, SKIN_LT]);
  fillRect(16, 0, 8, 8, SKIN_DK);
  noise(16, 0, 8, 8, 10, [SKIN, BLACK]);
  // Right side of head
  fillRect(0, 8, 8, 8, SKIN);
  noise(0, 8, 8, 8, 12, [SKIN_DK, SKIN_LT]);
  fillRect(2, 11, 2, 3, SKIN_DK);  // ear
  // Front face — eyes, nose, mouth
  fillRect(8, 8, 8, 8, SKIN);
  noise(8, 8, 8, 8, 8, [SKIN_DK, SKIN_LT]);
  fillRect(9, 10, 2, 2, BLACK);   // left eye socket
  fillRect(13, 10, 2, 2, BLACK);  // right eye socket
  px(10, 10, RED); px(14, 10, RED);  // bloodshot pupils
  fillRect(9, 9, 6, 1, SKIN_DK);  // brow shadow
  px(11, 12, SKIN_DK); px(12, 12, SKIN_DK);  // nose
  fillRect(9, 13, 6, 1, BLACK);   // mouth
  px(10, 13, TOOTH); px(13, 13, TOOTH);  // teeth
  px(8, 12, SKIN_DK); px(15, 12, SKIN_DK);  // cheek hollows
  // Left side of head
  fillRect(16, 8, 8, 8, SKIN);
  noise(16, 8, 8, 8, 12, [SKIN_DK, SKIN_LT]);
  fillRect(22, 11, 2, 3, SKIN_DK);  // ear
  // Back of head
  fillRect(24, 8, 8, 8, SKIN);
  noise(24, 8, 8, 8, 12, [SKIN_DK, SKIN_LT]);

  // ===== BODY: 8x12x4 at offset (16,16) =====
  fillRect(20, 16, 8, 4, SHIRT);   // top (shoulders)
  noise(20, 16, 8, 4, 8, [SHIRT_DK, SHIRT_LT]);
  fillRect(28, 16, 8, 4, SHIRT_DK);  // bottom (waist)
  noise(28, 16, 8, 4, 6, [SHIRT, BLACK]);
  // Right side of body
  fillRect(16, 20, 4, 12, SHIRT);
  noise(16, 20, 4, 12, 10, [SHIRT_DK, SHIRT_LT]);
  fillRect(16, 30, 4, 2, PANTS);
  // Front of body — shirt with tattered hem
  fillRect(20, 20, 8, 12, SHIRT);
  noise(20, 20, 8, 12, 20, [SHIRT_DK, SHIRT_LT]);
  fillRect(22, 22, 1, 4, BLACK);   // shirt tear
  fillRect(25, 26, 1, 3, BLACK);
  fillRect(20, 29, 8, 3, PANTS);   // pants showing through tattered hem
  noise(20, 29, 8, 3, 6, [PANTS_DK, PANTS_LT]);
  fillRect(20, 28, 8, 1, BLACK);   // belt line
  // Left side of body
  fillRect(28, 20, 4, 12, SHIRT);
  noise(28, 20, 4, 12, 10, [SHIRT_DK, SHIRT_LT]);
  fillRect(28, 30, 4, 2, PANTS);
  // Back of body
  fillRect(32, 20, 8, 12, SHIRT);
  noise(32, 20, 8, 12, 18, [SHIRT_DK, SHIRT_LT]);
  fillRect(32, 29, 8, 3, PANTS);
  noise(32, 29, 8, 3, 6, [PANTS_DK, PANTS_LT]);
  fillRect(32, 28, 8, 1, BLACK);

  // ===== ARMS: 4x12x4 at offset (40,16) — shared by both arms =====
  fillRect(44, 16, 4, 4, SHIRT);   // top (shoulder)
  noise(44, 16, 4, 4, 4, [SHIRT_DK, SHIRT_LT]);
  fillRect(48, 16, 4, 4, SKIN);    // bottom (hand)
  noise(48, 16, 4, 4, 4, [SKIN_DK, SKIN_LT]);
  // Right side of arm — sleeve on top half, skin on bottom
  fillRect(40, 20, 4, 7, SHIRT);
  noise(40, 20, 4, 7, 6, [SHIRT_DK, SHIRT_LT]);
  fillRect(40, 27, 4, 5, SKIN);
  noise(40, 27, 4, 5, 4, [SKIN_DK, SKIN_LT]);
  fillRect(40, 26, 4, 1, SHIRT_DK);  // sleeve cuff
  // Front of arm
  fillRect(44, 20, 4, 7, SHIRT);
  noise(44, 20, 4, 7, 6, [SHIRT_DK, SHIRT_LT]);
  fillRect(44, 27, 4, 5, SKIN);
  noise(44, 27, 4, 5, 4, [SKIN_DK, SKIN_LT]);
  fillRect(44, 26, 4, 1, SHIRT_DK);
  px(45, 29, SKIN_DK); px(46, 30, SKIN_DK);  // finger lines
  // Left side of arm
  fillRect(48, 20, 4, 7, SHIRT);
  noise(48, 20, 4, 7, 6, [SHIRT_DK, SHIRT_LT]);
  fillRect(48, 27, 4, 5, SKIN);
  noise(48, 27, 4, 5, 4, [SKIN_DK, SKIN_LT]);
  fillRect(48, 26, 4, 1, SHIRT_DK);
  // Back of arm
  fillRect(52, 20, 4, 7, SHIRT);
  noise(52, 20, 4, 7, 6, [SHIRT_DK, SHIRT_LT]);
  fillRect(52, 27, 4, 5, SKIN);
  noise(52, 27, 4, 5, 4, [SKIN_DK, SKIN_LT]);
  fillRect(52, 26, 4, 1, SHIRT_DK);

  // ===== LEGS: 4x12x4 at offset (0,16) — shared by both legs =====
  fillRect(4, 16, 4, 4, PANTS);    // top (hip)
  noise(4, 16, 4, 4, 4, [PANTS_DK, PANTS_LT]);
  fillRect(8, 16, 4, 4, BLACK);    // bottom (foot/shoe)
  fillRect(8, 16, 4, 1, '#3a3a3a');
  // Right side of leg — pants + shoe
  fillRect(0, 20, 4, 9, PANTS);
  noise(0, 20, 4, 9, 8, [PANTS_DK, PANTS_LT]);
  fillRect(0, 29, 4, 3, '#1a1a1a');  // shoe
  fillRect(0, 28, 4, 1, PANTS_DK);   // cuff
  // Front of leg
  fillRect(4, 20, 4, 9, PANTS);
  noise(4, 20, 4, 9, 8, [PANTS_DK, PANTS_LT]);
  fillRect(4, 29, 4, 3, '#1a1a1a');
  fillRect(4, 28, 4, 1, PANTS_DK);
  fillRect(4, 24, 4, 1, PANTS_DK);   // knee seam
  // Left side of leg
  fillRect(8, 20, 4, 9, PANTS);
  noise(8, 20, 4, 9, 8, [PANTS_DK, PANTS_LT]);
  fillRect(8, 29, 4, 3, '#1a1a1a');
  fillRect(8, 28, 4, 1, PANTS_DK);
  // Back of leg
  fillRect(12, 20, 4, 9, PANTS);
  noise(12, 20, 4, 9, 8, [PANTS_DK, PANTS_LT]);
  fillRect(12, 29, 4, 3, '#1a1a1a');
  fillRect(12, 28, 4, 1, PANTS_DK);

  return c;
}

// Procedural zombie texture — generated once, synchronously, at script load.
const zombiePngCanvas = makeZombieTextureCanvas();
const zombiePngLoaded = true;  // always true — canvas is ready immediately
const zombieTexCache = {};

// Crop a region from the procedural zombie canvas → CanvasTexture.
// Interface unchanged from the original.
function cropZombieTex(px, py, pw, ph) {
  const key = px + '_' + py + '_' + pw + '_' + ph;
  if (zombieTexCache[key]) return zombieTexCache[key];
  const c = document.createElement('canvas');
  c.width = Math.max(1, pw); c.height = Math.max(1, ph);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(zombiePngCanvas, px, py, pw, ph, 0, 0, pw, ph);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  zombieTexCache[key] = t;
  return t;
}

// Build per-face material array for a body part box. Uses the standard
// Minecraft entity UV layout (same as buildCowBox above). Material order
// matches Three.js BoxGeometry face order: [+X, -X, +Y, -Y, +Z, -Z].
// NOTE: In this game the entity's forward direction is -Z (head/snout at -Z).
// Minecraft's UV layout assumes forward = +Z, so FRONT/BACK are swapped
// to put the face/snout texture on the -Z side (entity's actual forward).
function buildZombieBoxMaterials(w, h, d, texU, texV, offsetPush = false) {
  const mk = (tex) => {
    const m = new THREE.MeshLambertMaterial({ map: tex });
    if (offsetPush) {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    }
    return m;
  };
  return [
    mk(cropZombieTex(texU,          texV+d,     d, h)),  // +X RIGHT
    mk(cropZombieTex(texU+d+w,      texV+d,     d, h)),  // -X LEFT
    mk(cropZombieTex(texU+d,        texV,       w, d)),  // +Y TOP
    mk(cropZombieTex(texU+d,        texV+d+h,   w, d)),  // -Y BOTTOM
    mk(cropZombieTex(texU+2*d+w,    texV+d,     w, h)),  // +Z BACK  (swapped)
    mk(cropZombieTex(texU+d,        texV+d,     w, h)),  // -Z FRONT (swapped — face goes here)
  ];
}

// Build a vanilla Minecraft zombie biped model (head, body, 2 arms, 2 legs).
// Uses zombie.png (64x32 in 1.12.2) with the standard biped UV layout:
//   Head:  8x8x8  at (0,0)
//   Body:  8x12x4 at (16,16)
//   R arm: 8x12x4 at (40,16)
//   L arm: 8x12x4 at (40,16)  (mirrored — same texture region)
//   R leg: 4x12x4 at (0,16)
//   L leg: 4x12x4 at (0,16)   (mirrored — same texture region)
function buildZombieMesh() {
  const g = new THREE.Group();
  // Scale: zombie is ~1.95 blocks tall in vanilla (head 8px + body 12px + leg 12px = 32px).
  // 32px × 0.0625 = 2.0 blocks. Good.
  const SCALE = 0.0625; // 1/16

  // === HEAD === (8x8x8 at texU=0, texV=0). offsetPush so it doesn't z-fight with body.
  const headMats = buildZombieBoxMaterials(8, 8, 8, 0, 0, true);
  const head = new THREE.Mesh(new THREE.BoxGeometry(8 * SCALE, 8 * SCALE, 8 * SCALE), headMats);
  // Head sits on top of the body. Body top is at leg(12) + body(12) = 24px. Head center at 28px.
  head.position.set(0, 28 * SCALE, 0);
  // Wrap head in a pivot group so we can rotate it independently (look at player)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 24 * SCALE, 0); // pivot at top of body / bottom of head
  head.position.set(0, 4 * SCALE, 0);       // head center 4px above pivot
  headPivot.add(head);
  g.add(headPivot);

  // === BODY === (8x12x4 at texU=16, texV=16)
  const bodyMats = buildZombieBoxMaterials(8, 12, 4, 16, 16, false);
  const body = new THREE.Mesh(new THREE.BoxGeometry(8 * SCALE, 12 * SCALE, 4 * SCALE), bodyMats);
  // Body center at leg(12) + body(6) = 18px
  body.position.set(0, 18 * SCALE, 0);
  g.add(body);

  // === ARMS === (8x12x4 at texU=40, texV=16). Zombies hold arms forward.
  // Right arm pivot at shoulder (top of body, +X side)
  const armMats = buildZombieBoxMaterials(4, 12, 4, 40, 16, true);
  function buildArm(sideX) {
    const pivot = new THREE.Group();
    pivot.position.set(sideX * (4 + 4) * SCALE, 24 * SCALE, 0); // shoulder at body edge + arm half-width
    const arm = new THREE.Mesh(new THREE.BoxGeometry(4 * SCALE, 12 * SCALE, 4 * SCALE), armMats);
    arm.position.set(0, -6 * SCALE, 0); // arm hangs down 6px below pivot
    // Zombies hold arms forward (classic pose): rotate -90° around X
    arm.rotation.x = -Math.PI / 2;
    arm.position.set(0, -6 * SCALE, 6 * SCALE); // reposition after rotation
    pivot.add(arm);
    return pivot;
  }
  const armR = buildArm(1);   // right arm (+X)
  const armL = buildArm(-1);  // left arm (-X)
  g.add(armR);
  g.add(armL);

  // === LEGS === (4x12x4 at texU=0, texV=16)
  const legMats = buildZombieBoxMaterials(4, 12, 4, 0, 16, true);
  function buildLeg(sideX) {
    const pivot = new THREE.Group();
    pivot.position.set(sideX * 2 * SCALE, 12 * SCALE, 0); // hip at body bottom edge
    const leg = new THREE.Mesh(new THREE.BoxGeometry(4 * SCALE, 12 * SCALE, 4 * SCALE), legMats);
    leg.position.set(0, -6 * SCALE, 0); // leg hangs below pivot
    pivot.add(leg);
    return pivot;
  }
  const legR = buildLeg(1);
  const legL = buildLeg(-1);
  g.add(legR);
  g.add(legL);

  g.userData = { headPivot, armR, armL, legR, legL, body, head };
  return g;
}

// === Zombie state ===
const zombies = [];        // array of zombie state objects
const MAX_ZOMBIES = 5;     // hard cap on simultaneous zombies
let zombieSpawnTimer = 0;  // seconds until next spawn attempt
const ZOMBIE_SIGHT_RANGE = 16;
const ZOMBIE_ATTACK_RANGE = 1.6;
const ZOMBIE_ATTACK_DAMAGE = 3;
const ZOMBIE_ATTACK_COOLDOWN = 0.9;
const ZOMBIE_SPEED = 1.6;   // blocks/second (slower than player's 5.2)
const ZOMBIE_HP = 20;        // 4 hit points (4 left-clicks to kill)

// Returns true if it's currently "night" enough for zombies to spawn.
// sinA < -0.05 means the sun is just below the horizon (full night).
function isNightTime() {
  const sinA = Math.sin(dayTime * Math.PI * 2);
  return sinA < -0.05;
}

// Returns true if the sun is high enough that zombies should burn.
function isDaylight() {
  const sinA = Math.sin(dayTime * Math.PI * 2);
  return sinA > 0.20;
}

function spawnZombie() {
  if (zombies.length >= MAX_ZOMBIES) return;
  // Pick a spawn position: on a grass/dirt/sand/stone surface, at least 10
  // blocks from the player, within 24 blocks. Try 10 random positions.
  for (let attempt = 0; attempt < 10; attempt++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 14 + Math.random() * 14;  // 14-28 blocks away
    const sx = Math.floor(player.pos.x + Math.cos(angle) * dist);
    const sz = Math.floor(player.pos.z + Math.sin(angle) * dist);
    // world is unbounded now — spawn distance (≤28) is always within loaded chunks
    // Find top solid block at (sx, sz)
    for (let y = 60; y >= 1; y--) {
      const b = getBlock(sx, y, sz);
      if (b && b !== 'water' && b !== 'leaves') {
        // Need 2 air blocks above
        if (getBlock(sx, y+1, sz) || getBlock(sx, y+2, sz)) break;
        const mesh = buildZombieMesh();
        mesh.position.set(sx + 0.5, y + 1, sz + 0.5);
        scene.add(mesh);
        zombies.push({
          mesh,
          x: sx + 0.5, y: y + 1, z: sz + 0.5,
          hp: ZOMBIE_HP,
          aggro: false,
          attackCooldown: 0,
          wanderTimer: 0, wanderDx: 0, wanderDz: 0,
          legPhase: 0, vy: 0, onGround: true,
          burnTimer: 0,
        });
        return;
      }
    }
  }
}

function despawnZombie(z) {
  if (!z || !z.mesh) return;
  scene.remove(z.mesh);
  z.mesh.traverse(m => {
    if (!m.isMesh) return;
    if (m.geometry) m.geometry.dispose();
  });
  const i = zombies.indexOf(z);
  if (i >= 0) zombies.splice(i, 1);
}

function killZombie(z) {
  if (!z) return;
  // Award XP for the kill
  if (typeof addXP === 'function') addXP(0.15);
  // Drop nothing for now (zombies would drop rotten flesh in vanilla)
  despawnZombie(z);
}

// DDA voxel line-of-sight check from zombie eye to player eye.
// Returns true if no opaque block (other than leaves/glass) blocks the ray.
function zombieHasLineOfSight(zx, zy, zz, px, py, pz) {
  const dx = px - zx, dy = py - zy, dz = pz - zz;
  const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
  if (dist > ZOMBIE_SIGHT_RANGE) return false;
  const ndx = dx / dist, ndy = dy / dist, ndz = dz / dist;
  // Step along the ray in small increments (0.25 block) and check each voxel.
  const steps = Math.ceil(dist / 0.25);
  for (let i = 1; i < steps; i++) {  // skip start (i=0) which is zombie eye
    const t = i * 0.25;
    const bx = Math.floor(zx + ndx * t);
    const by = Math.floor(zy + ndy * t);
    const bz = Math.floor(zz + ndz * t);
    const b = getBlock(bx, by, bz);
    if (b && b !== 'water' && b !== 'leaves' && b !== 'glass' && b !== 'torch' && b !== 'ladder' && b !== 'bed') {
      return false;  // opaque block in the way
    }
  }
  return true;
}

// Flash the zombie red when hit (same pattern as flashCowRed)
function flashZombieRed(z) {
  if (!z || !z.mesh) return;
  const states = new Map();
  z.mesh.traverse(m => {
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach(mat => {
      if (!states.has(mat)) {
        states.set(mat, { color: mat.color.getHex(), emissive: mat.emissive ? mat.emissive.getHex() : null });
        mat.color.set(0xff3333);
        if (mat.emissive) mat.emissive.set(0x661111);
      }
    });
  });
  setTimeout(() => {
    states.forEach((s, mat) => {
      mat.color.setHex(s.color);
      if (mat.emissive && s.emissive !== null) mat.emissive.setHex(s.emissive);
    });
  }, 150);
}

// Player left-click on zombie: raycast from camera; if a zombie is hit, damage it.
let zombieHitCooldown = 0;
function tryHitZombie() {
  if (zombieHitCooldown > 0) return false;
  const origin = camera.position.clone();
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  let bestZ = null, bestDist = Infinity;
  for (const z of zombies) {
    if (!z.mesh || z.hp <= 0) continue;
    // Sphere check at zombie chest height
    const cx = z.x, cy = z.y + 1.0, cz = z.z;
    const ox = cx - origin.x, oy = cy - origin.y, oz = cz - origin.z;
    const dist = ox*dir.x + oy*dir.y + oz*dir.z;
    if (dist < 0 || dist > 4.5) continue;
    const perp = Math.sqrt(ox*ox + oy*oy + oz*oz - dist*dist);
    if (perp > 0.7) continue;
    if (dist < bestDist) { bestDist = dist; bestZ = z; }
  }
  if (!bestZ) return false;
  zombieHitCooldown = 0.4;
  const heldItem = HOTBAR[selectedSlot];
  const hitDamage = (heldItem === 'sword') ? 5 : 1;
  bestZ.hp -= hitDamage;
  SFX.cowHit();
  triggerSwing();
  flashZombieRed(bestZ);
  // Hit knockback: push zombie away from player
  const kbx = bestZ.x - player.pos.x;
  const kbz = bestZ.z - player.pos.z;
  const kbLen = Math.sqrt(kbx*kbx + kbz*kbz) || 1;
  bestZ.x += (kbx / kbLen) * 0.4;
  bestZ.z += (kbz / kbLen) * 0.4;
  if (bestZ.hp <= 0) killZombie(bestZ);
  return true;
}

function tickZombies(dt) {
  // Decrement global cooldowns
  if (zombieHitCooldown > 0) zombieHitCooldown -= dt;

  // Spawn timer: try to spawn a zombie every ~6 seconds at night, up to MAX_ZOMBIES.
  if (isNightTime()) {
    zombieSpawnTimer -= dt;
    if (zombieSpawnTimer <= 0) {
      zombieSpawnTimer = 5 + Math.random() * 4;  // 5-9 seconds
      spawnZombie();
    }
  } else {
    zombieSpawnTimer = 0;
  }

  const px = player.pos.x, py = player.pos.y, pz = player.pos.z;
  const eyeY = py + player.eye - player.height;

  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    if (!z.mesh) { zombies.splice(i, 1); continue; }

    // Burn in daylight (after a brief grace period so they don't all die at sunrise)
    if (isDaylight()) {
      z.burnTimer += dt;
      if (z.burnTimer > 2.0) {
        // 1 HP damage per second while burning
        z.hp -= dt;
        // Flash orange/red while burning
        z.mesh.traverse(m => {
          if (!m.isMesh) return;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach(mat => {
            if (!mat._burnOriginalColor) mat._burnOriginalColor = mat.color.getHex();
            mat.color.setHex((Math.floor(performance.now() / 100) % 2) ? 0xff6622 : 0xcc4411);
          });
        });
      }
      if (z.hp <= 0) { killZombie(z); continue; }
    } else {
      z.burnTimer = 0;
      // Restore original colors if we were burning
      z.mesh.traverse(m => {
        if (!m.isMesh) return;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach(mat => {
          if (mat._burnOriginalColor !== undefined) {
            mat.color.setHex(mat._burnOriginalColor);
            delete mat._burnOriginalColor;
          }
        });
      });
    }

    // Decrease attack cooldown
    if (z.attackCooldown > 0) z.attackCooldown -= dt;

    // === AI: line-of-sight check ===
    const zEyeY = z.y + 1.6; // ~eye level for a 2-block-tall zombie
    const canSee = zombieHasLineOfSight(z.x, zEyeY, z.z, px, eyeY, pz);
    if (canSee) z.aggro = true;
    // Lose aggro if player is far away and out of sight for a while
    if (!canSee && z.aggro) {
      z._loseAggroTimer = (z._loseAggroTimer || 0) + dt;
      if (z._loseAggroTimer > 6) { z.aggro = false; z._loseAggroTimer = 0; }
    } else {
      z._loseAggroTimer = 0;
    }

    // === Movement target ===
    let moveDx = 0, moveDz = 0;
    if (z.aggro) {
      // Chase player
      const ddx = px - z.x, ddz = pz - z.z;
      const dlen = Math.sqrt(ddx*ddx + ddz*ddz);
      if (dlen > 0.001) {
        moveDx = (ddx / dlen) * ZOMBIE_SPEED;
        moveDz = (ddz / dlen) * ZOMBIE_SPEED;
      }
      // Face the player
      z.mesh.rotation.y = Math.atan2(-ddx, -ddz);
    } else {
      // Wander
      z.wanderTimer -= dt;
      if (z.wanderTimer <= 0) {
        z.wanderTimer = 2 + Math.random() * 3;
        if (Math.random() < 0.4) { z.wanderDx = 0; z.wanderDz = 0; }
        else {
          const ang = Math.random() * Math.PI * 2;
          z.wanderDx = Math.sin(ang) * 0.5;
          z.wanderDz = Math.cos(ang) * 0.5;
        }
      }
      moveDx = z.wanderDx;
      moveDz = z.wanderDz;
      if (moveDx !== 0 || moveDz !== 0) {
        z.mesh.rotation.y = Math.atan2(-moveDx, -moveDz);
      }
    }

    // === Gravity ===
    if (!z.onGround) {
      z.vy -= 22 * dt;
      z.y += z.vy * dt;
      const bx = Math.floor(z.x), bz = Math.floor(z.z);
      for (let y = Math.floor(z.y) + 1; y >= 0; y--) {
        const b = getBlock(bx, y, bz);
        if (b && b !== 'water' && b !== 'torch' && b !== 'ladder') {
          if (z.y <= y + 1 + 0.05) {
            z.y = y + 1;
            z.vy = 0;
            z.onGround = true;
          }
          break;
        }
      }
    } else {
      // Snap to ground
      const bx = Math.floor(z.x), bz = Math.floor(z.z);
      for (let y = Math.floor(z.y) + 1; y >= 0; y--) {
        const b = getBlock(bx, y, bz);
        if (b && b !== 'water' && b !== 'torch' && b !== 'ladder') { z.y = y + 1; break; }
      }
    }

    // === Movement with wall slide + 1-block jump ===
    const isMoving = moveDx !== 0 || moveDz !== 0;
    if (isMoving) {
      const nx = z.x + moveDx * dt;
      const nz = z.z + moveDz * dt;
      // Try full move
      const footY = Math.floor(z.y);
      const bx1 = Math.floor(nx), bz1 = Math.floor(nz);
      const blocked = (bx) => getBlock(bx, footY, bz1) || getBlock(bx, footY + 1, bz1);
      const canFull   = !getBlock(bx1, footY, bz1) && !getBlock(bx1, footY + 1, bz1);
      const canXOnly  = !getBlock(bx1, footY, Math.floor(z.z)) && !getBlock(bx1, footY + 1, Math.floor(z.z));
      const canZOnly  = !getBlock(Math.floor(z.x), footY, bz1) && !getBlock(Math.floor(z.x), footY + 1, bz1);
      if (canFull) { z.x = nx; z.z = nz; }
      else if (canXOnly) { z.x = nx; }
      else if (canZOnly) { z.z = nz; }
      else if (z.onGround) {
        // Try to jump a 1-block wall
        z.vy = 7.0;
        z.onGround = false;
      }
      // Leg swing animation
      z.legPhase = (z.legPhase || 0) + dt * 5;
      const swing = Math.sin(z.legPhase) * 0.4;
      if (z.mesh.userData.legR) z.mesh.userData.legR.rotation.x = swing;
      if (z.mesh.userData.legL) z.mesh.userData.legL.rotation.x = -swing;
      if (z.mesh.userData.armR) z.mesh.userData.armR.rotation.x = -swing * 0.3;
      if (z.mesh.userData.armL) z.mesh.userData.armL.rotation.x = swing * 0.3;
    } else {
      // Damp limbs back to neutral
      if (z.mesh.userData.legR) z.mesh.userData.legR.rotation.x *= 0.85;
      if (z.mesh.userData.legL) z.mesh.userData.legL.rotation.x *= 0.85;
    }

    // === Attack player if in range ===
    const dxP = z.x - px, dyP = (z.y + 1.0) - eyeY, dzP = z.z - pz;
    const distToPlayer = Math.sqrt(dxP*dxP + dyP*dyP + dzP*dzP);
    if (z.aggro && distToPlayer < ZOMBIE_ATTACK_RANGE && z.attackCooldown <= 0) {
      z.attackCooldown = ZOMBIE_ATTACK_COOLDOWN;
      // Only deal damage in survival mode (creative = no damage)
      if (currentGameMode === 'survival') {
        playSound('sfx-zombie', 0.75);
        damagePlayer(ZOMBIE_ATTACK_DAMAGE, 'was slain by a Zombie');
      }
      // Lunge animation: swing both arms forward briefly
      if (z.mesh.userData.armR) z.mesh.userData.armR.rotation.x = -1.2;
      if (z.mesh.userData.armL) z.mesh.userData.armL.rotation.x = -1.2;
    }

    // === Update mesh position ===
    z.mesh.position.set(z.x, z.y, z.z);

    // Head looks slightly toward the player when aggro
    if (z.mesh.userData.headPivot && z.aggro) {
      const lookYaw = Math.atan2(px - z.x, pz - z.z) - z.mesh.rotation.y;
      z.mesh.userData.headPivot.rotation.y = Math.max(-0.6, Math.min(0.6, lookYaw));
    }
  }
}

/* ========== 11e. BOAT SYSTEM ==========
   - Oak plank procedural texture
   - 3D boat mesh (hull + walls + seats)
   - Place on water with boat item
   - Right-click to enter (driver or passenger)
   - WASD / joystick steers on water
   - Sneak or EXIT button to dismount
   - Multiplayer: driver broadcasts boat pos; passenger rides visually
*/

// --- Boat texture (oak planks, procedural) ---
function makeBoatTex() {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#C49A3C';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#A87828';
  for (let y = 0; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
  ctx.fillStyle = '#D4AA50';
  [[2,1],[8,5],[4,9],[12,2],[6,13],[10,7]].forEach(([x,y]) => ctx.fillRect(x, y, 1, 3));
  ctx.fillStyle = '#8B6010';
  [[0,3],[7,3],[0,7],[7,7],[0,11],[7,11],[0,15],[7,15]].forEach(([x,y]) => ctx.fillRect(x, y, 16, 1));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}
const _boatTex = makeBoatTex();

function buildBoatMesh() {
  const group = new THREE.Group();
  const mat = () => new THREE.MeshLambertMaterial({ map: _boatTex, color: 0xffffff });

  // Hull bottom
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.375, 0.125, 1.375), mat());
  hull.position.y = 0;
  group.add(hull);

  // Side walls
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.45, 1.375), mat());
  wallL.position.set(-0.625, 0.27, 0);
  group.add(wallL);

  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.45, 1.375), mat());
  wallR.position.set(0.625, 0.27, 0);
  group.add(wallR);

  // Front / back walls
  const wallF = new THREE.Mesh(new THREE.BoxGeometry(1.375, 0.45, 0.125), mat());
  wallF.position.set(0, 0.27, -0.625);
  group.add(wallF);

  const wallB = new THREE.Mesh(new THREE.BoxGeometry(1.375, 0.45, 0.125), mat());
  wallB.position.set(0, 0.27, 0.625);
  group.add(wallB);

  // Center divider (separates driver / passenger seats)
  const divider = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.3, 0.125), mat());
  divider.position.set(0, 0.2, 0);
  group.add(divider);

  // Two seat planks
  const seatF = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.07, 0.25), mat());
  seatF.position.set(0, 0.36, -0.28);
  group.add(seatF);

  const seatB = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.07, 0.25), mat());
  seatB.position.set(0, 0.36, 0.28);
  group.add(seatB);

  group.userData.isBoat = true;
  return group;
}

// --- State ---
const boatEntities = {}; // id -> { mesh, x, y, z, yaw, id, driverName, passengerName }
let _boatIdCtr = 0;
let ridingBoat = null; // { id, seat:'driver'|'passenger' }

function spawnBoat(x, y, z) {
  const id = 'boat_' + (++_boatIdCtr) + '_' + Date.now();
  const mesh = buildBoatMesh();
  mesh.position.set(x, y, z);
  scene.add(mesh);
  boatEntities[id] = { mesh, x, y, z, yaw: player.yaw, id, driverName: null, passengerName: null };
  return id;
}

function removeBoat(id) {
  const b = boatEntities[id];
  if (!b) return;
  scene.remove(b.mesh);
  b.mesh.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  delete boatEntities[id];
  if (ridingBoat && ridingBoat.id === id) exitBoat();
}

// Seat offsets (local to boat): driver = front, passenger = back
const BOAT_SEAT_OFFSET = { driver: new THREE.Vector3(0, 0.5, -0.25), passenger: new THREE.Vector3(0, 0.5, 0.28) };

function enterBoat(id) {
  const b = boatEntities[id];
  if (!b) return;
  if (ridingBoat) return; // already riding
  const seat = !b.driverName ? 'driver' : (!b.passengerName ? 'passenger' : null);
  if (!seat) { showActionMessage('Boat is full!'); return; }
  if (seat === 'driver') b.driverName = 'Player';
  else b.passengerName = 'Player';
  ridingBoat = { id, seat };
  player.vel.set(0, 0, 0);
  document.getElementById('btn-exit-boat').classList.remove('hidden');
  showActionMessage(seat === 'driver' ? 'Steering boat' : 'Riding as passenger');
}

function exitBoat() {
  if (!ridingBoat) return;
  const b = boatEntities[ridingBoat.id];
  if (b) {
    if (ridingBoat.seat === 'driver') b.driverName = null;
    else b.passengerName = null;
  }
  // Eject player to the side of the boat
  if (b) {
    player.pos.set(b.x + 1.2, b.y + 1.5, b.z);
    player.vel.set(0, 0.5, 0);
  }
  ridingBoat = null;
  document.getElementById('btn-exit-boat').classList.add('hidden');
}

function tryEnterNearbyBoat() {
  for (const id in boatEntities) {
    const b = boatEntities[id];
    const dx = player.pos.x - b.x, dz = player.pos.z - b.z;
    if (Math.sqrt(dx*dx + dz*dz) < 2.2) {
      enterBoat(id);
      return true;
    }
  }
  return false;
}

// Tick boat riding physics: called from animation loop
const _boatDir = new THREE.Vector3();
function tryBreakNearbyBoat() {
  // Can't break if riding
  for (const id in boatEntities) {
    const b = boatEntities[id];
    const dx = player.pos.x - b.x, dz = player.pos.z - b.z;
    if (Math.sqrt(dx*dx + dz*dz) < 2.5) {
      if (ridingBoat && ridingBoat.id === id) exitBoat();
      removeBoat(id);
      spawnDrop(b.x, b.y + 0.5, b.z, 'boat');
      return true;
    }
  }
  return false;
}

function tickBoat(dt) {
  if (!ridingBoat) {
    // Rock idle boats gently
    for (const id in boatEntities) {
      const b = boatEntities[id];
      b.mesh.rotation.z = Math.sin(performance.now() * 0.001 + b.x) * 0.04;
    }
    return;
  }
  const b = boatEntities[ridingBoat.id];
  if (!b) { ridingBoat = null; return; }

  const BOAT_SPEED = 5.5;

  if (ridingBoat.seat === 'driver') {
    // Steer with yaw
    const yaw = player.yaw;
    let throttle = 0;
    let steer = 0;
    if (keys['KeyW'] || dpadState.up)    throttle =  1;
    if (keys['KeyS'] || dpadState.down)  throttle = -0.5;
    if (keys['KeyA'] || dpadState.left)  steer =  1;
    if (keys['KeyD'] || dpadState.right) steer = -1;
    // Also use joystick if active
    if (joy.active) {
      if (joy.y < -0.2) throttle =  1;
      if (joy.y >  0.2) throttle = -0.5;
      if (joy.x < -0.2) steer =  1;
      if (joy.x >  0.2) steer = -1;
    }

    b.yaw += steer * 1.8 * dt;
    _boatDir.set(Math.sin(b.yaw), 0, Math.cos(b.yaw));
    const nx = b.x + _boatDir.x * throttle * BOAT_SPEED * dt;
    const nz = b.z + _boatDir.z * throttle * BOAT_SPEED * dt;
    const hw = 0.9; // boat half-width for collision
    // Only move if no solid blocks in the way (check at water surface height)
    const bky = Math.floor(WATER_LEVEL + 0.35);
    const blockedX = solidAt(nx + Math.sign(_boatDir.x) * hw, WATER_LEVEL + 0.5, b.z) ||
                     solidAt(nx + Math.sign(_boatDir.x) * hw, WATER_LEVEL + 1.2, b.z);
    const blockedZ = solidAt(b.x, WATER_LEVEL + 0.5, nz + Math.sign(_boatDir.z) * hw) ||
                     solidAt(b.x, WATER_LEVEL + 1.2, nz + Math.sign(_boatDir.z) * hw);
    if (!blockedX) b.x = nx;
    if (!blockedZ) b.z = nz;
    // Keep boat at water surface
    b.y = WATER_LEVEL + 0.35;
    b.mesh.position.set(b.x, b.y, b.z);
    b.mesh.rotation.y = b.yaw;
    b.mesh.rotation.z = Math.sin(performance.now() * 0.001) * 0.04;

    // Lock player to driver seat
    const off = BOAT_SEAT_OFFSET.driver.clone()
      .applyEuler(new THREE.Euler(0, b.yaw, 0));
    player.pos.set(b.x + off.x, b.y + off.y + player.height, b.z + off.z);
    player.yaw = b.yaw + Math.PI;
    player.vel.set(0, 0, 0);
  } else {
    // Passenger just rides — snap to passenger seat
    const off = BOAT_SEAT_OFFSET.passenger.clone()
      .applyEuler(new THREE.Euler(0, b.yaw, 0));
    player.pos.set(b.x + off.x, b.y + off.y + player.height, b.z + off.z);
    player.vel.set(0, 0, 0);
    player.yaw = b.yaw + Math.PI;
  }

  // Exit on sneak
  if (keys['ShiftLeft'] || keys['ShiftRight'] || player.sneaking) exitBoat();
}


function flashBreak() {
  const el = document.getElementById('break-flash');
  el.style.transition = 'none';
  el.style.opacity = '1';
  el.style.width = '40px';
  el.style.height = '40px';
  requestAnimationFrame(() => {
    el.style.transition = 'all .25s ease-out';
    el.style.opacity = '0';
    el.style.width = '0px';
    el.style.height = '0px';
  });
}

/* ---------- 12. Hotbar UI ---------- */
// Draw a flat 2D top-face texture icon for each block.
// Textures are loaded async from CDN; if not ready yet, draws a gray placeholder.
// `tintColor` (optional CSS color string) is multiplied onto the drawn image —
// used for blocks whose raw texture is grayscale but rendered tinted in 3D
// (e.g. grass_top is gray, but the world material multiplies it by 0x79C05A).
function drawFlatIcon(pctx, size, topImg, tintColor) {
  pctx.clearRect(0, 0, size, size);
  pctx.imageSmoothingEnabled = false;
  // topImg may be an HTMLImageElement (CDN, check .complete) or an
  // HTMLCanvasElement (procedural / post-load CDN, always ready).
  const ready = topImg && (
    topImg instanceof HTMLCanvasElement ||
    (topImg.complete && topImg.naturalWidth > 0)
  );
  if (ready) {
    try {
      pctx.drawImage(topImg, 0, 0, size, size);
      // Apply material color tint (e.g. grass_top is grayscale in vanilla
      // Minecraft; the 3D material multiplies by a biome green. Replicate
      // that here so the 2D icon matches what the player sees in-world.)
      // Skip tint for white (#ffffff) — it's a no-op for opaque pixels but
      // breaks transparency (multiply fills transparent pixels with white).
      if (tintColor && tintColor.toLowerCase() !== '#ffffff') {
        pctx.globalCompositeOperation = 'multiply';
        pctx.fillStyle = tintColor;
        pctx.fillRect(0, 0, size, size);
        pctx.globalCompositeOperation = 'source-over';
      }
    } catch(e) {
      // Fallback if canvas is tainted or draw fails
      pctx.fillStyle = '#666';
      pctx.fillRect(0, 0, size, size);
    }
  } else {
    // Placeholder until texture arrives
    pctx.fillStyle = '#666';
    pctx.fillRect(0, 0, size, size);
  }
}

// Convenience: look up a block's top-face icon image + biome tint color,
// then draw it. Used everywhere we render a block icon to a 2D canvas.

function drawBlockIcon(pctx, size, type) {
  if (!type || !BLOCKS[type]) {
    pctx.fillStyle = '#666';
    pctx.fillRect(0, 0, size, size);
    return;
  }
  // Sign: draw the procedural sign icon (T_signIcon canvas, defined earlier)
  if (type === 'sign') {
    pctx.clearRect(0, 0, size, size);
    pctx.imageSmoothingEnabled = false;
    if (typeof T_signIcon !== 'undefined') {
      // Procedural sign icon (board + post, Craft3D original pixel art)
      pctx.drawImage(T_signIcon, 0, 0, size, size);
    } else {
      pctx.fillStyle = '#b5851a';
      pctx.fillRect(0, 0, size, size);
    }
    return;
  }
  // Torch: draw block/torch_on.png (already loaded as T.torch) on transparent bg
  if (type === 'torch') {
    pctx.clearRect(0, 0, size, size);
    pctx.imageSmoothingEnabled = false;
    const tImg = T.torch && T.torch.image;
    if (tImg && (tImg instanceof HTMLCanvasElement || (tImg.complete && tImg.naturalWidth > 0))) {
      pctx.drawImage(tImg, 0, 0, size, size);
    } else {
      // Fallback: procedural torch icon so slot isn't blank while texture loads
      const s = size / 16;
      // Stick
      pctx.fillStyle = '#8B6914';
      pctx.fillRect(7*s, 5*s, 2*s, 10*s);
      // Flame
      pctx.fillStyle = '#FF8800';
      pctx.fillRect(6*s, 2*s, 4*s, 3*s);
      pctx.fillStyle = '#FFCC00';
      pctx.fillRect(7*s, 1*s, 2*s, 2*s);
    }
    return;
  }
  // Ladder: draw ladder.png directly
  if (type === 'ladder') {
    pctx.clearRect(0, 0, size, size);
    pctx.imageSmoothingEnabled = false;
    const lImg = T.ladder && T.ladder.image;
    if (lImg && (lImg instanceof HTMLCanvasElement || (lImg.complete && lImg.naturalWidth > 0))) {
      pctx.drawImage(lImg, 0, 0, size, size);
    }
    return;
  }
  // Safety guard: blocks with empty mats arrays would crash on mats[0] below.
  // Draw a neutral placeholder and bail out.
  if (!BLOCKS[type].mats || BLOCKS[type].mats.length === 0) {
    pctx.fillStyle = '#666';
    pctx.fillRect(0, 0, size, size);
    return;
  }
  const hasMulti = BLOCKS[type].mats.length >= 6;
  const m = hasMulti ? BLOCKS[type].mats[2] : BLOCKS[type].mats[0];
  const topImg = m.map ? m.map.image : null;
  const tintColor = m.color ? '#' + m.color.getHexString() : null;
  drawFlatIcon(pctx, size, topImg, tintColor);
}

// Re-draw all hotbar slot icons — called after CDN textures finish loading.
function refreshHotbarIcons() {
  const slots = Array.from(hotbarEl.querySelectorAll('.slot'));
  slots.forEach((slot, i) => {
    const type = HOTBAR[i];
    if (!type || !BLOCKS[type]) return;
    const icon = slot.querySelector('canvas.icon');
    if (!icon) return;
    drawBlockIcon(icon.getContext('2d'), 64, type);
  });
  // Also refresh inv grid if open
  if (typeof invOpen !== 'undefined' && invOpen) buildInvGrid();
}

let selectedSlot = 0;
let equippedArmor = { helmet:null, chestplate:null, leggings:null, boots:null };
let pendingArmorPick = null; // armor type just clicked in the inv grid, awaiting a slot click
// hotbarEl is declared here so collectBlock (defined earlier) can reference it.
const hotbarEl = document.getElementById('hotbar');
HOTBAR.forEach((type, i) => {
  const slot = document.createElement('div');
  slot.className = 'slot' + (i === 0 ? ' active' : '');
  slot.dataset.i = i;
  const icon = document.createElement('canvas');
  icon.className = 'icon';
  icon.width = icon.height = 64;
  drawBlockIcon(icon.getContext('2d'), 64, type);
  slot.appendChild(icon);
  slot.addEventListener('click', () => selectSlot(i));
  slot.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); selectSlot(i); }, { passive:false });
  hotbarEl.appendChild(slot);
});

/* ---------- 12b. Procedural HUD icons (Craft3D original pixel art) ----------
   Hearts and hunger drums are hand-drawn 9x9 pixel-art sprites (no Minecraft
   assets loaded). Each icon comes in 3 variants: full, half, and empty.
   Sprites are rendered to canvas → data URL and assigned to <img> elements.
*/

const ICON_SCALE = 2;

// Procedural icon generator: parses a string-grid `rows` where each character
// maps to a color in `colorMap`. Returns a data URL.
function _makeProceduralIcon(rows, colorMap, scale) {
  const W = rows[0].length, H = rows.length;
  const c = document.createElement('canvas');
  c.width = W * scale; c.height = H * scale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ch = rows[y][x];
      if (ch === ' ' || !colorMap[ch]) continue;
      ctx.fillStyle = colorMap[ch];
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c.toDataURL();
}

// Heart palette: O=outline (dark red), R=red fill, H=pink highlight, G=gray
const _HC = { O:'#3C0000', R:'#BE0000', H:'#FF4040', G:'#7F7F7F' };
// Drumstick palette: O=outline, H=highlight, B=bone-bright, P=peach/meat, D=deep shade, W=bone-white, G=gray
const _DC = { O:'#3C1A00', H:'#F0A050', B:'#FFF6DC', P:'#C06A28', D:'#8A3F14', W:'#FFE8C2', G:'#7F7F7F' };

// === Hearts (9x9, symmetric around col 4) ===
// Full heart: red with dark outline, pink highlight on top-left lobe.
const _HEART_FULL = [
  '         ',
  ' OH   OO ',
  'OHRO ORRO',
  'ORRRRRRRO',
  'ORRRRRRRO',
  ' ORRRRRO ',
  '  ORRRO  ',
  '   ORO   ',
  '    O    ',
];
// Half heart: left half full red, right half gray (empty outline shape).
const _HEART_HALF = [
  '         ',
  ' OH   GG ',
  'OHRO GGGG',
  'ORRRRGGGG',
  'ORRRRGGGG',
  ' ORRRGGG ',
  '  ORRGG  ',
  '   ORG   ',
  '    O    ',
];
// Empty heart: same shape as full, all gray (desaturated).
const _HEART_EMPTY = [
  '         ',
  ' GG   GG ',
  'GGGG GGGG',
  'GGGGGGGGG',
  'GGGGGGGGG',
  ' GGGGGGG ',
  '  GGGGG  ',
  '   GGG   ',
  '    G    ',
];

// === Hunger drums (11x11, meat-on-bone shape closer to the 🍖 emoji:
// round meat lobe top-left with a bite notch, bone handle bottom-right) ===
// Full drumstick.
const _DRUM_FULL = [
  '           ',
  '  OOOOO    ',
  ' OHBBBPO   ',
  'OHBBBBPDO  ',
  'OBBBBPPDO  ',
  'OBBBPPDDO  ',
  'OPPPDDDO   ',
  ' OPDDDO OO ',
  '  ODDO OWO ',
  '   OO OWWO ',
  '      OWO  ',
];
// Half drumstick: left half full, right half gray.
const _DRUM_HALF = [
  '           ',
  '  OOOGG    ',
  ' OHBBGGG   ',
  'OHBBBGGGG  ',
  'OBBBBGGGG  ',
  'OBBBGGGGG  ',
  'OPPGGGGO   ',
  ' OPGGGO OO ',
  '  OGGO OGO ',
  '   OO OGGO ',
  '      OGO  ',
];
// Empty drumstick: same shape, all gray.
const _DRUM_EMPTY = [
  '           ',
  '  OOOOO    ',
  ' OGGGGGO   ',
  'OGGGGGGGO  ',
  'OGGGGGGGO  ',
  'OGGGGGGGO  ',
  'OGGGGGGO   ',
  ' OGGGGO OO ',
  '  OGGO OGO ',
  '   OO OGGO ',
  '      OGO  ',
];

let heartFullURL  = _makeProceduralIcon(_HEART_FULL,  _HC, ICON_SCALE);
let heartHalfURL  = _makeProceduralIcon(_HEART_HALF,  _HC, ICON_SCALE);
let heartEmptyURL = _makeProceduralIcon(_HEART_EMPTY, _HC, ICON_SCALE);
let drumFullURL   = _makeProceduralIcon(_DRUM_FULL,   _DC, ICON_SCALE);
let drumHalfURL   = _makeProceduralIcon(_DRUM_HALF,   _DC, ICON_SCALE);
let drumEmptyURL  = _makeProceduralIcon(_DRUM_EMPTY,  _DC, ICON_SCALE);

// No CDN fetch — procedural icons are used directly.

const heartsEl = document.getElementById('hearts');
const hungerEl = document.getElementById('hunger');

// Build 10 heart imgs + 10 hunger imgs
const heartImgs = [];
const hungerImgs = [];
for (let i = 0; i < 10; i++) {
  const hi = document.createElement('img');
  hi.width = hi.height = 9 * ICON_SCALE;
  heartsEl.appendChild(hi);
  heartImgs.push(hi);
  const di = document.createElement('img');
  di.width = di.height = 9 * ICON_SCALE;
  hungerEl.appendChild(di);
  hungerImgs.push(di);
}

function updateHeartIcons() {
  const effMax = player.maxHealth + (player.armourBonus || 0);
  ensureHeartSlots();
  const hp = Math.max(0, Math.min(effMax, player.health));
  for (let i = 0; i < heartImgs.length; i++) {
    const v = hp - i * 2;
    heartImgs[i].src = v >= 2 ? heartFullURL : v === 1 ? heartHalfURL : heartEmptyURL;
  }
}

// Dynamically grow/shrink the row of heart icons to match the player's
// effective max HP (base 20 + armour bonus). Always reserves at least 10
// slots so the baseline UI is unchanged when no armour is worn.
function ensureHeartSlots() {
  const effMax = player.maxHealth + (player.armourBonus || 0);
  const needed = Math.max(10, Math.ceil(effMax / 2));
  while (heartImgs.length < needed) {
    const hi = document.createElement('img');
    hi.width = hi.height = 9 * ICON_SCALE;
    heartsEl.appendChild(hi);
    heartImgs.push(hi);
  }
  while (heartImgs.length > needed) {
    const extra = heartImgs.pop();
    if (extra && extra.parentNode) extra.parentNode.removeChild(extra);
  }
}

// Recompute the player's armour HP bonus by scanning their inventory for the
// best armour item they currently own (anywhere in survival counts). Updates
// player.armourBonus, clamps current health if it now exceeds the new cap,
// and refreshes the heart icon row.
function recomputeArmourBonus() {
  if (typeof ARMOUR_BONUS === 'undefined') return;
  let best = 0;
  for (const t in ARMOUR_BONUS) {
    if (survivalCounts[t] && survivalCounts[t] > 0 && ARMOUR_BONUS[t] > best) {
      best = ARMOUR_BONUS[t];
    }
  }
  if (player.armourBonus !== best) {
    player.armourBonus = best;
    const effMax = player.maxHealth + player.armourBonus;
    if (player.health > effMax) player.health = effMax;
    ensureHeartSlots();
    updateHeartIcons();
  }
}

function updateHungerIcons() {
  const hg = Math.max(0, Math.min(player.maxHunger, player.hunger));
  for (let i = 0; i < 10; i++) {
    const idx = 9 - i;
    const v = hg - idx * 2;
    hungerImgs[i].src = v >= 2 ? drumFullURL : v === 1 ? drumHalfURL : drumEmptyURL;
  }
}

// === XP bar update ===
const xpFillEl  = document.getElementById('xp-fill');
const xpLevelEl = document.getElementById('xp-level');
const xpPercentEl = document.getElementById('xp-percent');
function updateXPBar() {
  const pct = Math.max(0, Math.min(1, player.xp)) * 100;
  if (xpFillEl) xpFillEl.style.width = pct + '%';
  if (xpPercentEl) xpPercentEl.textContent = Math.floor(pct) + '%';
  if (xpLevelEl) {
    if (xpLevelEl.textContent !== String(player.level) && xpLevelEl.textContent !== '') {
      xpLevelEl.classList.remove('level-up-pop');
      void xpLevelEl.offsetWidth; // restart animation
      xpLevelEl.classList.add('level-up-pop');
    }
    xpLevelEl.textContent = player.level;
  }
}
// Award XP when killing mobs / mining ores — call from the relevant code paths.
function addXP(amount) {
  player.xp += amount;
  while (player.xp >= 1) {
    player.xp -= 1;
    player.level++;
  }
  updateXPBar();
}

// Initial paint so HUD shows on first frame (before any movement).
updateHeartIcons();
updateHungerIcons();
updateXPBar();

function selectSlot(i) {
  selectedSlot = (i + HOTBAR.length) % HOTBAR.length;
  [...hotbarEl.children].forEach((c, j) => c.classList.toggle('active', j === selectedSlot));
  updateHeldItem();
}

addEventListener('keydown', e => {
  if (chatOpen || isTypingInInput()) return;
  const n = parseInt(e.key);
  if (n >= 1 && n <= HOTBAR.length) selectSlot(n - 1);
});
addEventListener('wheel', e => {
  selectSlot(selectedSlot + (e.deltaY > 0 ? 1 : -1));
});
// Mobile hotbar swipe: swipe left/right to scroll through slots
let hotbarSwipeX = null;
hotbarEl.addEventListener('touchstart', e => { hotbarSwipeX = e.touches[0].clientX; }, { passive:true });
hotbarEl.addEventListener('touchend', e => {
  if (hotbarSwipeX === null) return;
  const dx = e.changedTouches[0].clientX - hotbarSwipeX;
  hotbarSwipeX = null;
  if (Math.abs(dx) > 30) selectSlot(selectedSlot + (dx < 0 ? 1 : -1));
}, { passive:true });

/* ---------- 12c. Block Inventory Panel ---------- */
const invPanel  = document.getElementById('inv-panel');
const invGrid   = document.getElementById('inv-grid');
const invBtn    = document.getElementById('inv-btn');
const invClose  = document.getElementById('inv-close');
let   invOpen   = false;

// All placeable blocks (exclude water + bedrock + drop-only items from picker).
const INV_EXCLUDE = new Set(['water','bedrock','stick','pickaxe','iron_pickaxe','diamond_pickaxe','shovel','leather','furnaceLit']);

function buildInvGrid() {
  invGrid.innerHTML = '';
  const allTypes = Object.keys(BLOCKS).filter(k => !INV_EXCLUDE.has(k));
  allTypes.forEach(type => {
    const blockDef = BLOCKS[type];
    const slot = document.createElement('div');
    slot.className = 'inv-slot';

    const icon = document.createElement('canvas');
    icon.width = icon.height = 64;
    drawBlockIcon(icon.getContext('2d'), 64, type);

    const tip = document.createElement('div');
    tip.className = 'inv-tooltip';
    tip.textContent = blockDef.name;

    slot.appendChild(icon);
    slot.appendChild(tip);

    const pick = () => {
      if (ARMOUR_ITEM_SLOT[type]) {
        pendingArmorPick = type;
        document.querySelectorAll('.inv-slot.armor-pick-active').forEach(s => s.classList.remove('armor-pick-active'));
        slot.classList.add('armor-pick-active');
        return;
      }
      // Replace selected hotbar slot with this block type
      HOTBAR[selectedSlot] = type;
      currentHeld = null; // force held-item refresh
      // Redraw the hotbar icon for the active slot
      const activeSlotEl = hotbarEl.children[selectedSlot];
      if (activeSlotEl) {
        let hotbarIcon = activeSlotEl.querySelector('canvas.icon');
        // Survival slots start without an icon canvas — create one if missing
        // so the picked block actually shows up in the hotbar.
        if (!hotbarIcon) {
          hotbarIcon = document.createElement('canvas');
          hotbarIcon.className = 'icon';
          hotbarIcon.width = hotbarIcon.height = 64;
          activeSlotEl.insertBefore(hotbarIcon, activeSlotEl.firstChild);
        }
        drawBlockIcon(hotbarIcon.getContext('2d'), 64, type);
      }
      updateHeldItem();
      closeInv();
    };

    slot.addEventListener('click', pick);
    let slotTouchStartY = 0, slotTouchStartX = 0, slotTouchMoved = false;
    slot.addEventListener('touchstart', e => {
      const t = e.touches[0];
      slotTouchStartY = t.clientY; slotTouchStartX = t.clientX; slotTouchMoved = false;
    }, { passive:true });
    slot.addEventListener('touchmove', e => {
      const t = e.touches[0];
      if (Math.abs(t.clientY - slotTouchStartY) > 8 || Math.abs(t.clientX - slotTouchStartX) > 8) {
        slotTouchMoved = true;
      }
    }, { passive:true });
    slot.addEventListener('touchend', e => {
      if (!slotTouchMoved) { e.preventDefault(); pick(); }
    }, { passive:false });
    invGrid.appendChild(slot);
  });
}

// Procedural pixel-art armor icons (Craft3D original, iron-style) shown in the
// creative inventory's decorative armor slots. Same 16x16 grid + flat-shading
// approach as the rest of the game's item icons.
function drawArmorIcon(pctx, size, slot) {
  pctx.clearRect(0, 0, size, size);
  pctx.imageSmoothingEnabled = false;
  const s = size / 16;
  const BASE = '#d8d8d8', LIGHT = '#f0f0f0', DARK = '#8a8a8a', TRIM = '#b0b0b0';
  const px = (x, y, w, h, col) => { pctx.fillStyle = col; pctx.fillRect(x*s, y*s, w*s, h*s); };
  if (slot === 'helmet') {
    px(4,2,8,2,BASE); px(3,4,10,3,BASE);
    px(3,4,10,1,LIGHT);
    px(3,6,2,2,DARK); px(11,6,2,2,DARK);
    px(5,4,2,2,'#3a3a3a'); px(9,4,2,2,'#3a3a3a'); // eye slits
  } else if (slot === 'chestplate') {
    px(4,2,8,3,BASE); px(3,5,10,7,BASE);
    px(3,5,10,1,LIGHT);
    px(3,5,2,7,DARK); px(11,5,2,7,DARK);
    px(6,7,4,3,TRIM);
  } else if (slot === 'leggings') {
    px(4,2,8,4,BASE);
    px(4,6,3,8,BASE); px(9,6,3,8,BASE);
    px(4,2,8,1,LIGHT);
    px(4,6,3,1,DARK); px(9,6,3,1,DARK);
  } else if (slot === 'boots') {
    px(4,2,3,9,BASE); px(9,2,3,9,BASE);
    px(3,11,5,3,'#6a5230'); px(8,11,5,3,'#6a5230');
    px(4,2,3,1,LIGHT); px(9,2,3,1,LIGHT);
    px(3,11,5,1,'#8a6c3e'); px(8,11,5,1,'#8a6c3e');
  }
}
function buildArmorSlotIcons() {
  // Match the CSS media-query breakpoint (500px) so we pick the right slot
  // size even if the panel is still display:none (clientWidth would read 0).
  const slotPx = window.innerWidth <= 500 ? 20 : 26;
  const iconPx = Math.round(slotPx * 0.7); // leave a visible transparent margin around the icon
  const dpr = window.devicePixelRatio || 1;
  document.querySelectorAll('.armor-slot').forEach(slotEl => {
    slotEl.innerHTML = ''; // redraw fresh each time so equip state is reflected
    const cv = document.createElement('canvas');
    cv.width = Math.round(iconPx * dpr);
    cv.height = Math.round(iconPx * dpr);
    cv.style.width = iconPx + 'px';
    cv.style.height = iconPx + 'px';
    cv.style.imageRendering = 'pixelated';
    const ictx = cv.getContext('2d');
    ictx.scale(dpr, dpr);
    const equippedType = equippedArmor[slotEl.dataset.slot];
    if (equippedType) {
      drawBlockIcon(ictx, iconPx, equippedType);
      cv.style.opacity = '1';
    } else {
      drawArmorIcon(ictx, iconPx, slotEl.dataset.slot);
      cv.style.opacity = '0.5'; // dim placeholder silhouette when empty
    }
    slotEl.appendChild(cv);

    if (!slotEl.dataset.wired) {
      slotEl.dataset.wired = '1';
      const handleArmorSlotClick = e => {
        e.stopPropagation();
        const key = slotEl.dataset.slot;
        if (equippedArmor[key]) {
          // Unequip
          equippedArmor[key] = null;
        } else if (pendingArmorPick && ARMOUR_ITEM_SLOT[pendingArmorPick] === key) {
          equippedArmor[key] = pendingArmorPick;
          pendingArmorPick = null;
          document.querySelectorAll('.inv-slot.armor-pick-active').forEach(s => s.classList.remove('armor-pick-active'));
        }
        buildArmorSlotIcons();
        refreshPlayerPreviewModel();
      };
      slotEl.addEventListener('click', handleArmorSlotClick);
      slotEl.addEventListener('touchstart', e => { e.preventDefault(); handleArmorSlotClick(e); }, { passive:false });
    }
  });
}
// Rebuild the in-world third-person player model (reflecting current equippedArmor).
// Preserves current visibility/position/rotation since it's replaced in place.
function refreshLocalPlayerModel() {
  if (typeof localPlayerModel === 'undefined' || !localPlayerModel) return;
  const wasVisible = localPlayerModel.visible;
  const pos = localPlayerModel.position.clone();
  const rotY = localPlayerModel.rotation.y;
  scene.remove(localPlayerModel);
  localPlayerModel.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (Array.isArray(o.material)) o.material.forEach(m=>m.dispose&&m.dispose()); else o.material.dispose&&o.material.dispose(); }
  });
  localPlayerModel = buildPlayerModel();
  localPlayerModel.visible = wasVisible;
  localPlayerModel.position.copy(pos);
  localPlayerModel.rotation.y = rotY;
  localPlayerModel.frustumCulled = false;
  localPlayerModel.traverse(o => { o.frustumCulled = false; });
  scene.add(localPlayerModel);
}
// Swap in a freshly-built player model (reflecting current equippedArmor) into the live preview scene.
function refreshPlayerPreviewModel() {
  if (!ppScene || !ppModel) return;
  ppScene.remove(ppModel);
  ppModel.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (Array.isArray(o.material)) o.material.forEach(m=>m.dispose&&m.dispose()); else o.material.dispose&&o.material.dispose(); }
  });
  ppModel = buildPlayerModel();
  ppScene.add(ppModel);
  refreshLocalPlayerModel();
}

function openInv() {
  buildInvGrid();
  buildArmorSlotIcons();
  invPanel.classList.remove('hidden');
  document.getElementById('inv-backdrop').classList.add('vis');
  invOpen = true;
  startPlayerPreview('inv-player-canvas');
}
function closeInv() {
  invPanel.classList.add('hidden');
  document.getElementById('inv-backdrop').classList.remove('vis');
  invOpen = false;
  pendingArmorPick = null;
  stopPlayerPreview();
}

document.getElementById('inv-backdrop').addEventListener('click', () => {
  closeInv();
  if (typeof closeCraftTable === 'function') closeCraftTable();
  if (typeof closeChest === 'function') closeChest();
  if (typeof closeFurnace === 'function') closeFurnace();
});

invBtn.addEventListener('click', () => { if (invOpen) closeInv(); else openInv(); });
invBtn.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); if (invOpen) closeInv(); else openInv(); }, { passive:false });
invClose.addEventListener('click', closeInv);

/* ---------- 12d. Survival inventory, crafting, chests, recipe book ---------- */
// === Recipe system ===
const RECIPES = [
  { result: { type: 'craftingTable', count: 1 }, pattern: [['log','log'],['log','log']], needsTable: false },
  { result: { type: 'stick', count: 4 }, pattern: [['log'],['log']], needsTable: false },
  { result: { type: 'chest', count: 1 }, pattern: [['log','log','log'],['log',null,'log'],['log','log','log']], needsTable: true },
  { result: { type: 'pickaxe', count: 1 }, pattern: [['log','log','log'],['stick',null,'stick'],['stick',null,'stick']], needsTable: true },
  { result: { type: 'iron_pickaxe', count: 1 }, pattern: [['ironBlock','ironBlock','ironBlock'],['stick',null,'stick'],['stick',null,'stick']], needsTable: true },
  { result: { type: 'diamond_pickaxe', count: 1 }, pattern: [['diamondBlock','diamondBlock','diamondBlock'],['stick',null,'stick'],['stick',null,'stick']], needsTable: true },
  { result: { type: 'axe', count: 1 }, pattern: [['log','log',null],['log','stick',null],[null,'stick',null]], needsTable: true },
  { result: { type: 'tnt', count: 1 }, pattern: [['cobble','cobble','cobble'],['cobble','sand','cobble'],['cobble','cobble','cobble']], needsTable: true },
  { result: { type: 'torch', count: 4 }, pattern: [['coalOre'],['stick']], needsTable: true },
  { result: { type: 'ladder', count: 3 }, pattern: [['stick',null,'stick'],['stick','stick','stick'],['stick',null,'stick']], needsTable: true },
  { result: { type: 'sign', count: 3 }, pattern: [['log','log','log'],['log','log','log'],[null,'stick',null]], needsTable: true },
  { result: { type: 'sword', count: 1 }, pattern: [[null,'log',null],[null,'log',null],[null,'stick',null]], needsTable: true },
  { result: { type: 'furnace', count: 1 }, pattern: [['cobble','cobble','cobble'],['cobble',null,'cobble'],['cobble','cobble','cobble']], needsTable: true },
  { result: { type: 'bed',     count: 1 }, pattern: [['wool','wool','wool'],['oak','oak','oak']], needsTable: true },
  { result: { type: 'door',    count: 1 }, pattern: [['log','log',null],['log','log',null],['log','log',null]], needsTable: true },
  { result: { type: 'slab',    count: 6 }, pattern: [['log','log','log']], needsTable: true },
  { result: { type: 'fence',   count: 3 }, pattern: [['log','stick','log'],['log','stick','log']], needsTable: true },
  // --- Armour recipes: real Minecraft patterns, ×3 materials ---
  // Helmet HP: leather+1 iron+2 diamond+3 | Chest: +2/+4/+6 | Legs: +2/+3/+5 | Boots: +1/+2/+3
  { result: { type: 'leather_helmet',     count: 1 }, pattern: [['leather','leather','leather'],['leather',null,'leather']], needsTable: true },
  { result: { type: 'leather_chestplate', count: 1 }, pattern: [['leather',null,'leather'],['leather','leather','leather'],['leather','leather','leather']], needsTable: true },
  { result: { type: 'leather_leggings',   count: 1 }, pattern: [['leather','leather','leather'],['leather',null,'leather'],['leather',null,'leather']], needsTable: true },
  { result: { type: 'leather_boots',      count: 1 }, pattern: [['leather',null,'leather'],['leather',null,'leather']], needsTable: true },
  { result: { type: 'iron_helmet',        count: 1 }, pattern: [['ironBlock','ironBlock','ironBlock'],['ironBlock',null,'ironBlock']], needsTable: true },
  { result: { type: 'iron_chestplate',    count: 1 }, pattern: [['ironBlock',null,'ironBlock'],['ironBlock','ironBlock','ironBlock'],['ironBlock','ironBlock','ironBlock']], needsTable: true },
  { result: { type: 'iron_leggings',      count: 1 }, pattern: [['ironBlock','ironBlock','ironBlock'],['ironBlock',null,'ironBlock'],['ironBlock',null,'ironBlock']], needsTable: true },
  { result: { type: 'iron_boots',         count: 1 }, pattern: [['ironBlock',null,'ironBlock'],['ironBlock',null,'ironBlock']], needsTable: true },
  { result: { type: 'diamond_helmet',     count: 1 }, pattern: [['diamondBlock','diamondBlock','diamondBlock'],['diamondBlock',null,'diamondBlock']], needsTable: true },
  { result: { type: 'diamond_chestplate', count: 1 }, pattern: [['diamondBlock',null,'diamondBlock'],['diamondBlock','diamondBlock','diamondBlock'],['diamondBlock','diamondBlock','diamondBlock']], needsTable: true },
  { result: { type: 'diamond_leggings',   count: 1 }, pattern: [['diamondBlock','diamondBlock','diamondBlock'],['diamondBlock',null,'diamondBlock'],['diamondBlock',null,'diamondBlock']], needsTable: true },
  { result: { type: 'diamond_boots',      count: 1 }, pattern: [['diamondBlock',null,'diamondBlock'],['diamondBlock',null,'diamondBlock']], needsTable: true },
];
function resolveIngredient(n) { return (n === 'plank' || n === 'oak') ? 'log' : n; }
function normalizeGrid(flat, w, h) {
  const grid = [];
  for (let y = 0; y < h; y++) { grid.push([]); for (let x = 0; x < w; x++) grid[y].push(flat[y*w+x] || null); }
  let minX=w, minY=h, maxX=-1, maxY=-1;
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) if (grid[y][x]) { if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y; }
  if (maxX<0) return [];
  const res=[]; for(let y=minY;y<=maxY;y++) res.push(grid[y].slice(minX,maxX+1)); return res;
}
function patternsMatch(a,b) {
  if (a.length!==b.length) return false;
  for (let y=0;y<a.length;y++) {
    if (a[y].length!==b[y].length) return false;
    for (let x=0;x<a[y].length;x++) { const av=a[y][x]?resolveIngredient(a[y][x]):null, bv=b[y][x]?resolveIngredient(b[y][x]):null; if(av!==bv) return false; }
  } return true;
}
function findRecipe(flat,w,h,table) {
  const norm=normalizeGrid(flat,w,h); if(!norm.length) return null;
  for (const r of RECIPES) { if (table?!r.needsTable:r.needsTable) continue; if (patternsMatch(norm,r.pattern)) return r; }
  return null;
}
function recipeIngredients(r) {
  const c={}; for(const row of r.pattern) for(const cell of row) if(cell){const t=resolveIngredient(cell); c[t]=(c[t]||0)+1;} return c;
}
function hasIngredients(r) { const n=recipeIngredients(r); for(const[t,c]of Object.entries(n)) if((survivalCounts[t]||0)<c) return false; return true; }
function consumeIngredients(r) { const n=recipeIngredients(r); for(const[t,c]of Object.entries(n)){survivalCounts[t]=Math.max(0,(survivalCounts[t]||0)-c); if(survivalCounts[t]<=0) delete survivalCounts[t];} recomputeArmourBonus(); }
function givePlayerItem(type, count) {
  for (let i = 0; i < count; i++) {
    collectBlock(type);
  }
  currentHeld = null; // force hand to re-render with new item
  updateHeldItem();
}
function refreshSurvivalHotbarBadges() {
  for (let i=0;i<HOTBAR.length;i++) {
    const el=hotbarEl.children[i]; if(!el) continue;
    const type=HOTBAR[i]; let badge=el.querySelector('.count-badge');
    if (type && survivalCounts[type] && survivalCounts[type]>1) {
      if(!badge){badge=document.createElement('div');badge.className='count-badge';el.appendChild(badge);}
      badge.textContent=survivalCounts[type];
    } else if (badge) badge.remove();
  }
}

// === Survival inv panel ===
const survInvPanel=document.getElementById('surv-inv-panel');
const survInvClose=document.getElementById('surv-inv-close');
const survInvGrid=document.getElementById('surv-inv-grid');
const survCraftGrid=document.getElementById('surv-craft-grid');
const survCraftOutput=document.getElementById('surv-craft-output');
const survRecipeBook=document.getElementById('surv-recipe-book');
const survRecipeList=document.getElementById('surv-recipe-list');
let survCraftSlots=[null,null,null,null];

function openSurvInv() {
  if (invOpen) closeInv();
  buildSurvInvGrid();
  renderCraftGrid(survCraftGrid, survCraftSlots, 2, 2, false);
  buildArmorSlotIcons();
  survInvPanel.classList.remove('hidden');
  document.getElementById('inv-backdrop').classList.add('vis');
  invOpen = true;
  startPlayerPreview();
}
function closeSurvInv() {
  survInvPanel.classList.add('hidden');
  for (let i=0;i<survCraftSlots.length;i++) if (survCraftSlots[i]) { givePlayerItem(survCraftSlots[i],1); survCraftSlots[i]=null; }
  survRecipeList.classList.add('hidden');
  document.getElementById('inv-backdrop').classList.remove('vis');
  invOpen = false;
  stopPlayerPreview();
}
survInvClose.addEventListener('click', closeSurvInv);

function buildSurvInvGrid() {
  survInvGrid.innerHTML='';
  const owned=Object.keys(survivalCounts).filter(t=>survivalCounts[t]>0);
  for (let i=0;i<27;i++) {
    const slot=document.createElement('div'); slot.className='inv-slot';
    const type=owned[i];
    if (type) {
      const icon=document.createElement('canvas'); icon.width=icon.height=64;
      drawBlockIcon(icon.getContext('2d'),64,type); slot.appendChild(icon);
      const cnt=survivalCounts[type];
      if (cnt>1) { const b=document.createElement('div'); b.className='count-badge'; b.textContent=cnt; slot.appendChild(b); }
      const tip=document.createElement('div'); tip.className='inv-tooltip';
      tip.textContent=BLOCKS[type]?BLOCKS[type].name:type; slot.appendChild(tip);
      slot.addEventListener('pointerdown', (e)=>startInvDrag(e,type,false));
    }
    survInvGrid.appendChild(slot);
  }
}
function buildCtInvGrid() {
  ctInvGrid.innerHTML='';
  const owned=Object.keys(survivalCounts).filter(t=>survivalCounts[t]>0);
  for (let i=0;i<27;i++) {
    const slot=document.createElement('div'); slot.className='inv-slot';
    const type=owned[i];
    if (type) {
      const icon=document.createElement('canvas'); icon.width=icon.height=64;
      drawBlockIcon(icon.getContext('2d'),64,type); slot.appendChild(icon);
      const cnt=survivalCounts[type];
      if (cnt>1) { const b=document.createElement('div'); b.className='count-badge'; b.textContent=cnt; slot.appendChild(b); }
      const tip=document.createElement('div'); tip.className='inv-tooltip';
      tip.textContent=BLOCKS[type]?BLOCKS[type].name:type; slot.appendChild(tip);
      slot.addEventListener('pointerdown', (e)=>startInvDrag(e,type,true));
    }
    ctInvGrid.appendChild(slot);
  }
}
// === Drag-to-hotbar / drag-to-craft system ===
let invDragEl=null, invDragType=null, invDragTable=null, invDragPointerId=null, invDragSourceEl=null;
function startInvDrag(e, type, table) {
  e.preventDefault();
  if (!survivalCounts[type] || survivalCounts[type]<=0) return;
  invDragType = type; invDragTable = table;
  invDragEl = document.createElement('canvas');
  invDragEl.width = invDragEl.height = 48;
  drawBlockIcon(invDragEl.getContext('2d'), 48, type);
  invDragEl.style.cssText = 'position:fixed;width:40px;height:40px;pointer-events:none;z-index:99999;opacity:0.85;image-rendering:pixelated;';
  document.body.appendChild(invDragEl);
  positionInvDrag(e.clientX, e.clientY);
  // Capture the pointer on the source slot so all subsequent move/up events
  // keep firing on it even if the finger drifts off the element — without
  // this, mobile browsers can hand the gesture to native scroll/pan instead.
  if (e.target && e.target.setPointerCapture) {
    try { e.target.setPointerCapture(e.pointerId); } catch(_) {}
  }
  invDragPointerId = e.pointerId;
  invDragSourceEl = e.target;
  window.addEventListener('pointermove', moveInvDrag);
  window.addEventListener('pointerup', endInvDrag);
}
function positionInvDrag(x, y) {
  if (!invDragEl) return;
  invDragEl.style.left = (x-20)+'px';
  invDragEl.style.top = (y-20)+'px';
}
function moveInvDrag(e) { positionInvDrag(e.clientX, e.clientY); }
function endInvDrag(e) {
  window.removeEventListener('pointermove', moveInvDrag);
  window.removeEventListener('pointerup', endInvDrag);
  if (invDragSourceEl && invDragPointerId!=null && invDragSourceEl.releasePointerCapture) {
    try { invDragSourceEl.releasePointerCapture(invDragPointerId); } catch(_) {}
  }
  invDragPointerId = null; invDragSourceEl = null;
  if (invDragEl) { invDragEl.remove(); invDragEl=null; }
  if (!invDragType) return;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const type = invDragType, table = invDragTable;
  invDragType = null; invDragTable = null;
  if (!target) return;
  // Dropped on a hotbar slot → assign this item type to that hotbar slot
  const hotSlot = target.closest('#hotbar .slot');
  if (hotSlot) {
    const idx = parseInt(hotSlot.dataset.i, 10);
    HOTBAR[idx] = type;
    const icon = hotSlot.querySelector('canvas.icon');
    if (icon) drawBlockIcon(icon.getContext('2d'), 64, type);
    refreshSurvivalHotbarBadges();
    return;
  }
  // Dropped on a craft slot → move into the crafting grid (consumes one)
  const craftSlot = table ? target.closest('#ct-craft-grid .craft-slot') : target.closest('#surv-craft-grid .craft-slot');
  if (craftSlot) {
    moveToCraft(type, table);
  }
}
function moveToCraft(type, table) {
  const slots = table?ctCraftSlots:survCraftSlots;
  const gridEl = table?ctCraftGrid:survCraftGrid;
  const w = table?3:2, h = table?3:2;
  let idx=-1; for(let i=0;i<slots.length;i++) if(!slots[i]){idx=i;break;}
  if(idx<0) return;
  if(!survivalCounts[type]||survivalCounts[type]<=0) return;
  survivalCounts[type]--; if(survivalCounts[type]<=0) delete survivalCounts[type];
  recomputeArmourBonus();
  slots[idx]=type;
  renderCraftGrid(gridEl,slots,w,h,table);
  buildSurvInvGrid(); if(table) buildCtInvGrid();
  updateCraftOutput(table);
}
function renderCraftGrid(gridEl, slots, w, h, table) {
  const cells=gridEl.querySelectorAll('.craft-slot');
  cells.forEach((cell,i)=>{
    cell.innerHTML='';
    const type=slots[i];
    if (type) {
      const icon=document.createElement('canvas'); icon.width=icon.height=64;
      drawBlockIcon(icon.getContext('2d'),64,type); cell.appendChild(icon);
      cell.onclick = ()=>{
        givePlayerItem(slots[i],1); slots[i]=null;
        renderCraftGrid(gridEl,slots,w,h,table);
        buildSurvInvGrid(); if(table) buildCtInvGrid();
        updateCraftOutput(table);
      };
    } else {
      cell.onclick = null;
    }
  });
}
function updateCraftOutput(table) {
  const slots = table?ctCraftSlots:survCraftSlots;
  const w = table?3:2, h = table?3:2;
  const out = table?ctCraftOutput:survCraftOutput;
  out.innerHTML=''; out.classList.remove('has-item');
  const r = findRecipe(slots,w,h,table);
  if (r) {
    const icon=document.createElement('canvas'); icon.width=icon.height=64;
    drawBlockIcon(icon.getContext('2d'),64,r.result.type); out.appendChild(icon);
    out.classList.add('has-item');
    if (r.result.count>1) { const b=document.createElement('div'); b.className='count-badge'; b.textContent=r.result.count; out.appendChild(b); }
    out.onclick = ()=>{
      for(let i=0;i<slots.length;i++) slots[i]=null;
      givePlayerItem(r.result.type,r.result.count);
      renderCraftGrid(table?ctCraftGrid:survCraftGrid,slots,w,h,table);
      buildSurvInvGrid(); if(table) buildCtInvGrid();
      updateCraftOutput(table);
    };
  }
}
survRecipeBook.addEventListener('click', ()=>{
  survRecipeList.classList.toggle('hidden');
  if (!survRecipeList.classList.contains('hidden')) buildRecipeList(survRecipeList,false);
});
// book icon now uses embedded img

// Pixel art right-pointing crafting arrow
function drawCraftArrow(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // 13×9 pixel art arrow, each pixel = 2px
  // Row pattern (13 cols):
  const rows = [
    '......X......',
    '.......X.....',
    'XXXXXXXXX....',
    'XXXXXXXXXX...',
    'XXXXXXXXXXX..',
    'XXXXXXXXXX...',
    'XXXXXXXXX....',
    '.......X.....',
    '......X......',
  ];
  const p = 2, ox = 0, oy = 0;
  ctx.fillStyle = '#222222';
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] === 'X') ctx.fillRect(ox + c * p, oy + r * p, p, p);
    }
  }
  // Shadow: shift +1,+1 and draw dark colour first (re-draw order: shadow then fill)
  ctx.fillStyle = '#000000';
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] === 'X') {
        const right = rows[r][c + 1] !== 'X';
        const below = r + 1 < rows.length && rows[r + 1][c] !== 'X';
        if (right || below) {
          ctx.fillRect(ox + c * p + 1, oy + r * p + 1, p, p);
        }
      }
    }
  }
  // Re-draw main colour on top of shadow for correct layering
  ctx.fillStyle = '#222222';
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] === 'X') ctx.fillRect(ox + c * p, oy + r * p, p, p);
    }
  }
}
drawCraftArrow(document.getElementById('surv-arrow-canvas'));
drawCraftArrow(document.getElementById('ct-arrow-canvas'));
function buildRecipeList(listEl, table, searchTerm) {
  // Preserve current search text (or use what's typed) across rebuilds
  const existingInput = listEl.querySelector('.recipe-search-input');
  const term = (searchTerm != null ? searchTerm : (existingInput ? existingInput.value : '')).toLowerCase();

  listEl.innerHTML='';

  // --- Search bar (pixel-art magnifying glass SVG icon) ---
  const searchWrap=document.createElement('div'); searchWrap.className='recipe-search-wrap';
  searchWrap.innerHTML = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="6" y="2" width="1" height="1" fill="#8b8b8b"/>' +
    '<rect x="7" y="2" width="2" height="1" fill="#8b8b8b"/>' +
    '<rect x="5" y="3" width="1" height="1" fill="#8b8b8b"/>' +
    '<rect x="9" y="3" width="1" height="1" fill="#8b8b8b"/>' +
    '<rect x="4" y="4" width="1" height="4" fill="#8b8b8b"/>' +
    '<rect x="10" y="4" width="1" height="4" fill="#8b8b8b"/>' +
    '<rect x="5" y="8" width="1" height="1" fill="#8b8b8b"/>' +
    '<rect x="9" y="8" width="1" height="1" fill="#8b8b8b"/>' +
    '<rect x="6" y="9" width="2" height="1" fill="#8b8b8b"/>' +
    '<rect x="8" y="9" width="1" height="1" fill="#8b8b8b"/>' +
    '<rect x="9" y="10" width="2" height="2" fill="#8b8b8b"/>' +
    '<rect x="11" y="12" width="2" height="2" fill="#8b8b8b"/>' +
    '</svg>';
  const searchInput=document.createElement('input');
  searchInput.type='text'; searchInput.className='recipe-search-input';
  searchInput.placeholder='Search something';
  searchInput.value = searchTerm != null ? searchTerm : (existingInput ? existingInput.value : '');
  searchInput.addEventListener('click', e => e.stopPropagation());
  searchInput.addEventListener('input', () => buildRecipeList(listEl, table, searchInput.value));
  searchWrap.appendChild(searchInput);
  listEl.appendChild(searchWrap);
  // Restore focus/cursor if the search box triggered this rebuild
  if (searchTerm != null) {
    searchInput.focus();
    const pos = searchInput.value.length;
    searchInput.setSelectionRange(pos, pos);
  }

  const avail = RECIPES.filter(r => table?r.needsTable:!r.needsTable)
    .filter(r => {
      if (!term) return true;
      const nm = (BLOCKS[r.result.type]?BLOCKS[r.result.type].name:r.result.type).toLowerCase();
      return nm.includes(term);
    });
  avail.forEach(r => {
    const entry=document.createElement('div'); entry.className='recipe-entry';
    const icon=document.createElement('canvas'); icon.width=icon.height=64;
    drawBlockIcon(icon.getContext('2d'),64,r.result.type); entry.appendChild(icon);
    const info=document.createElement('div'); info.style.flex='1';
    const nm=document.createElement('div'); nm.className='recipe-name';
    nm.textContent=BLOCKS[r.result.type]?BLOCKS[r.result.type].name:r.result.type; info.appendChild(nm);
    const needed=recipeIngredients(r);
    const ingText=Object.entries(needed).map(([t,c])=>{const n=BLOCKS[t]?BLOCKS[t].name:t; const have=survivalCounts[t]||0; return n+' ('+have+'/'+c+')';}).join(', ');
    const ing=document.createElement('div'); ing.className='recipe-ingredients'; ing.textContent=ingText; info.appendChild(ing);
    const can=hasIngredients(r);
    const st=document.createElement('div'); st.className=can?'recipe-can-craft':'recipe-cant-craft';
    st.style.fontSize='9px'; st.style.textShadow='1px 1px 0 #3f3f3f';
    st.style.display='flex'; st.style.alignItems='center'; st.style.gap='3px';
    if (can) {
      st.textContent='\u2713 Craft';
    } else {
      // Pixel-art X icon (8x8)
      const xc=document.createElement('canvas'); xc.width=xc.height=8;
      xc.style.width='8px'; xc.style.height='8px'; xc.style.imageRendering='pixelated'; xc.style.flexShrink='0';
      const xctx=xc.getContext('2d'); xctx.clearRect(0,0,8,8);
      xctx.fillStyle='#ff6060';
      [[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],
       [7,0],[6,1],[5,2],[4,3],[3,4],[2,5],[1,6],[0,7]].forEach(([x,y])=>xctx.fillRect(x,y,1,1));
      // dark shadow offset
      xctx.fillStyle='rgba(0,0,0,0.5)';
      [[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],
       [7,1],[6,2],[5,3],[4,4],[3,5],[2,6],[1,7]].forEach(([x,y])=>xctx.fillRect(x,y,1,1));
      // re-draw X on top of shadow
      xctx.fillStyle='#ff6060';
      [[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],
       [7,0],[6,1],[5,2],[4,3],[3,4],[2,5],[1,6],[0,7]].forEach(([x,y])=>xctx.fillRect(x,y,1,1));
      st.appendChild(xc);
      const missTxt=document.createElement('span'); missTxt.textContent='Missing'; st.appendChild(missTxt);
    }
    info.appendChild(st); entry.appendChild(info);
    if (can) {
      entry.addEventListener('click', ()=>{
        consumeIngredients(r); givePlayerItem(r.result.type,r.result.count);
        buildSurvInvGrid(); if(table) buildCtInvGrid(); buildRecipeList(listEl,table);
      });
    } else entry.style.opacity='0.5';
    listEl.appendChild(entry);
  });
}

// === 3D Player Model Preview ===
let ppScene=null, ppRenderer=null, ppCamera=null, ppModel=null, ppRAF=null;
function buildPlayerModel() {
  const g=new THREE.Group(); const S=0.0625;
  const mk=(w,h,d,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,d*S),new THREE.MeshLambertMaterial({color:c}));return m;};
  const SKIN='#e8b890', SHIRT='#3aaaff', PANTS='#3a3a8a', HAIR='#4a3520', WHITE='#ffffff';
  const head=mk(8,8,8,SKIN); head.position.set(0,28*S,0); g.add(head);
  const hairTop=mk(8.5,1,8.5,HAIR); hairTop.position.set(0,31.5*S,0); g.add(hairTop);
  const hairBack=mk(8.5,3,1,HAIR); hairBack.position.set(0,29*S,-3.8*S); g.add(hairBack);
  const eW=new THREE.MeshLambertMaterial({color:WHITE});
  const eB=new THREE.MeshLambertMaterial({color:SHIRT});
  const eGW=new THREE.BoxGeometry(2*S,2*S,0.5*S);
  const eLW=new THREE.Mesh(eGW,eW); eLW.position.set(-2*S,28*S,4*S); g.add(eLW);
  const eRW=new THREE.Mesh(eGW,eW); eRW.position.set(2*S,28*S,4*S); g.add(eRW);
  const eGI=new THREE.BoxGeometry(1*S,1*S,0.5*S);
  const eLI=new THREE.Mesh(eGI,eB); eLI.position.set(-2*S,28*S,4.2*S); g.add(eLI);
  const eRI=new THREE.Mesh(eGI,eB); eRI.position.set(2*S,28*S,4.2*S); g.add(eRI);
  const body=mk(8,12,4,SHIRT); body.position.set(0,18*S,0); g.add(body);
  const armL=mk(4,12,4,SHIRT); armL.position.set(-6*S,18*S,0); g.add(armL);
  const armR=mk(4,12,4,SHIRT); armR.position.set(6*S,18*S,0); g.add(armR);
  const legL=mk(4,12,4,PANTS); legL.position.set(-2*S,6*S,0); g.add(legL);
  const legR=mk(4,12,4,PANTS); legR.position.set(2*S,6*S,0); g.add(legR);
  g.position.y=-1.0; return g;
}
function startPlayerPreview(canvasId) {
  canvasId = canvasId || 'surv-player-canvas';
  const cv=document.getElementById(canvasId); if(!cv||ppRenderer) return;
  ppScene=new THREE.Scene();
  ppCamera=new THREE.PerspectiveCamera(50,cv.width/cv.height,0.1,50);
  ppRenderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
  ppRenderer.setSize(cv.width,cv.height,false);
  ppScene.add(new THREE.AmbientLight(0xffffff,0.7));
  const dir=new THREE.DirectionalLight(0xffffff,0.6); dir.position.set(2,3,4); ppScene.add(dir);
  ppModel=buildPlayerModel(); ppScene.add(ppModel);
  // Frame camera using the model's actual bounding box so it's centered regardless of geometry changes
  const box=new THREE.Box3().setFromObject(ppModel);
  const center=box.getCenter(new THREE.Vector3());
  const modelHeight=box.max.y-box.min.y;
  const fovRad=ppCamera.fov*Math.PI/180;
  const dist=(modelHeight/2)/Math.tan(fovRad/2)*1.4; // 1.4 = padding margin
  ppCamera.position.set(center.x,center.y,dist);
  ppCamera.lookAt(center.x,center.y,center.z);
  (function animate(){ ppRAF=requestAnimationFrame(animate); if(ppModel) ppModel.rotation.y+=0.015; ppRenderer.render(ppScene,ppCamera); })();
}
function stopPlayerPreview() {
  if(ppRAF){cancelAnimationFrame(ppRAF);ppRAF=null;}
  if(ppRenderer){ppRenderer.dispose();ppRenderer=null;}
  if(ppScene){
    ppScene.traverse(o=>{
      if(o.geometry) o.geometry.dispose();
      if(o.material) {
        if (Array.isArray(o.material)) o.material.forEach(m=>m.dispose && m.dispose());
        else o.material.dispose && o.material.dispose();
      }
    });
    ppScene=null;
  }
  ppModel=null;
}

// === Crafting Table UI ===
const ctPanel=document.getElementById('craft-table-panel');
const ctClose=document.getElementById('ct-close');
const ctGrid=document.getElementById('ct-craft-grid');
const ctOutput=document.getElementById('ct-craft-output');
const ctCraftGrid=ctGrid;
const ctCraftOutput=ctOutput;
const ctInvGrid=document.getElementById('ct-inv-grid');
const ctRecipeBook=document.getElementById('ct-recipe-book');
const ctRecipeList=document.getElementById('ct-recipe-list');
let ctCraftSlots=new Array(9).fill(null);
let ctOpen=false;
function openCraftTable() {
  if (ctOpen) return;
  ctCraftSlots=new Array(9).fill(null);
  renderCraftGrid(ctGrid,ctCraftSlots,3,3,true);
  buildCtInvGrid();
  ctPanel.classList.remove('hidden');
  document.getElementById('inv-backdrop').classList.add('vis');
  ctOpen=true;
  if (document.exitPointerLock) document.exitPointerLock();
}
function closeCraftTable() {
  for(let i=0;i<ctCraftSlots.length;i++) if(ctCraftSlots[i]){givePlayerItem(ctCraftSlots[i],1);ctCraftSlots[i]=null;}
  ctPanel.classList.add('hidden');
  ctRecipeList.classList.add('hidden');
  document.getElementById('inv-backdrop').classList.remove('vis');
  ctOpen=false;
}
ctClose.addEventListener('click', closeCraftTable);
ctRecipeBook.addEventListener('click', ()=>{
  ctRecipeList.classList.toggle('hidden');
  if (!ctRecipeList.classList.contains('hidden')) buildRecipeList(ctRecipeList,true);
});

// === Chest UI ===
const chestPanel=document.getElementById('chest-panel');
const chestClose=document.getElementById('chest-close');
const chestGridEl=document.getElementById('chest-grid');
const chestInvGridEl=document.getElementById('chest-inv-grid');
let chestOpen=false;
let currentChestKey=null;
const chestInventories={};
function openChest(x,y,z) {
  if (chestOpen) return;
  currentChestKey=key(x,y,z);
  if (!chestInventories[currentChestKey]) chestInventories[currentChestKey]=new Array(27).fill(null);
  buildChestGrid(); buildChestInvGrid();
  chestPanel.classList.remove('hidden');
  document.getElementById('inv-backdrop').classList.add('vis');
  chestOpen=true;
  if (document.exitPointerLock) document.exitPointerLock();
}
function closeChest() {
  chestPanel.classList.add('hidden');
  document.getElementById('inv-backdrop').classList.remove('vis');
  chestOpen=false; currentChestKey=null;
}
chestClose.addEventListener('click', closeChest);
function buildChestGrid() {
  chestGridEl.innerHTML='';
  const inv=chestInventories[currentChestKey]||[];
  for (let i=0;i<27;i++) {
    const slot=document.createElement('div'); slot.className='inv-slot';
    const type=inv[i];
    if (type) {
      const icon=document.createElement('canvas'); icon.width=icon.height=64;
      drawBlockIcon(icon.getContext('2d'),64,type); slot.appendChild(icon);
      const tip=document.createElement('div'); tip.className='inv-tooltip';
      tip.textContent=BLOCKS[type]?BLOCKS[type].name:type; slot.appendChild(tip);
      slot.addEventListener('click', ()=>{ givePlayerItem(inv[i],1); inv[i]=null; buildChestGrid(); buildChestInvGrid(); });
    }
    chestGridEl.appendChild(slot);
  }
}
function buildChestInvGrid() {
  chestInvGridEl.innerHTML='';
  const owned=Object.keys(survivalCounts).filter(t=>survivalCounts[t]>0);
  const inv=chestInventories[currentChestKey]||[];
  for (let i=0;i<27;i++) {
    const slot=document.createElement('div'); slot.className='inv-slot';
    const type=owned[i];
    if (type) {
      const icon=document.createElement('canvas'); icon.width=icon.height=64;
      drawBlockIcon(icon.getContext('2d'),64,type); slot.appendChild(icon);
      const cnt=survivalCounts[type];
      if (cnt>1) { const b=document.createElement('div'); b.className='count-badge'; b.textContent=cnt; slot.appendChild(b); }
      const tip=document.createElement('div'); tip.className='inv-tooltip';
      tip.textContent=BLOCKS[type]?BLOCKS[type].name:type; slot.appendChild(tip);
      slot.addEventListener('click', ()=>{
        let idx=inv.indexOf(null); if(idx<0) return;
        survivalCounts[type]--; if(survivalCounts[type]<=0) delete survivalCounts[type];
        inv[idx]=type; buildChestGrid(); buildChestInvGrid();
        recomputeArmourBonus();
      });
    }
    chestInvGridEl.appendChild(slot);
  }
}

// === Furnace UI + smelting logic ===
// Furnace state lives in `furnaceStates` keyed by "x,y,z". Each state holds:
//   input?: item type to smelt (top slot)
//   fuel?:  item type being burned as fuel (bottom-left slot)
//   output?: smelted result (right slot)
//   burnTime: seconds of burning remaining in the current fuel item
//   cookTime: seconds of progress on the current input item (0..COOK_TIME)
// Multiple furnaces tick independently; only the open one re-renders each tick.
const FURNACE_COOK_TIME = 10; // seconds to smelt one item (≈ Minecraft 10s)
// Smelting recipes: input item → { result, cookTime? }
const SMELTING_RECIPES = {
  raw_meat: { result: 'meat' },        // raw beef → cooked beef
  ironOre:  { result: 'ironBlock' },   // iron ore → iron ingot (we use ironBlock)
  diamondOre: { result: 'diamondBlock' }, // diamond ore → diamond (we use diamondBlock)
  sand:     { result: 'glass' },       // sand → glass
  cobble:   { result: 'stone' },       // cobblestone → stone
  log:      { result: 'coalOre' },     // log → charcoal (we use coalOre)
};
// Fuel values: item type → seconds of burn time
const FUEL_VALUES = {
  log:      15,
  oak:      15,
  birchLog: 15,
  stick:     5,
  coalOre:80,
  ladder:  3,
  chest:   15,
  craftingTable: 15,
  sign:    15,
  tnt:     30,
  bookshelf: 15,
};
function fuelValue(type) {
  if (!type) return 0;
  return FUEL_VALUES[type] || 0;
}
function smeltResult(type) {
  if (!type) return null;
  const r = SMELTING_RECIPES[type];
  return r ? r.result : null;
}

const furnaceStates = new Map(); // key(x,y,z) → state
function getFurnaceState(x, y, z) {
  const k = key(x, y, z);
  let s = furnaceStates.get(k);
  if (!s) {
    s = { input: null, fuel: null, output: null, burnTime: 0, cookTime: 0 };
    furnaceStates.set(k, s);
  }
  return s;
}
function saveFurnaceData() {
  if (!currentSingleplayerWorldId) return;
  // Serialize as array of [key, state] tuples.
  const arr = [];
  for (const [k, s] of furnaceStates) {
    arr.push([k, { input: s.input, fuel: s.fuel, output: s.output, burnTime: s.burnTime, cookTime: s.cookTime }]);
  }
  localStorage.setItem('craft3d_furnaces_' + currentSingleplayerWorldId, JSON.stringify(arr));
}

const furnacePanel = document.getElementById('furnace-panel');
const furnaceCloseBtn = document.getElementById('furnace-close');
const furnaceInputSlotEl = document.getElementById('furnace-input-slot');
const furnaceFuelSlotEl  = document.getElementById('furnace-fuel-slot');
const furnaceOutputSlotEl = document.getElementById('furnace-output-slot');
const furnaceInvGridEl = document.getElementById('furnace-inv-grid');
const furnaceCookProgressCanvas = document.getElementById('furnace-cook-progress');
const furnaceFireProgressCanvas = document.getElementById('furnace-fire-progress');
let furnaceOpen = false;
let currentFurnaceKey = null;
let currentFurnacePos = null;

function openFurnace(x, y, z) {
  if (furnaceOpen) return;
  currentFurnacePos = { x, y, z };
  currentFurnaceKey = key(x, y, z);
  getFurnaceState(x, y, z); // ensure state exists
  buildFurnaceSlots();
  buildFurnaceInvGrid();
  furnacePanel.classList.remove('hidden');
  document.getElementById('inv-backdrop').classList.add('vis');
  furnaceOpen = true;
  if (document.exitPointerLock) document.exitPointerLock();
}
function closeFurnace() {
  furnacePanel.classList.add('hidden');
  document.getElementById('inv-backdrop').classList.remove('vis');
  furnaceOpen = false;
  currentFurnaceKey = null;
  currentFurnacePos = null;
  saveFurnaceData();
}
furnaceCloseBtn.addEventListener('click', closeFurnace);

// Draw a small icon for an item type into a slot element.
function setSlotItem(slotEl, type) {
  slotEl.innerHTML = '';
  if (!type) return;
  const icon = document.createElement('canvas');
  icon.className = 'item-icon';
  icon.width = icon.height = 64;
  drawBlockIcon(icon.getContext('2d'), 64, type);
  slotEl.appendChild(icon);
}

function buildFurnaceSlots() {
  if (!currentFurnaceKey) return;
  const s = furnaceStates.get(currentFurnaceKey);
  if (!s) return;

  // Input slot — click to take item out; if empty, take from held hotbar item.
  setSlotItem(furnaceInputSlotEl, s.input);
  furnaceInputSlotEl.onclick = () => {
    if (s.input) { givePlayerItem(s.input, 1); s.input = null; s.cookTime = 0; }
    else {
      const held = HOTBAR[selectedSlot];
      if (held && smeltResult(held)) {
        // Take one from hotbar
        s.input = held;
        consumeOneHeldItem();
      }
    }
    buildFurnaceSlots(); buildFurnaceInvGrid();
    saveFurnaceData();
  };

  // Fuel slot — click to take out; if empty, take a fuel item from hotbar.
  setSlotItem(furnaceFuelSlotEl, s.fuel);
  furnaceFuelSlotEl.onclick = () => {
    if (s.fuel) { givePlayerItem(s.fuel, 1); s.fuel = null; }
    else {
      const held = HOTBAR[selectedSlot];
      if (held && fuelValue(held) > 0) {
        s.fuel = held;
        consumeOneHeldItem();
      }
    }
    buildFurnaceSlots(); buildFurnaceInvGrid();
    saveFurnaceData();
  };

  // Output slot — click to take smelted result.
  setSlotItem(furnaceOutputSlotEl, s.output);
  furnaceOutputSlotEl.onclick = () => {
    if (s.output) { givePlayerItem(s.output, 1); s.output = null; }
    buildFurnaceSlots(); buildFurnaceInvGrid();
    saveFurnaceData();
  };

  // Redraw progress indicators.
  drawFurnaceProgress(s);
}

// Consume one of the currently-held hotbar item (survival counts etc.).
// Mirrors the survival hotbar decrement logic in collectBlock/eatApple.
function consumeOneHeldItem() {
  const type = HOTBAR[selectedSlot];
  if (!type) return;
  if (currentGameMode === 'creative') return; // infinite in creative
  survivalCounts[type] = (survivalCounts[type] || 1) - 1;
  if (survivalCounts[type] <= 0) {
    delete survivalCounts[type];
    // Clear the slot entirely
    HOTBAR[selectedSlot] = undefined;
    const slot = hotbarEl.children[selectedSlot];
    if (slot) { slot.querySelector('canvas.icon')?.remove(); slot.querySelector('.count-badge')?.remove(); slot.onclick = null; slot.ontouchstart = null; }
  } else {
    // Update badge
    const slot = hotbarEl.children[selectedSlot];
    const badge = slot && slot.querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts[type];
  }
  recomputeArmourBonus();
}

// Build the player-inventory grid shown at the bottom of the furnace panel.
// Clicking an item tries to push it into the furnace (input first, then fuel).
function buildFurnaceInvGrid() {
  furnaceInvGridEl.innerHTML = '';
  const owned = Object.keys(survivalCounts).filter(t => survivalCounts[t] > 0);
  for (let i = 0; i < 27; i++) {
    const slot = document.createElement('div'); slot.className = 'inv-slot';
    const type = owned[i];
    if (type) {
      const icon = document.createElement('canvas'); icon.width = icon.height = 64;
      drawBlockIcon(icon.getContext('2d'), 64, type); slot.appendChild(icon);
      const cnt = survivalCounts[type];
      if (cnt > 1) { const b = document.createElement('div'); b.className = 'count-badge'; b.textContent = cnt; slot.appendChild(b); }
      const tip = document.createElement('div'); tip.className = 'inv-tooltip';
      tip.textContent = BLOCKS[type] ? BLOCKS[type].name : type; slot.appendChild(tip);
      slot.addEventListener('click', () => {
        if (!currentFurnaceKey) return;
        const s = furnaceStates.get(currentFurnaceKey);
        // Smeltable input first; otherwise fuel; otherwise ignored.
        if (smeltResult(type) && !s.input) { s.input = type; consumeOneHeldItemByType(type); }
        else if (fuelValue(type) > 0 && !s.fuel) { s.fuel = type; consumeOneHeldItemByType(type); }
        buildFurnaceSlots(); buildFurnaceInvGrid();
        saveFurnaceData();
      });
    }
    furnaceInvGridEl.appendChild(slot);
  }
}
function consumeOneHeldItemByType(type) {
  if (currentGameMode === 'creative') return;
  survivalCounts[type] = (survivalCounts[type] || 1) - 1;
  if (survivalCounts[type] <= 0) {
    delete survivalCounts[type];
    const idx = HOTBAR.indexOf(type);
    if (idx !== -1) {
      HOTBAR[idx] = undefined;
      const slot = hotbarEl.children[idx];
      if (slot) { slot.querySelector('canvas.icon')?.remove(); slot.querySelector('.count-badge')?.remove(); slot.onclick = null; slot.ontouchstart = null; }
    }
  } else {
    const idx = HOTBAR.indexOf(type);
    const slot = idx >= 0 && hotbarEl.children[idx];
    const badge = slot && slot.querySelector('.count-badge');
    if (badge) badge.textContent = survivalCounts[type];
  }
  recomputeArmourBonus();
}

// Per-frame tick for ALL furnaces: burn fuel, advance cooking, complete smelts.
function tickFurnaces(dt) {
  for (const [k, s] of furnaceStates) {
    let stateChanged = false;

    // If currently burning fuel, decrement burnTime.
    if (s.burnTime > 0) {
      s.burnTime -= dt;
      if (s.burnTime < 0) s.burnTime = 0;
      stateChanged = true;
    }

    // If no fuel burning but fuel slot has fuel AND there's something to cook,
    // ignite: consume the fuel item, set burnTime = fuelValue.
    const canCook = s.input && smeltResult(s.input) &&
                    (!s.output || s.output === smeltResult(s.input));
    if (s.burnTime <= 0 && s.fuel && canCook) {
      s.burnTime = fuelValue(s.fuel);
      s.fuel = null;
      stateChanged = true;
    }

    // If burning and can cook, advance cookTime.
    if (s.burnTime > 0 && canCook) {
      s.cookTime += dt;
      if (s.cookTime >= FURNACE_COOK_TIME) {
        // Complete one smelt — compute the result BEFORE clearing the input.
        const result = smeltResult(s.input);
        s.cookTime = 0;
        s.input = null;
        if (result) {
          if (s.output === result || !s.output) {
            s.output = result;
          } else {
            // Output slot holds a different item — give to player as overflow.
            givePlayerItem(result, 1);
          }
        }
      }
      stateChanged = true;
    } else if (s.burnTime <= 0 && s.cookTime > 0) {
      // No fuel: slowly decay cooking progress (Minecraft behaviour)
      s.cookTime = Math.max(0, s.cookTime - dt * 2);
      stateChanged = true;
    }

    // Update the block's lit/unlit visual state.
    const [fx, fy, fz] = k.split(',').map(Number);
    const curBlock = getBlock(fx, fy, fz);
    const wantLit = s.burnTime > 0;
    if (curBlock === 'furnace' && wantLit) {
      setBlock(fx, fy, fz, 'furnaceLit');
      if (currentSingleplayerWorldId) { worldMods.set(k, 'furnaceLit'); saveWorldMods(currentSingleplayerWorldId); }
      markBlockDirty(fx, fy, fz, false);
    } else if (curBlock === 'furnaceLit' && !wantLit) {
      setBlock(fx, fy, fz, 'furnace');
      if (currentSingleplayerWorldId) { worldMods.set(k, 'furnace'); saveWorldMods(currentSingleplayerWorldId); }
      markBlockDirty(fx, fy, fz, false);
    }

    // If this furnace's panel is open, re-render slots to reflect progress.
    if (furnaceOpen && currentFurnaceKey === k && stateChanged) {
      buildFurnaceSlots();
    }
  }
}

// Draw the cooking progress arrow (fills left→right as cookTime → COOK_TIME)
// and the fuel-burning fire icon (full when fuel burning, dim when not).
function drawFurnaceProgress(s) {
  // Cook arrow: 24x16 canvas. Fill an arrow shape proportional to progress.
  const cctx = furnaceCookProgressCanvas.getContext('2d');
  cctx.clearRect(0, 0, 24, 16);
  // Background arrow outline (dark gray)
  cctx.fillStyle = '#5a5a5a';
  for (let x = 0; x < 18; x++) cctx.fillRect(x, 6, 1, 4);
  cctx.fillRect(18, 5, 1, 6); cctx.fillRect(19, 4, 1, 8); cctx.fillRect(20, 3, 1, 10);
  // Filled portion (white) — proportional to cook progress
  const p = s.cookTime / FURNACE_COOK_TIME;
  if (p > 0) {
    cctx.fillStyle = '#ffffff';
    const fillW = Math.min(18, Math.floor(p * 18));
    for (let x = 0; x < fillW; x++) cctx.fillRect(x, 6, 1, 4);
    if (fillW >= 18) {
      cctx.fillRect(18, 5, 1, 6); cctx.fillRect(19, 4, 1, 8); cctx.fillRect(20, 3, 1, 10);
    }
  }

  // Fire icon: 14x14 canvas. Lit (orange/yellow) when burning, dim (gray) when not.
  const fctx = furnaceFireProgressCanvas.getContext('2d');
  fctx.clearRect(0, 0, 14, 14);
  if (s.burnTime > 0) {
    // Animated-ish fire: just draw a stable bright flame.
    fctx.fillStyle = '#ff8800';
    fctx.fillRect(5, 3, 4, 9); fctx.fillRect(4, 5, 6, 7); fctx.fillRect(3, 7, 8, 5);
    fctx.fillStyle = '#ffcc00';
    fctx.fillRect(5, 5, 4, 7); fctx.fillRect(4, 7, 6, 5);
    fctx.fillStyle = '#fff4a0';
    fctx.fillRect(6, 7, 2, 4);
  } else {
    // Dim outline only
    fctx.fillStyle = '#4a4a4a';
    fctx.fillRect(5, 5, 4, 6); fctx.fillRect(4, 7, 6, 4);
  }
}

// Hook openInv/closeInv to dispatch based on game mode
const _origOpenInv = openInv;
openInv = function() {
  if (currentGameMode === 'survival') openSurvInv();
  else _origOpenInv();
};
const _origCloseInv = closeInv;
closeInv = function() {
  if (currentGameMode === 'survival') closeSurvInv();
  else _origCloseInv();
};

/* ---------- 13. Mouse break/place ---------- */
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  if (!locked) return;
  if (e.button === 0) { if (tryHitCow()) { triggerSwing(); } else if (tryHitZombie()) { /* swing already triggered inside */ } else if (tryBreakNearbyBoat()) { triggerSwing(); } else { mouseDown = true; startBreaking(); triggerSwing(); } }
  else if (e.button === 2) placeBlock();
});
addEventListener('mouseup', e => {
  if (e.button === 0) { mouseDown = false; stopBreaking(); }
});

/* ---------- 14. Mobile detection & controls ---------- */
function isMobile() {
  return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
}
if (isMobile()) document.getElementById('mobile').classList.add('show');

const joy = { active:false, x:0, y:0, jump:false, breakBtn:false, flyDown:false };

// ===== D-pad =====
const dpadState = { up:false, down:false, left:false, right:false };

// ===== Pixel-art Joystick input =====
(function(){
  const area = document.getElementById('joystick-area');
  if (!area) return;

  const DEAD  = 0.20;   // dead-zone fraction of MAX_R
  let touchId = null;
  let originX = 0, originY = 0;

  function clearDpad() {
    dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
  }

  function simpleDpad(dx, dy) {
    // Clean 8-directional mapping
    const MAX  = window._joyMAX || 18;
    const CX   = window._joyCX  || 35;
    const CY   = window._joyCY  || 35;
    const dist = Math.sqrt(dx*dx + dy*dy);
    const clamped = Math.min(dist, MAX);
    const nx = clamped === 0 ? 0 : dx / dist * clamped;
    const ny = clamped === 0 ? 0 : dy / dist * clamped;
    if (window._joySetNub) window._joySetNub(CX + nx, CY + ny);
    clearDpad();
    const frac = clamped / MAX;
    if (frac < DEAD) return;
    const adx = Math.abs(dx), ady = Math.abs(dy);
    if (ady > adx * 0.4)  { if (dy < 0) dpadState.up   = true; else dpadState.down  = true; }
    if (adx > ady * 0.4)  { if (dx < 0) dpadState.left = true; else dpadState.right = true; }
  }

  function getRect() { return area.getBoundingClientRect(); }

  area.addEventListener('touchstart', function(e) {
    e.preventDefault();
    if (touchId !== null) return;
    const t = e.changedTouches[0];
    touchId = t.identifier;
    const r = getRect();
    originX = t.clientX - r.left;
    originY = t.clientY - r.top;
    // Scale from CSS px (140px) to canvas px (70px)
    const sx = originX * 70 / 140;
    const sy = originY * 70 / 140;
    simpleDpad(sx - (window._joyCX||35), sy - (window._joyCY||35));
  }, { passive:false });

  area.addEventListener('touchmove', function(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier !== touchId) continue;
      const r = getRect();
      const sx = (t.clientX - r.left) * 70 / 140;
      const sy = (t.clientY - r.top)  * 70 / 140;
      simpleDpad(sx - (window._joyCX||35), sy - (window._joyCY||35));
    }
  }, { passive:false });

  function endTouch(e) {
    for (const t of e.changedTouches) {
      if (t.identifier !== touchId) continue;
      touchId = null;
      clearDpad();
      if (window._joyReset) window._joyReset();
    }
  }
  area.addEventListener('touchend',    endTouch, { passive:false });
  area.addEventListener('touchcancel', endTouch, { passive:false });

  // Mouse fallback for desktop testing
  let mouseDown = false;
  area.addEventListener('mousedown', function(e) {
    mouseDown = true;
    const r = getRect();
    const sx = (e.clientX - r.left) * 70 / 140;
    const sy = (e.clientY - r.top)  * 70 / 140;
    simpleDpad(sx - (window._joyCX||35), sy - (window._joyCY||35));
  });
  area.addEventListener('mousemove', function(e) {
    if (!mouseDown) return;
    const r = getRect();
    const sx = (e.clientX - r.left) * 70 / 140;
    const sy = (e.clientY - r.top)  * 70 / 140;
    simpleDpad(sx - (window._joyCX||35), sy - (window._joyCY||35));
  });
  area.addEventListener('mouseup',    function() { mouseDown=false; clearDpad(); if(window._joyReset)window._joyReset(); });
  area.addEventListener('mouseleave', function() { mouseDown=false; clearDpad(); if(window._joyReset)window._joyReset(); });
})();

// look pad (right side swipe) — also handles 5s hold-to-fly on mobile
const lookpad = document.getElementById('lookpad');
let lookId = null, lookLast = null;
let flyHoldStart = null, flyHoldTimer = null;
const FLY_HOLD_MS = 5000;

function startFlyHold() {
  flyHoldStart = performance.now();
  flyHoldTimer = setInterval(() => {
    if (flyHoldStart === null) { clearInterval(flyHoldTimer); return; }
    const elapsed = performance.now() - flyHoldStart;
    if (elapsed >= FLY_HOLD_MS) {
      clearInterval(flyHoldTimer);
      flyHoldStart = null;
      setFly(true);
    }
  }, 50);
}
function cancelFlyHold() {
  flyHoldStart = null;
  clearInterval(flyHoldTimer);
}

lookpad.addEventListener('touchstart', e => {
  e.preventDefault();
  if (lookId === null) {
    const t = e.changedTouches[0];
    lookId = t.identifier;
    lookLast = { x: t.clientX, y: t.clientY };
    // Begin hold-to-fly only when not already flying
    if (!player.flying) startFlyHold();
  }
}, { passive:false });
lookpad.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier !== lookId) continue;
    const dx = t.clientX - lookLast.x, dy = t.clientY - lookLast.y;
    lookLast = { x: t.clientX, y: t.clientY };
    player.yaw -= dx * getTouchSens();
    player.pitch -= dy * getTouchSens();
    player.pitch = Math.max(-Math.PI/2 + 0.01, Math.min(Math.PI/2 - 0.01, player.pitch));
    // Cancel fly hold if user is dragging (moved > 8px total)
    if (flyHoldStart !== null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) cancelFlyHold();
  }
}, { passive:false });
function endLook(e) {
  for (const t of e.changedTouches) {
    if (t.identifier !== lookId) continue;
    const touchDur = flyHoldStart !== null ? (performance.now() - flyHoldStart) : Infinity;
    cancelFlyHold();
    lookId = null; lookLast = null;
    // Short tap while flying → land (unfly)
    if (player.flying && touchDur < 300) setFly(false);
  }
}
lookpad.addEventListener('touchend', endLook);
lookpad.addEventListener('touchcancel', endLook);

// mobile buttons
const mJump = document.getElementById('m-jump');
const mBreak = document.getElementById('m-break');
const mPlace = document.getElementById('m-place');
const mFlyDown = document.getElementById('m-fly-down');
mJump.addEventListener('touchstart', e => { e.preventDefault(); joy.jump = true; }, { passive:false });
mJump.addEventListener('touchend',   e => { e.preventDefault(); joy.jump = false; }, { passive:false });
mFlyDown.addEventListener('touchstart', e => { e.preventDefault(); joy.flyDown = true; }, { passive:false });
mFlyDown.addEventListener('touchend',   e => { e.preventDefault(); joy.flyDown = false; }, { passive:false });
mFlyDown.addEventListener('touchcancel', e => { joy.flyDown = false; });
// Mobile break: touch and hold to break (uses the same timed-break logic as desktop)
mBreak.addEventListener('touchstart', e => { e.preventDefault(); if (tryHitCow()) { triggerSwing(); } else if (tryHitZombie()) { /* swing triggered inside */ } else if (tryBreakNearbyBoat()) { triggerSwing(); } else { joy.breakBtn = true; startBreaking(); triggerSwing(); } }, { passive:false });
mBreak.addEventListener('touchend',   e => { e.preventDefault(); joy.breakBtn = false; stopBreaking(); }, { passive:false });
mBreak.addEventListener('touchcancel', e => { joy.breakBtn = false; stopBreaking(); });
mPlace.addEventListener('touchstart', e => { e.preventDefault(); placeBlock(); triggerSwing(); }, { passive:false });

/* ---------- 15. Overlay / pause ---------- */
const overlay = document.getElementById('overlay');
const playBtn = document.getElementById('play-btn');
function showOverlay() {
  overlay.classList.remove('hidden'); fsCorner.classList.remove('hidden');
  document.getElementById('whatsnew-corner').classList.remove('hidden');
  document.getElementById('top-bar').classList.add('hidden');
  document.body.classList.add('in-menu'); startMenuSkinPreview();
  dayTime = 0.03; // sunrise: sun low + warm sky
  // Face the camera toward the sunrise sun. Sun sprite sits at
  // (cos(sunAngle)*130, ..., 55) relative to the camera (skyGroup follows it).
  // Camera forward dir = (-sin(yaw)*cos(pitch), sin(pitch), -cos(yaw)*cos(pitch)),
  // so solve -sin(yaw) ∝ sunX, -cos(yaw) ∝ sunZ.
  const sunAngle = dayTime * Math.PI * 2;
  const sunX = Math.cos(sunAngle) * 130, sunZ = 55;
  player.yaw = Math.atan2(-sunX, -sunZ);
}
function hideOverlay() { overlay.classList.add('hidden'); fsCorner.classList.add('hidden'); document.getElementById('whatsnew-corner').classList.add('hidden'); document.getElementById('top-bar').classList.remove('hidden'); document.body.classList.remove('in-menu'); stopMenuSkinPreview(); }

// === Java-style rotating 3D skin preview on the title screen ===
// Reuses the same textured Steve model (buildPlayerModel) used for the
// inventory preview and the in-world third-person model.
let menuSkinScene=null, menuSkinRenderer=null, menuSkinCamera=null, menuSkinModel=null, menuSkinRAF=null;
function startMenuSkinPreview() {
  const cv=document.getElementById('menu-skin-canvas');
  if(!cv || menuSkinRenderer || typeof THREE==='undefined' || typeof buildPlayerModel!=='function') return;
  const w=cv.clientWidth||130, h=cv.clientHeight||220;
  cv.width=w; cv.height=h;
  // Update name tag
  const nameEl = document.getElementById('menu-skin-name');
  if (nameEl) {
    const storedName = (typeof settings !== 'undefined' && settings.playerName) || localStorage.getItem('craft3d_playername') || 'Steve';
    nameEl.textContent = storedName;
    nameEl.style.display = 'block';
  }
  menuSkinScene=new THREE.Scene();
  menuSkinCamera=new THREE.PerspectiveCamera(45,w/h,0.1,50);
  menuSkinRenderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
  menuSkinRenderer.setSize(w,h,false);
  menuSkinScene.add(new THREE.AmbientLight(0xffffff,0.75));
  const dir=new THREE.DirectionalLight(0xffffff,0.55); dir.position.set(2,4,5); menuSkinScene.add(dir);
  menuSkinModel=buildPlayerModel(); menuSkinScene.add(menuSkinModel);
  const box=new THREE.Box3().setFromObject(menuSkinModel);
  const center=box.getCenter(new THREE.Vector3());
  const modelHeight=box.max.y-box.min.y;
  const fovRad=menuSkinCamera.fov*Math.PI/180;
  const dist=(modelHeight/2)/Math.tan(fovRad/2)*1.25;
  menuSkinCamera.position.set(center.x,center.y,dist);
  menuSkinCamera.lookAt(center.x,center.y,center.z);
  let t=0;
  (function animate(){
    menuSkinRAF=requestAnimationFrame(animate);
    if(!menuSkinModel) return;
    t+=0.02;
    menuSkinModel.rotation.y = Math.sin(t*0.5)*0.5;
    const parts = menuSkinModel.userData.parts;
    if(parts){
      parts.armL.rotation.x = Math.sin(t)*0.15;
      parts.armR.rotation.x = -Math.sin(t)*0.15;
    }
    menuSkinRenderer.render(menuSkinScene,menuSkinCamera);
  })();
}
function stopMenuSkinPreview() {
  if(menuSkinRAF){cancelAnimationFrame(menuSkinRAF);menuSkinRAF=null;}
  if(menuSkinRenderer){menuSkinRenderer.dispose();menuSkinRenderer=null;}
  const nameEl = document.getElementById('menu-skin-name');
  if (nameEl) nameEl.style.display = 'none';
  if(menuSkinScene){
    menuSkinScene.traverse(o=>{
      if(o.geometry) o.geometry.dispose();
      if(o.material){ if(Array.isArray(o.material)) o.material.forEach(m=>m.dispose&&m.dispose()); else o.material.dispose&&o.material.dispose(); }
    });
    menuSkinScene=null;
  }
  menuSkinModel=null;
}
// Shared "loading -> enter game" transition, used by both singleplayer Play
// and multiplayer (once a session is accepted).
playBtn.addEventListener('click', () => showWorldsPanel());

document.getElementById('multi-btn').addEventListener('click', () => {
  document.getElementById('mp-join-code-input').value = '';
  document.getElementById('mp-join-status').textContent = '';
  showPanel('mp-panel');
});

/* ========== Multiplayer panel logic (join-by-code only; hosting is
   started in-world via the "/turn on multiplayer" chat command) ========== */
document.getElementById('mp-join-back-btn').addEventListener('click', () => { showPanel('menu-main'); });

function mpDoJoin() {
  const codeInput = document.getElementById('mp-join-code-input');
  const code = codeInput.value.trim();
  const statusEl = document.getElementById('mp-join-status');
  if (!code) { statusEl.textContent = 'Enter a code.'; return; }
  statusEl.textContent = 'Joining...';
  mpJoinSession(code).then(res => {
    if (!res) { statusEl.textContent = 'Room not found.'; return; }
    statusEl.textContent = 'Joined! Entering world...';
    const world = {
      id: 'mp_' + Date.now().toString(36) + Math.random().toString(36).slice(2),
      seed: (res.seed !== null && res.seed !== undefined) ? res.seed : ((Math.random() * 2147483647) | 0),
      name: (res.hostName ? res.hostName + "'s World" : 'Multiplayer World'),
      mode: 'survival',
      created: Date.now()
    };
    const worlds = loadWorlds();
    worlds.unshift(world);
    saveWorlds(worlds);
    setTimeout(() => startWorld(world), 400);
  });
}
document.getElementById('mp-join-go-btn').addEventListener('click', mpDoJoin);
document.getElementById('mp-join-code-input').addEventListener('keydown', e => { if (e.key === 'Enter') mpDoJoin(); });

/* ========== WORLDS SYSTEM ========== */
let currentGameMode = 'creative'; // 'survival' | 'creative'
const WORLDS_KEY = 'craft3d_worlds';

function loadWorlds() {
  try { return JSON.parse(localStorage.getItem(WORLDS_KEY)) || []; }
  catch { return []; }
}
function saveWorlds(worlds) {
  localStorage.setItem(WORLDS_KEY, JSON.stringify(worlds));
}

// ── Single-player world block persistence ────────────────────────────────────
// Track which blocks the player has placed/broken (diff from generated terrain).
const worldMods = new Map(); // key -> type string (placed) or null (broken)
let currentSingleplayerWorldId = null;

function saveWorldMods(worldId) {
  try {
    localStorage.setItem('craft3d_mods_' + worldId, JSON.stringify([...worldMods]));
  } catch(e) {}
}
function loadWorldMods(worldId) {
  try { return new Map(JSON.parse(localStorage.getItem('craft3d_mods_' + worldId)) || []); }
  catch { return new Map(); }
}

function showPanel(id) {
  // play-panel lives outside overlay, handle separately
  const playPanel = document.getElementById('play-panel');
  ['menu-main','mp-panel','worlds-panel','create-panel','menu-loading','settings-panel','whatsnew-panel']
    .forEach(p => document.getElementById(p).classList.add('hidden'));
  playPanel.classList.add('hidden');
  if (id === 'play-panel') {
    playPanel.classList.remove('hidden');
  } else if (id) {
    document.getElementById(id).classList.remove('hidden');
  }
}

// Draw a small pixel-art landscape thumbnail for a world entry.
function drawWorldThumbnail(seed) {
  const W = 64, H = 40;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.6);
  sky.addColorStop(0, '#3aa8e8'); sky.addColorStop(1, '#87ceeb');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // Sun
  ctx.fillStyle = '#ffe066';
  ctx.beginPath(); ctx.arc(W * 0.78, 7, 5, 0, Math.PI * 2); ctx.fill();
  // Hill heights using seed
  const rng = n => { let x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const heights = [];
  for (let x = 0; x < W; x++) {
    const h = 0.45 + rng(x * 0.08) * 0.25 + rng(x * 0.04 + 1) * 0.15 + rng(x * 0.02 + 2) * 0.1;
    heights.push(Math.round(H * 0.35 + h * H * 0.3));
  }
  // Far hill
  ctx.fillStyle = '#7aa8c8';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x < W; x++) ctx.lineTo(x, heights[x] + 5);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Grass top
  ctx.fillStyle = '#4a8a2a';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x < W; x++) ctx.lineTo(x, heights[x]);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6bc83e';
  for (let x = 0; x < W; x++) ctx.fillRect(x, heights[x], 1, 2);
  // Dirt
  ctx.fillStyle = '#7d5535';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x < W; x++) ctx.lineTo(x, heights[x] + 2);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Trees
  [Math.round(rng(7) * (W - 20)) + 6, Math.round(rng(13) * (W - 20)) + 6].forEach(tx => {
    const ty = heights[Math.min(W - 1, tx)] - 1;
    ctx.fillStyle = '#6b4226'; ctx.fillRect(tx, ty - 7, 2, 7);
    ctx.fillStyle = '#2d7a1a'; ctx.fillRect(tx - 3, ty - 13, 8, 7);
    ctx.fillStyle = '#3d9a28'; ctx.fillRect(tx - 2, ty - 14, 6, 2);
  });
  // Border
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  return c.toDataURL();
}

function ppShowTab(tab) {
  const worldsTab = document.getElementById('pp-content-worlds-tab');
  const mpTab = document.getElementById('pp-content-mp-tab');
  const sideWorlds = document.getElementById('sidebar-worlds');
  const sideMp = document.getElementById('sidebar-mp');
  if (tab === 'worlds') {
    worldsTab.classList.remove('hidden');
    mpTab.classList.add('hidden');
    sideWorlds.classList.add('active');
    sideMp.classList.remove('active');
  } else {
    worldsTab.classList.add('hidden');
    mpTab.classList.remove('hidden');
    sideMp.classList.add('active');
    sideWorlds.classList.remove('active');
  }
}

let selectedWorldIdx = -1;
let worldsSearchQuery = '';

function updateWorldActionButtons() {
  const has = selectedWorldIdx !== -1;
  ['wl-play-btn','wl-edit-btn','wl-delete-btn','wl-recreate-btn'].forEach(id => {
    document.getElementById(id).disabled = !has;
  });
}

function showWorldsPanel() {
  showPanel('play-panel');
  setTitleVisible(false);
  ppShowTab('worlds');
  selectedWorldIdx = -1;
  updateWorldActionButtons();
  renderWorldsList();
}

function renderWorldsList() {
  const worlds = loadWorlds();
  const gridEl = document.getElementById('worlds-grid');
  gridEl.innerHTML = '';

  const countEl = document.getElementById('sidebar-world-count');
  if (countEl) countEl.textContent = '(' + worlds.length + ')';

  const q = worldsSearchQuery.trim().toLowerCase();
  const filtered = worlds
    .map((w, idx) => ({ w, idx }))
    .filter(({ w }) => !q || w.name.toLowerCase().includes(q));

  if (worlds.length === 0) {
    gridEl.innerHTML = '<div class="pp-empty"><div style="font-size:32px;font-family:\'Segoe UI Emoji\',\'Apple Color Emoji\',\'Noto Color Emoji\',sans-serif;line-height:1;">&#127758;</div><div>NO WORLDS YET</div><div style="font-size:9px;color:#999;">Tap Create New World to begin</div></div>';
    return;
  }
  if (filtered.length === 0) {
    gridEl.innerHTML = '<div class="pp-empty"><div>NO MATCHES</div></div>';
    return;
  }

  filtered.forEach(({ w, idx }) => {
    const thumbSeed = w.created ? (w.created % 9999) : idx * 137;
    const thumbUrl = drawWorldThumbnail(thumbSeed);
    const date = w.created ? new Date(w.created) : new Date();
    const dateStr = (date.getMonth()+1).toString().padStart(2,'0') + '/' + date.getDate().toString().padStart(2,'0') + '/' + String(date.getFullYear()).slice(-2)
      + ', ' + date.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'});
    const modeClass = w.mode === 'creative' ? 'mode-creative' : 'mode-survival';
    const modeLabel = w.mode === 'creative' ? 'Creative Mode' : 'Survival Mode';

    const row = document.createElement('div');
    row.className = 'wrow' + (idx === selectedWorldIdx ? ' selected' : '');
    row.dataset.idx = idx;
    row.innerHTML = `
      <img class="wrow-thumb" src="${thumbUrl}" />
      <div class="wrow-info">
        <div class="wrow-name">${w.name}</div>
        <div class="wrow-sub"><span class="${modeClass}">${modeLabel}</span> &bull; ${dateStr}</div>
      </div>`;

    row.addEventListener('click', () => {
      selectedWorldIdx = idx;
      updateWorldActionButtons();
      renderWorldsList();
    });
    row.addEventListener('dblclick', () => startWorld(w));

    gridEl.appendChild(row);
  });
}

document.getElementById('worlds-search').addEventListener('input', e => {
  worldsSearchQuery = e.target.value;
  renderWorldsList();
});

document.getElementById('wl-play-btn').addEventListener('click', () => {
  if (selectedWorldIdx === -1) return;
  const worlds = loadWorlds();
  const w = worlds[selectedWorldIdx];
  if (w) startWorld(w);
});

document.getElementById('wl-edit-btn').addEventListener('click', () => {
  if (selectedWorldIdx === -1) return;
  const worlds = loadWorlds();
  const w = worlds[selectedWorldIdx];
  if (!w) return;
  const newName = prompt('Rename world:', w.name);
  if (newName && newName.trim()) {
    w.name = newName.trim().slice(0, 24);
    saveWorlds(worlds);
    renderWorldsList();
  }
});

document.getElementById('wl-delete-btn').addEventListener('click', () => {
  if (selectedWorldIdx === -1) return;
  const worlds = loadWorlds();
  const w = worlds[selectedWorldIdx];
  if (w) openDelConfirm(w.name, selectedWorldIdx);
});

document.getElementById('wl-recreate-btn').addEventListener('click', () => {
  if (selectedWorldIdx === -1) return;
  const worlds = loadWorlds();
  const w = worlds[selectedWorldIdx];
  if (!w) return;
  const ok = confirm('Re-create "' + w.name + '"? This resets all changes to a fresh world.');
  if (!ok) return;
  if (w.id) localStorage.removeItem('craft3d_mods_' + w.id);
  worldMods.clear();
  startWorld(w);
});

document.getElementById('wl-back-btn').addEventListener('click', () => { setTitleVisible(true); showPanel('menu-main'); });

function showCreatePanel() {
  showPanel('create-panel');
  document.getElementById('world-name-input').value = '';
  selectedMode = 'survival';
  document.getElementById('mode-survival').classList.add('active');
  document.getElementById('mode-creative').classList.remove('active');
}

let selectedMode = 'survival';
document.getElementById('mode-survival').addEventListener('click', () => {
  selectedMode = 'survival';
  document.getElementById('mode-survival').classList.add('active');
  document.getElementById('mode-creative').classList.remove('active');
});
document.getElementById('mode-creative').addEventListener('click', () => {
  selectedMode = 'creative';
  document.getElementById('mode-creative').classList.add('active');
  document.getElementById('mode-survival').classList.remove('active');
});

document.getElementById('worlds-create-btn').addEventListener('click', showCreatePanel);
document.getElementById('play-back-btn').addEventListener('click', () => { setTitleVisible(true); showPanel('menu-main'); });
document.getElementById('create-back-btn').addEventListener('click', showWorldsPanel);
// pp-panel is full-screen so hide overlay title when shown


// Tab switching

document.getElementById('create-confirm-btn').addEventListener('click', () => {
  const nameInput = document.getElementById('world-name-input');
  const name = nameInput.value.trim() || 'My World';
  const world = { id: Date.now().toString(36) + Math.random().toString(36).slice(2), seed: (Math.random() * 2147483647) | 0, name, mode: selectedMode, created: Date.now() };
  const worlds = loadWorlds();
  worlds.unshift(world); // newest first
  saveWorlds(worlds);
  startWorld(world);
});

function startWorld(world) {
  currentGameMode = world.mode;
  applyGameMode(world.mode);

  // World gameplay starts in daytime (not the menu's sunrise backdrop).
  dayTime = 0.25;
  dayLocked = false;

  // ── Regenerate terrain deterministically for this world ───────────────────
  currentSingleplayerWorldId = world.id || null;
  worldMods.clear();
  // Seed tree placement so it's identical every load
  worldSeed = (world.seed !== undefined) ? world.seed : 1;
  if (world.seed !== undefined) rng = mulberry32(world.seed);
  blocks.clear();
  disposeAllChunkMeshes();
  generatedChunks.clear();
  dirtyChunks.clear();
  _lastStreamCX = null; _lastStreamCZ = null;
  ensureSpawnChunks(0, 0, 3);
  rebuildMeshes();

  // ── Re-apply any blocks the player placed or broke in a previous session ──
  if (world.id) {
    const mods = loadWorldMods(world.id);
    if (mods.size > 0) {
      for (const [k, type] of mods) {
        worldMods.set(k, type);
        if (type === null) blocks.delete(k);
        else blocks.set(k, type);
      }
      rebuildMeshes();
    }
  }

  // Load sign texts/facings and rebuild sign meshes
  signTexts.clear(); signFacings.clear();
  for (const [, g] of signObjects) scene.remove(g);
  signObjects.clear();
  if (world.id) {
    try {
      const sd = JSON.parse(localStorage.getItem('craft3d_signs_' + world.id) || '{}');
      if (sd.texts) for (const [k,v] of sd.texts) signTexts.set(k, v);
      if (sd.facings) for (const [k,v] of sd.facings) signFacings.set(k, v);
    } catch {}
    for (const [k, type] of blocks) {
      if (type === 'sign') {
        const [sx,sy,sz] = k.split(',').map(Number);
        buildSignMesh(sx, sy, sz);
      }
    }
  }

  // Load ladder facings and rebuild ladder meshes
  ladderFacings.clear();
  for (const [, g] of ladderObjects) scene.remove(g);
  ladderObjects.clear();
  if (world.id) {
    try {
      const ld = JSON.parse(localStorage.getItem('craft3d_ladders_' + world.id) || '{}');
      if (ld.facings) for (const [k,v] of ld.facings) ladderFacings.set(k, v);
    } catch {}
    for (const [k, type] of blocks) {
      if (type === 'ladder') {
        const [lx,ly,lz] = k.split(',').map(Number);
        buildLadderMesh(lx, ly, lz);
      }
    }
  }

  // Load bed facings and rebuild bed meshes
  bedFacings.clear();
  for (const [, g] of bedObjects) scene.remove(g);
  bedObjects.clear();
  if (world.id) {
    try {
      const bd = JSON.parse(localStorage.getItem('craft3d_beds_' + world.id) || '{}');
      if (bd.facings) for (const [k,v] of bd.facings) bedFacings.set(k, v);
    } catch {}
    for (const [k, type] of blocks) {
      if (type === 'bed') {
        const [bx,by,bz] = k.split(',').map(Number);
        buildBedMesh(bx, by, bz);
      }
    }
  }

  // Load door facings + open state and rebuild door meshes
  doorFacings.clear();
  doorOpen.clear();
  for (const [, g] of doorObjects) scene.remove(g);
  doorObjects.clear();
  if (world.id) {
    try {
      const dd = JSON.parse(localStorage.getItem('craft3d_doors_' + world.id) || '{}');
      if (dd.facings) for (const [k,v] of dd.facings) doorFacings.set(k, v);
      if (dd.open) for (const [k,v] of dd.open) doorOpen.set(k, v);
    } catch {}
    for (const [k, type] of blocks) {
      if (type === 'door') {
        const [dx,dy,dz] = k.split(',').map(Number);
        buildDoorMesh(dx, dy, dz);
      }
    }
  }

  // Rebuild fence meshes (no extra saved state — connection rails are
  // derived live from neighboring blocks each time).
  for (const [, g] of fenceObjects) scene.remove(g);
  fenceObjects.clear();
  for (const [k, type] of blocks) {
    if (type === 'fence') {
      const [fx,fy,fz] = k.split(',').map(Number);
      buildFenceMesh(fx, fy, fz);
    }
  }

  // Load furnace states (input/fuel/output/burnTime/cookTime) for this world.
  // Block types 'furnace' and 'furnaceLit' are already restored by worldMods
  // above, so lit furnaces visually stay lit after a reload.
  // Seed a small starting herd (tickCow's own spawn timer keeps topping
  // this up near the player as they explore new areas).
  for (let i = 0; i < 4; i++) spawnCow();

  // Restore saved player position (if any)
  if (world.id) {
    try {
      const savedPos = JSON.parse(localStorage.getItem('craft3d_pos_' + world.id));
      if (savedPos) {
        player.pos.set(savedPos.x, savedPos.y, savedPos.z);
        if (savedPos.yaw  !== undefined) player.yaw   = savedPos.yaw;
        if (savedPos.pitch !== undefined) player.pitch = savedPos.pitch;
      } else {
        spawnPlayer();
      }
    } catch(e) { spawnPlayer(); }
  } else {
    spawnPlayer();
  }

  // Restore saved inventory (survival only)
  if (world.id && world.mode === 'survival') {
    try {
      const saved = JSON.parse(localStorage.getItem('craft3d_inv_' + world.id));
      if (saved && saved.hotbar) {
        HOTBAR.length = 0;
        (saved.hotbar || []).forEach(t => HOTBAR.push(t));
        Object.keys(survivalCounts).forEach(k => delete survivalCounts[k]);
        Object.assign(survivalCounts, saved.counts || {});
        // Refresh slot icons
        Array.from(hotbarEl.children).forEach((slot, i) => {
          const type = HOTBAR[i];
          let icon = slot.querySelector('canvas.icon');
          if (type) {
            if (!icon) { icon = document.createElement('canvas'); icon.className = 'icon'; icon.width = icon.height = 64; slot.appendChild(icon); }
            drawBlockIcon(icon.getContext('2d'), 64, type);
          } else if (icon) { icon.remove(); }
        });
        refreshSurvivalHotbarBadges();
        updateHeldItem();
        recomputeArmourBonus();
      }
    } catch(e) {}
  }

  showPanel('menu-loading');
  const _loadStart = performance.now();
  const MIN_LOADING_MS = 3500;   // longer minimum so terrain has time to stream in
  const MAX_LOADING_MS = 9000;   // safety cap in case something never finishes
  (function waitForWorldReady() {
    const elapsed = performance.now() - _loadStart;
    const chunksReady = _inFlightChunks.size === 0;
    if ((chunksReady && elapsed >= MIN_LOADING_MS) || elapsed >= MAX_LOADING_MS) {
      hideOverlay(); // hides overlay + fsCorner, and crucially shows #top-bar (pause button)
      // Reset panels for ESC
      document.getElementById('menu-main').classList.remove('hidden');
      if (!isMobile()) canvas.requestPointerLock();
    } else {
      setTimeout(waitForWorldReady, 100);
    }
  })();
}

function applyGameMode(mode) {
  const CREATIVE_BLOCKS = ['dirt','stone','sand','log','leaves','glass','torch','ladder'];
  const SURVIVAL_SLOTS = 8;

  // Clear HOTBAR array
  HOTBAR.length = 0;
  if (mode === 'creative') CREATIVE_BLOCKS.forEach(b => HOTBAR.push(b));

  // Rebuild hotbar UI
  hotbarEl.innerHTML = '';

  if (mode === 'survival') {
    for (let i = 0; i < SURVIVAL_SLOTS; i++) HOTBAR.push(null);
    Object.keys(survivalCounts).forEach(k => delete survivalCounts[k]);
    for (let i = 0; i < SURVIVAL_SLOTS; i++) {
      const slot = document.createElement('div');
      slot.className = 'slot' + (i === 0 ? ' active' : '');
      slot.dataset.i = i;
      slot.addEventListener('click', () => selectSlot(i));
      slot.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); selectSlot(i); }, { passive:false });
      hotbarEl.appendChild(slot);
    }
  } else {
    HOTBAR.forEach((type, i) => {
      const slot = document.createElement('div');
      slot.className = 'slot' + (i === 0 ? ' active' : '');
      slot.dataset.i = i;
      const icon = document.createElement('canvas');
      icon.className = 'icon'; icon.width = icon.height = 64;
      drawBlockIcon(icon.getContext('2d'), 64, type);
      slot.appendChild(icon);
      slot.addEventListener('click', () => selectSlot(i));
      slot.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); selectSlot(i); }, { passive:false });
      hotbarEl.appendChild(slot);
    });
  }

  selectedSlot = 0;
  updateHeldItem();
  recomputeArmourBonus();
}
document.getElementById('settings-btn').addEventListener('click', () => showSettingsPanel());

/* ========== SETTINGS SYSTEM ========== */
const SETTINGS_KEY = 'craft3d_settings';
const settings = (() => {
  const defaults = {
    cameraMode: 'first',   // 'first' | 'third'
    fov: 75,
    mouseSens: 5,          // 1-20 (maps to 0.0005*val)
    touchSens: 8,          // 1-20 (maps to 0.001*val)
    graphics: 'fancy',     // 'fast' | 'fancy'
    fogDist: 110,
    showFps: false,
  };
  try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); }
  catch { return Object.assign({}, defaults); }
})();
function saveSettings() { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }

// Mouse sensitivity: slider 1-20 → multiplier 0.0005-0.010
function getMouseSens() { return settings.mouseSens * 0.0005; }
function getTouchSens() { return settings.touchSens * 0.001; }

function applyFov() {
  camera.fov = settings.fov;
  camera.updateProjectionMatrix();
}
function applyGraphics() {
  if (settings.graphics === 'fast') {
    renderer.setPixelRatio(1);
    scene.fog.near = settings.fogDist * 0.5;
    scene.fog.far  = settings.fogDist;
  } else {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene.fog.near = settings.fogDist * 0.5;
    scene.fog.far  = settings.fogDist;
  }
  renderer.setSize(innerWidth, innerHeight); // re-apply after pixel ratio change
}
function applyFog() {
  scene.fog.near = settings.fogDist * 0.5;
  scene.fog.far  = settings.fogDist;
}
function applyFpsCounter() {
  document.getElementById('fps-counter').classList.toggle('hidden', !settings.showFps);
}
// Apply all settings on load
applyFov();
applyGraphics();
applyFpsCounter();

function showSettingsPanel() {
  showPanel('settings-panel');
  setTitleVisible(false);
  // Sync UI to current settings
  document.getElementById('fov-slider').value = settings.fov;
  document.getElementById('fov-val').textContent = settings.fov + '°';
  document.getElementById('mouse-sens-slider').value = settings.mouseSens;
  document.getElementById('mouse-sens-val').textContent = settings.mouseSens;
  document.getElementById('touch-sens-slider').value = settings.touchSens;
  document.getElementById('touch-sens-val').textContent = settings.touchSens;
  document.getElementById('fog-slider').value = settings.fogDist;
  document.getElementById('fog-val').textContent = settings.fogDist;
  // Camera mode
  document.getElementById('cam-first').classList.toggle('active', settings.cameraMode === 'first');
  document.getElementById('cam-third').classList.toggle('active', settings.cameraMode === 'third');
  // Graphics
  document.getElementById('gfx-fast').classList.toggle('active', settings.graphics === 'fast');
  document.getElementById('gfx-fancy').classList.toggle('active', settings.graphics === 'fancy');
  // FPS
  document.getElementById('fps-on').classList.toggle('active', settings.showFps);
  document.getElementById('fps-off').classList.toggle('active', !settings.showFps);
}

// Camera mode toggles
document.getElementById('cam-first').addEventListener('click', () => {
  settings.cameraMode = 'first';
  document.getElementById('cam-first').classList.add('active');
  document.getElementById('cam-third').classList.remove('active');
  saveSettings();
});
document.getElementById('cam-third').addEventListener('click', () => {
  settings.cameraMode = 'third';
  document.getElementById('cam-third').classList.add('active');
  document.getElementById('cam-first').classList.remove('active');
  saveSettings();
});

// FOV slider
document.getElementById('fov-slider').addEventListener('input', e => {
  settings.fov = parseInt(e.target.value);
  document.getElementById('fov-val').textContent = settings.fov + '°';
  applyFov(); saveSettings();
});

// Mouse sensitivity
document.getElementById('mouse-sens-slider').addEventListener('input', e => {
  settings.mouseSens = parseInt(e.target.value);
  document.getElementById('mouse-sens-val').textContent = settings.mouseSens;
  saveSettings();
});

// Touch sensitivity
document.getElementById('touch-sens-slider').addEventListener('input', e => {
  settings.touchSens = parseInt(e.target.value);
  document.getElementById('touch-sens-val').textContent = settings.touchSens;
  saveSettings();
});

// Graphics toggles
document.getElementById('gfx-fast').addEventListener('click', () => {
  settings.graphics = 'fast';
  document.getElementById('gfx-fast').classList.add('active');
  document.getElementById('gfx-fancy').classList.remove('active');
  applyGraphics(); saveSettings();
});
document.getElementById('gfx-fancy').addEventListener('click', () => {
  settings.graphics = 'fancy';
  document.getElementById('gfx-fancy').classList.add('active');
  document.getElementById('gfx-fast').classList.remove('active');
  applyGraphics(); saveSettings();
});

// Fog/render distance slider
document.getElementById('fog-slider').addEventListener('input', e => {
  settings.fogDist = parseInt(e.target.value);
  document.getElementById('fog-val').textContent = settings.fogDist;
  applyFog(); saveSettings();
});

// FPS counter toggles
document.getElementById('fps-on').addEventListener('click', () => {
  settings.showFps = true;
  document.getElementById('fps-on').classList.add('active');
  document.getElementById('fps-off').classList.remove('active');
  applyFpsCounter(); saveSettings();
});
document.getElementById('fps-off').addEventListener('click', () => {
  settings.showFps = false;
  document.getElementById('fps-off').classList.add('active');
  document.getElementById('fps-on').classList.remove('active');
  applyFpsCounter(); saveSettings();
});

// Settings back button
document.getElementById('settings-back-btn').addEventListener('click', () => {
  setTitleVisible(true);
  showPanel('menu-main');
});

// Game over screen buttons
document.getElementById('gameover-respawn').addEventListener('click', doRespawn);
document.getElementById('gameover-quit').addEventListener('click', () => {
  hideGameOver();
  // Reset player vitals silently
  player.health = player.maxHealth;
  player.hunger = player.maxHunger;
  updateHeartIcons(); updateHungerIcons();
  spawnPlayer(); player.vel.set(0,0,0); player.fallStart = null;
  setTimeout(() => {
    // Fully reset overlay state: hide all panels, show menu-main + title
    showPanel('menu-main');
    setTitleVisible(true);
    showOverlay();
  }, 420);
});

// Fullscreen corner button
const fsCorner = document.getElementById('fs-corner');
function updateFsCorner() {
  fsCorner.textContent = document.fullscreenElement ? '⛶ EXIT FULLSCREEN' : '⛶ FULLSCREEN';
}
fsCorner.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
});
document.addEventListener('fullscreenchange', updateFsCorner);

// What's New corner button — shows a small "new" dot until viewed once.
const WHATSNEW_KEY = 'craft3d_whatsnew_seen';
const CURRENT_WHATSNEW_ID = 'iron-diamond-pickaxes-2026-07';
const whatsnewCorner = document.getElementById('whatsnew-corner');
const whatsnewDot = document.getElementById('whatsnew-dot');
function updateWhatsNewDot() {
  const seen = localStorage.getItem(WHATSNEW_KEY);
  whatsnewDot.style.display = (seen === CURRENT_WHATSNEW_ID) ? 'none' : 'inline-block';
}
updateWhatsNewDot();

// Pixel-art icons for the Create World mode buttons (replaces emoji).
(function drawModeIcons() {
  function px(ctx, gx, gy, s, color) { ctx.fillStyle = color; ctx.fillRect(gx * s, gy * s, s, s); }

  // Sword icon (survival) — diagonal blade, crossguard, brown hilt
  function drawSword(canvas) {
    const GRID = 10, SCALE = canvas.width / GRID;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const BLADE = '#dcdcdc', BLADE_HI = '#ffffff', GUARD = '#c9a227', HILT = '#5a3a20';
    const cells = [
      [7,0,BLADE_HI],[8,0,BLADE],
      [6,1,BLADE_HI],[7,1,BLADE],
      [5,2,BLADE_HI],[6,2,BLADE],
      [4,3,BLADE_HI],[5,3,BLADE],
      [3,4,BLADE_HI],[4,4,BLADE],
      [2,5,GUARD],[3,5,GUARD],[4,5,GUARD],
      [1,6,HILT],[2,6,HILT],
      [0,7,HILT],[1,7,HILT],
    ];
    cells.forEach(([gx,gy,c]) => px(ctx, gx, gy, SCALE, c));
  }

  // Pickaxe icon (creative — build tool) — gray head, brown handle
  function drawPickaxe(canvas) {
    const GRID = 10, SCALE = canvas.width / GRID;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const HEAD = '#9a9a9a', HEAD_HI = '#c8c8c8', HANDLE = '#8a5e34';
    const cells = [
      [1,0,HEAD],[2,0,HEAD_HI],[3,0,HEAD_HI],[4,0,HEAD],
      [0,1,HEAD],[1,1,HEAD_HI],[2,1,HEAD_HI],[3,1,HEAD_HI],[4,1,HEAD_HI],[5,1,HEAD],
      [3,2,HANDLE],
      [4,3,HANDLE],
      [5,4,HANDLE],
      [6,5,HANDLE],
      [7,6,HANDLE],
      [8,7,HANDLE],
    ];
    cells.forEach(([gx,gy,c]) => px(ctx, gx, gy, SCALE, c));
  }

  const swordCanvas = document.getElementById('icon-survival');
  const pickCanvas = document.getElementById('icon-creative');
  if (swordCanvas) drawSword(swordCanvas);
  if (pickCanvas) drawPickaxe(pickCanvas);
  const mpSwordCanvas = document.getElementById('mp-icon-survival');
  const mpPickCanvas = document.getElementById('mp-icon-creative');
  if (mpSwordCanvas) drawSword(mpSwordCanvas);
  if (mpPickCanvas) drawPickaxe(mpPickCanvas);
})();

whatsnewCorner.addEventListener('click', () => {
  setTitleVisible(false);
  showPanel('whatsnew-panel');
  localStorage.setItem(WHATSNEW_KEY, CURRENT_WHATSNEW_ID);
  updateWhatsNewDot();
});
document.getElementById('whatsnew-back-btn').addEventListener('click', () => {
  setTitleVisible(true);
  showPanel('menu-main');
});


// Title hide/show when entering play panel
function setTitleVisible(visible) {
  document.getElementById('menu-title').classList.toggle('hide-title', !visible);
  document.getElementById('menu-subtitle').classList.toggle('hide-title', !visible);
}
addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    if (typeof furnaceOpen !== 'undefined' && furnaceOpen) { closeFurnace(); return; }
    if (typeof chestOpen !== 'undefined' && chestOpen) { closeChest(); return; }
    if (typeof ctOpen !== 'undefined' && ctOpen) { closeCraftTable(); return; }
    if (typeof invOpen !== 'undefined' && invOpen) { closeInv(); return; }
    if (pauseOpen) { closePauseMenu(); if (!isMobile()) canvas.requestPointerLock(); }
    // pointer lock loss handles showing pause menu on desktop automatically
  }
});
addEventListener('resize', () => {
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  handCamera.aspect = innerWidth/innerHeight;
  handCamera.updateProjectionMatrix();
});

/* ---------- 15b. First-person hand / held block view ---------- */
const handScene = new THREE.Scene();
const handCamera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.01, 10);
handCamera.position.set(0, 0, 0);

const handHemi = new THREE.HemisphereLight(0xffeedd, 0x445566, 1.5);
handScene.add(handHemi);
const handSun = new THREE.DirectionalLight(0xfffaf0, 1.1);
handSun.position.set(3, 4, 2);
handScene.add(handSun);
const handFill = new THREE.DirectionalLight(0x8899bb, 0.3);
handFill.position.set(-2, 1, -1);
handScene.add(handFill);

// Blocky Minecraft-style hand — shown when the held slot is empty.
function buildHand() {
  const hand = new THREE.Group();

  // Inline Steve palette (STEVE_SKIN etc. are defined later in the file)
  const _SK  = '#c68642';  // skin
  const _SH  = '#6d9fd5';  // shirt/sleeve blue
  const _SKd = shade(_SK, -0.18);   // skin shadow
  const _SHd = shade(_SH, -0.10);   // sleeve shadow

  // --- Sleeve face texture (shirt colour with skin wrist strip) ---
  function _handArmTex() {
    const c = makeCanvas(64), x = c.getContext('2d');
    x.fillStyle = _SH;  x.fillRect(0,  0, 64, 64);
    x.fillStyle = _SK;  x.fillRect(0, 52, 64, 12);  // wrist skin strip
    x.fillStyle = _SHd; x.fillRect(0,  0, 64,  6);  // sleeve shadow top
    return c;
  }
  // --- Wrist/fist face texture (all skin) ---
  function _handFistTex() {
    const c = makeCanvas(64), x = c.getContext('2d');
    x.fillStyle = _SK;  x.fillRect(0,  0, 64, 64);
    // knuckle shading
    x.fillStyle = _SKd; x.fillRect(0, 0, 64, 12);
    return c;
  }

  function _mat(fn)  { return new THREE.MeshLambertMaterial({ map: toTexture(fn()) }); }
  function _col(hex) { return new THREE.MeshLambertMaterial({ color: hex }); }

  const armTex  = _mat(_handArmTex);
  const fistTex = _mat(_handFistTex);
  const skinMat = _col(_SK);
  const skinDkMat = _col(_SKd);
  const shirtTopMat = _col(shade(_SH, 0.05));
  const shirtDkMat  = _col(_SHd);

  // Arm sleeve (upper portion)
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.72, 0.40), [
    armTex, armTex,           // +X / -X sides
    shirtTopMat, shirtDkMat,  // top / bottom
    armTex, armTex            // +Z / -Z front & back
  ]);
  arm.position.set(0, -0.42, 0);
  hand.add(arm);

  // Fist — skin block with knuckle shading
  const fist = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.38), [
    fistTex, fistTex,         // sides
    skinMat, skinDkMat,       // top / palm-bottom
    fistTex, fistTex          // front / back
  ]);
  fist.position.set(0, -0.02, 0);
  hand.add(fist);

  return hand;
}

const handContainer = new THREE.Group();
handScene.add(handContainer);

const handMesh = buildHand();
handMesh.visible = false;
handContainer.add(handMesh);

let heldBlockMesh = null;
let currentHeld = null;

function updateHeldItem() {
  const type = HOTBAR[selectedSlot];
  if (currentHeld === type) return;
  if (heldBlockMesh) {
    handContainer.remove(heldBlockMesh);
    heldBlockMesh = null;
  }
  if (type) {
    const geo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
    const mats = BLOCKS[type].mats.length >= 6 ? BLOCKS[type].mats : BLOCKS[type].mats[0];
    heldBlockMesh = new THREE.Mesh(geo, mats);
    handContainer.add(heldBlockMesh);
    handMesh.visible = false;
  } else {
    handMesh.visible = true;
  }
  currentHeld = type;
}
updateHeldItem();

// Resting position: bottom-right corner, tilted like Minecraft
handContainer.position.set(0.65, -0.50, -1.0);
handContainer.rotation.set(-0.35, -0.55, 0.05);

let swingT = 0;
function triggerSwing() { swingT = 1; }

let eatT = 0; // 0 = idle, counts down from 1.6
function startEating() { eatT = 1.6; swingT = 0; }

/* ---------- 16. (Multiplayer removed) ---------- */


// ---- Accurate Minecraft Steve player model ----
// Pixel scale: player.height (1.7) maps to 32 skin pixels tall
const PX = 1.7 / 32; // one skin pixel in world units (~0.053125)

// Steve's authentic colour palette
const STEVE_SKIN  = '#c68642';
const STEVE_HAIR  = '#59330c';
const STEVE_SHIRT = '#6d9fd5';
const STEVE_PANTS = '#2d5499';
const STEVE_BOOT  = '#5c3d1e';

// --- Per-face canvas textures for authentic look ---
function _faceTex(fn) {
  return new THREE.MeshBasicMaterial({ map: toTexture(fn()) });
}
function _solidMat(hex) {
  return new THREE.MeshBasicMaterial({ color: hex });
}

// HEAD front — proper Steve pixel-art face (64px canvas, 8px per cell)
function texSteveFace() {
  const sz = 64, p = 8;
  const c = makeCanvas(sz), x = c.getContext('2d');
  x.fillStyle = STEVE_SKIN; x.fillRect(0, 0, sz, sz);
  // Hair top 2 rows + side columns
  x.fillStyle = STEVE_HAIR;
  x.fillRect(0, 0, sz, p * 2);
  x.fillRect(0, 0, p, p * 4);
  x.fillRect(p * 7, 0, p, p * 4);
  // Forehead skin
  x.fillStyle = STEVE_SKIN; x.fillRect(p, p * 2, p * 6, p * 2);
  // Eyebrows (subtle, sit just above the eyes)
  x.fillStyle = shade(STEVE_HAIR, 0.15);
  x.fillRect(p, p * 3 + 3, p * 2, 2);
  x.fillRect(p * 5, p * 3 + 3, p * 2, 2);
  // Left eye white (rows 4-5, cols 1-2)
  x.fillStyle = '#e8e8e8'; x.fillRect(p, p * 4, p * 2, p * 2);
  // Right eye white (rows 4-5, cols 5-6)
  x.fillRect(p * 5, p * 4, p * 2, p * 2);
  // Pupils
  x.fillStyle = '#1c1c1c';
  x.fillRect(p * 2, p * 4, p, p * 2);
  x.fillRect(p * 5, p * 4, p, p * 2);
  // Nose shadow
  x.fillStyle = shade(STEVE_SKIN, -0.18);
  x.fillRect(p * 3, p * 5, p * 2, p);
  // Mouth — softer shape: corners darker, center a touch lighter for a less flat line
  x.fillStyle = '#6b3219';
  x.fillRect(p * 2, p * 6, p, p);
  x.fillRect(p * 5, p * 6, p, p);
  x.fillRect(p * 3, p * 7, p * 2, p);
  x.fillStyle = shade('#6b3219', -0.2);
  x.fillRect(p * 3, p * 7 + p - 2, p * 2, 2);
  return c;
}
// HEAD sides (hair top half, skin bottom half)
function texSteveSide() {
  const c = makeCanvas(64), x = c.getContext('2d');
  x.fillStyle = STEVE_SKIN; x.fillRect(0, 0, 64, 64);
  x.fillStyle = STEVE_HAIR; x.fillRect(0, 0, 64, 34);
  // A couple of subtle strand lines so the hair reads less like a flat block
  x.fillStyle = shade(STEVE_HAIR, -0.15);
  x.fillRect(0, 30, 64, 4);
  x.fillStyle = shade(STEVE_HAIR, 0.1);
  x.fillRect(8, 0, 4, 30);
  x.fillRect(40, 0, 4, 30);
  return c;
}
// HEAD back (mostly hair, small skin at neck)
function texSteveBack() {
  const c = makeCanvas(64), x = c.getContext('2d');
  x.fillStyle = STEVE_HAIR; x.fillRect(0, 0, 64, 64);
  // Strand shading so the back of the hair isn't a single flat color
  x.fillStyle = shade(STEVE_HAIR, 0.12);
  x.fillRect(6, 2, 5, 38); x.fillRect(20, 2, 5, 38);
  x.fillRect(34, 2, 5, 38); x.fillRect(48, 2, 5, 38);
  x.fillStyle = shade(STEVE_HAIR, -0.15);
  x.fillRect(0, 36, 64, 4);
  x.fillStyle = STEVE_SKIN; x.fillRect(10, 42, 44, 22);
  return c;
}
// HEAD top (all hair)
function texSteveTop() {
  const c = makeCanvas(32), x = c.getContext('2d');
  x.fillStyle = STEVE_HAIR; x.fillRect(0, 0, 32, 32);
  // Radial-ish part lines from crown so the top reads as hair, not a flat cap
  x.fillStyle = shade(STEVE_HAIR, 0.12);
  x.fillRect(3, 1, 3, 30); x.fillRect(10, 1, 3, 30);
  x.fillRect(19, 1, 3, 30); x.fillRect(26, 1, 3, 30);
  x.fillStyle = shade(STEVE_HAIR, -0.15);
  x.fillRect(0, 0, 32, 2); x.fillRect(0, 30, 32, 2);
  return c;
}
// BODY — shirt with shading stripes
function texSteveShirt() {
  const c = makeCanvas(64), x = c.getContext('2d');
  x.fillStyle = STEVE_SHIRT; x.fillRect(0, 0, 64, 64);
  x.fillStyle = shade(STEVE_SHIRT, -0.12);
  x.fillRect(0, 0, 7, 64); x.fillRect(57, 0, 7, 64);
  x.fillStyle = shade(STEVE_SHIRT, -0.08); x.fillRect(0, 56, 64, 8);
  // Collar accent at the neckline
  x.fillStyle = shade(STEVE_SHIRT, -0.2);
  x.fillRect(0, 0, 64, 3);
  return c;
}
// ARM — sleeve with skin wrist strip
function texSteveArm() {
  const c = makeCanvas(64), x = c.getContext('2d');
  x.fillStyle = STEVE_SHIRT; x.fillRect(0, 0, 64, 64);
  x.fillStyle = STEVE_SKIN; x.fillRect(0, 52, 64, 12);
  x.fillStyle = shade(STEVE_SHIRT, -0.1); x.fillRect(0, 0, 64, 6);
  return c;
}
// LEG — pants with boot at bottom
function texSteveLeg() {
  const c = makeCanvas(64), x = c.getContext('2d');
  x.fillStyle = STEVE_PANTS; x.fillRect(0, 0, 64, 64);
  x.fillStyle = STEVE_BOOT; x.fillRect(0, 48, 64, 16);
  x.fillStyle = shade(STEVE_PANTS, -0.12);
  x.fillRect(0, 0, 7, 48); x.fillRect(57, 0, 7, 48);
  // Belt line at the waistband
  x.fillStyle = shade(STEVE_PANTS, -0.25);
  x.fillRect(0, 0, 64, 3);
  return c;
}

// Material arrays [+X, -X, +Y, -Y, +Z, -Z]
function makeHeadMats() {
  return [
    _faceTex(texSteveSide), _faceTex(texSteveSide),
    _faceTex(texSteveTop),  _solidMat(STEVE_SKIN),
    _faceTex(texSteveBack), _faceTex(texSteveFace),
  ];
}
function makeBodyMats() {
  return [
    _solidMat(shade(STEVE_SHIRT,-0.1)), _solidMat(shade(STEVE_SHIRT,-0.1)),
    _solidMat(shade(STEVE_SHIRT, 0.05)), _solidMat(shade(STEVE_SHIRT,-0.05)),
    _faceTex(texSteveShirt), _faceTex(texSteveShirt),
  ];
}
function makeArmMats() {
  return [
    _faceTex(texSteveArm), _faceTex(texSteveArm),
    _solidMat(shade(STEVE_SHIRT,0.05)), _solidMat(STEVE_SKIN),
    _faceTex(texSteveArm), _faceTex(texSteveArm),
  ];
}
function makeLegMats() {
  return [
    _faceTex(texSteveLeg), _faceTex(texSteveLeg),
    _solidMat(STEVE_PANTS), _solidMat(STEVE_BOOT),
    _faceTex(texSteveLeg), _faceTex(texSteveLeg),
  ];
}

// Builds an accurate Minecraft Steve humanoid.
// Proportions from the skin template (1px = PX world units):
//   Head 8x8x8 | Body 8x12x4 | Arms 4x12x4 | Legs 4x12x4
//   Y from feet: Legs 0-12px, Body 12-24px, Head 24-32px
// Limbs use pivot groups so rotation.x swings from the joint.
function buildPlayerModel() {
  const g = new THREE.Group();

  // HEAD — center at y=28px from feet
  const head = new THREE.Mesh(new THREE.BoxGeometry(8*PX, 8*PX, 8*PX), makeHeadMats());
  head.position.set(0, 28*PX, 0);
  g.add(head);

  // BODY — center at y=18px
  const body = new THREE.Mesh(new THREE.BoxGeometry(8*PX, 12*PX, 4*PX), makeBodyMats());
  body.position.set(0, 18*PX, 0);
  g.add(body);

  // ARMS — pivot at shoulder (y=24px), arm mesh hangs down
  const armL = new THREE.Group();
  armL.position.set(-6*PX, 24*PX, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(4*PX, 12*PX, 4*PX), makeArmMats());
  armLMesh.position.set(0, -6*PX, 0);
  armL.add(armLMesh);
  g.add(armL);

  const armR = new THREE.Group();
  armR.position.set(6*PX, 24*PX, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(4*PX, 12*PX, 4*PX), makeArmMats());
  armRMesh.position.set(0, -6*PX, 0);
  armR.add(armRMesh);
  g.add(armR);

  // LEGS — pivot at hip (y=12px), leg mesh hangs down
  const legL = new THREE.Group();
  legL.position.set(-2*PX, 12*PX, 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(4*PX, 12*PX, 4*PX), makeLegMats());
  legLMesh.position.set(0, -6*PX, 0);
  legL.add(legLMesh);
  g.add(legL);

  const legR = new THREE.Group();
  legR.position.set(2*PX, 12*PX, 0);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(4*PX, 12*PX, 4*PX), makeLegMats());
  legRMesh.position.set(0, -6*PX, 0);
  legR.add(legRMesh);
  g.add(legR);

  g.userData.parts = { head, body, armL, armR, legL, legR };

  // === Equipped armour overlay — pixel-art Minecraft-style shells over body parts ===
  const armourMeshes = [];
  if (typeof equippedArmor !== 'undefined') {
    const matOf = t => t ? t.split('_')[0] : null;
    const colors = mk => (typeof ARMOUR_PLATE_TEX !== 'undefined' && ARMOUR_PLATE_TEX[mk]) ? ARMOUR_PLATE_TEX[mk] : { base:'#ffffff', dark:'#aaaaaa', trim:'#dddddd' };
    const helmetMat = matOf(equippedArmor.helmet);
    if (helmetMat) {
      const c = colors(helmetMat);
      // Helmet is a thin shell just slightly larger than the head (cap + sides),
      // NOT a solid cube — leaves the face visible like real MC helmets.
      const helmet = new THREE.Mesh(new THREE.BoxGeometry(8.6*PX, 8.6*PX, 8.6*PX), makeArmorHelmetMats(c.base, c.dark, c.trim));
      helmet.position.set(0, 28*PX, 0);
      helmet.scale.set(1, 1, 1);
      g.add(helmet);
      armourMeshes.push(helmet);
    }
    const chestMat = matOf(equippedArmor.chestplate);
    if (chestMat) {
      const c = colors(chestMat);
      const chest = new THREE.Mesh(new THREE.BoxGeometry(8.6*PX, 12.6*PX, 4.6*PX), makeArmorPlateMats(c.base, c.dark, c.trim));
      chest.position.set(0, 18*PX, 0);
      g.add(chest);
      armourMeshes.push(chest);
      const padL = new THREE.Mesh(new THREE.BoxGeometry(4.4*PX,4*PX,4.4*PX), makeArmorPlateMats(c.base, c.dark, c.trim));
      padL.position.set(0,-2*PX,0); armL.add(padL); armourMeshes.push(padL);
      const padR = new THREE.Mesh(new THREE.BoxGeometry(4.4*PX,4*PX,4.4*PX), makeArmorPlateMats(c.base, c.dark, c.trim));
      padR.position.set(0,-2*PX,0); armR.add(padR); armourMeshes.push(padR);
    }
    const legMat = matOf(equippedArmor.leggings);
    if (legMat) {
      const c = colors(legMat);
      const legPadL = new THREE.Mesh(new THREE.BoxGeometry(4.4*PX,8*PX,4.4*PX), makeArmorLegMats(c.base, c.dark, c.trim));
      legPadL.position.set(0,-2*PX,0); legL.add(legPadL); armourMeshes.push(legPadL);
      const legPadR = new THREE.Mesh(new THREE.BoxGeometry(4.4*PX,8*PX,4.4*PX), makeArmorLegMats(c.base, c.dark, c.trim));
      legPadR.position.set(0,-2*PX,0); legR.add(legPadR); armourMeshes.push(legPadR);
    }
    const bootMat = matOf(equippedArmor.boots);
    if (bootMat) {
      const c = colors(bootMat);
      const bootL = new THREE.Mesh(new THREE.BoxGeometry(4.4*PX,4*PX,4.4*PX), makeArmorBootMats(c.base, c.dark, c.trim));
      bootL.position.set(0,-10*PX,0); legL.add(bootL); armourMeshes.push(bootL);
      const bootR = new THREE.Mesh(new THREE.BoxGeometry(4.4*PX,4*PX,4.4*PX), makeArmorBootMats(c.base, c.dark, c.trim));
      bootR.position.set(0,-10*PX,0); legR.add(bootR); armourMeshes.push(bootR);
    }
  }
  g.userData.armourMeshes = armourMeshes;

  return g;
}

// ---- Local player model for third-person view ----
let localPlayerModel = buildPlayerModel();
localPlayerModel.visible = false;
localPlayerModel.frustumCulled = false;
localPlayerModel.traverse(o => { o.frustumCulled = false; });
scene.add(localPlayerModel);
let localSwingPhase = 0, localSwingAmp = 0;

/* ---------- 17. Animation loop ---------- */

/* ===== Action Message (left side HUD) ===== */
let actionMsgTimer = null;
const actionMsgEl = document.getElementById('action-msg');
function showActionMessage(text, type = '') {
  actionMsgEl.textContent = text;
  actionMsgEl.className = 'show' + (type ? ' ' + type : '');
  clearTimeout(actionMsgTimer);
  actionMsgTimer = setTimeout(() => {
    actionMsgEl.classList.remove('show');
  }, 2500);
}

/* ===== Chat System ===== */
const chatLogEl   = document.getElementById('chat-log');
const chatInputRow= document.getElementById('chat-input-row');
const chatInputEl = document.getElementById('chat-input');
const chatHintEl  = document.getElementById('chat-hint');
let chatOpen = false;
let chatFadeTimers = [];

function addChatLine(text, cls = '') {
  const el = document.createElement('div');
  el.className = 'chat-line' + (cls ? ' ' + cls : '');
  el.textContent = text;
  chatLogEl.appendChild(el);
  // Keep max 40 lines
  while (chatLogEl.children.length > 40) chatLogEl.removeChild(chatLogEl.firstChild);
  // Auto-scroll
  chatLogEl.scrollTop = chatLogEl.scrollHeight;
  // Fade out after 8s (unless chat is open)
  const timer = setTimeout(() => {
    if (!chatOpen) el.classList.add('fade');
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1100);
  }, 8000);
  chatFadeTimers.push(timer);
}

function openChat(prefill = '') {
  if (chatOpen) return;
  chatOpen = true;
  chatInputRow.classList.add('open');
  chatHintEl.style.display = 'none';
  chatInputEl.value = prefill;
  chatInputEl.focus();
  // Pause game breaking
  mouseDown = false; stopBreaking();
  // Unlock pointer so user can type
  if (document.pointerLockElement) document.exitPointerLock();
  // Show all chat lines (remove fade)
  [...chatLogEl.children].forEach(c => c.classList.remove('fade'));
  // Highlight the chat button
  document.getElementById('top-chat').classList.add('is-open');
}

function closeChat() {
  if (!chatOpen) return;
  chatOpen = false;
  chatInputRow.classList.remove('open');
  chatInputEl.blur();
  document.getElementById('top-chat').classList.remove('is-open');
  // Re-show hint briefly
  if (locked || isMobile()) {
    chatHintEl.style.display = 'block';
    setTimeout(() => { chatHintEl.style.display = 'none'; }, 3000);
  }
}

async function sendChat() {
  const raw = chatInputEl.value.trim();
  chatInputEl.value = '';
  closeChat();
  if (!raw) return;

  // Commands
  if (raw.startsWith('/')) {
    const parts = raw.slice(1).split(/\s+/);
    const cmd = parts[0].toLowerCase();
    if (cmd === 'help') {
      addChatLine('=== Commands ===', 'system');
      addChatLine('/fly — toggle fly mode', 'info');
      addChatLine('/tp <x> <y> <z> — teleport', 'info');
      addChatLine('/give <block> — add block to hotbar', 'info');
      addChatLine('/kill — respawn', 'info');
      addChatLine('/gamemode <survival|creative> — switch mode', 'info');
      addChatLine('/clear — clear chat', 'info');
      addChatLine('/pos — show position', 'info');
      addChatLine('/daytime lock — lock to daytime (no night)', 'info');
      addChatLine('/daytime unlock — restore day/night cycle', 'info');
      addChatLine('/set daytime — snap to day, keep cycling', 'info');
      addChatLine('/set nighttime — snap to night, keep cycling', 'info');
      addChatLine('/turn on multiplayer — host a game, get a code', 'info');
      addChatLine('/join <code> — join a multiplayer game', 'info');
      addChatLine('/turn off multiplayer — leave/stop multiplayer', 'info');

    } else if (cmd === 'turn' && (parts[1] || '').toLowerCase() === 'on' && (parts[2] || '').toLowerCase() === 'multiplayer') {
      addChatLine('Starting multiplayer...', 'system');
      mpHostSession().then(code => {
        if (code) addChatLine(`✔ Multiplayer ON — Your code: ${code}`, 'system');
      });
    } else if (cmd === 'turn' && (parts[1] || '').toLowerCase() === 'off' && (parts[2] || '').toLowerCase() === 'multiplayer') {
      mpTeardown().then(() => addChatLine('Multiplayer OFF.', 'system'));
    } else if (cmd === 'join') {
      const codeArg = parts[1];
      if (!codeArg) { addChatLine('Usage: /join <code>', 'error'); }
      else {
        addChatLine(`Joining ${codeArg.toUpperCase()}...`, 'system');
        mpJoinSession(codeArg).then(res => { if (res) addChatLine(`✔ Joined room ${MP.code}`, 'system'); });
      }

    } else if (cmd === 'fly') {
      player.flying = !player.flying;
      document.getElementById('m-fly-down').classList.toggle('hidden', !player.flying);
      addChatLine(player.flying ? '✈ Fly mode ON' : '⬇ Fly mode OFF', 'system');
    } else if (cmd === 'tp') {
      const tx = parseFloat(parts[1]), ty = parseFloat(parts[2]), tz = parseFloat(parts[3]);
      if (isNaN(tx) || isNaN(ty) || isNaN(tz)) {
        addChatLine('Usage: /tp <x> <y> <z>', 'error');
      } else {
        player.pos.set(tx, ty + player.height, tz);
        player.vel.set(0,0,0);
        addChatLine(`Teleported to ${tx} ${ty} ${tz}`, 'system');
      }
    } else if (cmd === 'give') {
      const blockName = parts[1] ? parts[1].toLowerCase() : '';
      if (!blockName || !BLOCKS[blockName]) {
        addChatLine(`Unknown block. Valid: ${Object.keys(BLOCKS).join(', ')}`, 'error');
      } else if (blockName === 'bedrock' || blockName === 'water') {
        addChatLine('Cannot give that block.', 'error');
      } else {
        if (!HOTBAR.includes(blockName)) {
          HOTBAR.push(blockName);
          // Add slot to hotbar UI
          const i = HOTBAR.length - 1;
          const slot = document.createElement('div');
          slot.className = 'slot'; slot.dataset.i = i;
          const icon = document.createElement('canvas'); icon.className='icon'; icon.width=icon.height=64;
          drawBlockIcon(icon.getContext('2d'), 64, blockName);
          slot.appendChild(icon);
          slot.addEventListener('click', () => selectSlot(i));
          hotbarEl.appendChild(slot);
        }
        addChatLine(`Given: ${BLOCKS[blockName].name}`, 'system');
      }
    } else if (cmd === 'kill') {
      damagePlayer(player.maxHealth, 'was killed');
    } else if (cmd === 'gamemode' || cmd === 'gm') {
      const sub = (parts[1] || '').toLowerCase();
      const modeMap = { survival: 'survival', s: 'survival', '0': 'survival', creative: 'creative', c: 'creative', '1': 'creative' };
      const newMode = modeMap[sub];
      if (!newMode) {
        addChatLine('Usage: /gamemode <survival|creative>', 'error');
      } else if (newMode === currentGameMode) {
        addChatLine(`Already in ${newMode} mode.`, 'info');
      } else {
        currentGameMode = newMode;
        applyGameMode(newMode);
        if (newMode === 'survival') {
          player.health = player.maxHealth;
          player.hunger = player.maxHunger;
          updateHeartIcons(); updateHungerIcons();
        }
        addChatLine(`Game mode set to ${newMode}.`, 'system');
      }
    } else if (cmd === 'clear') {
      while (chatLogEl.firstChild) chatLogEl.removeChild(chatLogEl.firstChild);
    } else if (cmd === 'pos') {
      const px = player.pos.x.toFixed(1), py = (player.pos.y - player.height).toFixed(1), pz = player.pos.z.toFixed(1);
      addChatLine(`Position: ${px}, ${py}, ${pz}`, 'info');

    // ---- Daytime commands ----
    } else if (cmd === 'daytime') {
      const sub = (parts[1] || '').toLowerCase();
      if (sub === 'lock') {
        dayLocked = true;
        dayTime = 0.25; // snap to noon
        addChatLine('☀ Daytime locked — night disabled.', 'system');
      } else if (sub === 'unlock') {
        dayLocked = false;
        addChatLine('🌙 Day/night cycle restored.', 'system');
      } else {
        addChatLine('Usage: /daytime lock  |  /daytime unlock', 'error');
      }

    // ---- Set time commands ----
    } else if (cmd === 'set') {
      const sub = (parts[1] || '').toLowerCase();
      if (sub === 'daytime' || sub === 'day') {
        dayTime = 0.25; // snap to noon
        addChatLine('☀ Set to daytime.', 'system');
      } else if (sub === 'nighttime' || sub === 'night') {
        dayTime = 0.75; // snap to midnight
        addChatLine('🌙 Set to nighttime.', 'system');
      } else {
        addChatLine('Usage: /set daytime  |  /set nighttime', 'error');
      }

    } else {
      addChatLine(`Unknown command: /${cmd}  — type /help`, 'error');
    }
    return;
  }

  // Regular chat message
  addChatLine(`<Player> ${raw}`);
}

chatInputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
  if (e.key === 'Escape') { e.preventDefault(); chatInputEl.value = ''; closeChat(); }
  e.stopPropagation(); // prevent game from getting keystrokes
});

// Open chat with T key (only when game is active/locked)
document.addEventListener('keydown', e => {
  if (chatOpen) return;
  if (!locked && !isMobile()) return;
  if (e.key === 't' || e.key === 'T') { e.preventDefault(); openChat(); }
  if (e.key === '/') { e.preventDefault(); openChat('/'); }
});

// Top bar buttons
/* ---------- In-game Pause Menu ---------- */
const pauseMenu = document.getElementById('pause-menu');
let pauseOpen = false;

function openPauseMenu() {
  pauseMenu.classList.remove('hidden');
  pauseOpen = true;
  // sync pause settings sliders to current values
  document.getElementById('p-fov-slider').value = settings.fov;
  document.getElementById('p-fov-val').textContent = settings.fov + '°';
  document.getElementById('p-mouse-sens-slider').value = settings.mouseSens;
  document.getElementById('p-mouse-sens-val').textContent = settings.mouseSens;
  document.getElementById('p-touch-sens-slider').value = settings.touchSens;
  document.getElementById('p-touch-sens-val').textContent = settings.touchSens;
  document.getElementById('p-fog-slider').value = settings.fogDist;
  document.getElementById('p-fog-val').textContent = settings.fogDist;
  ['p-cam-first','p-cam-third'].forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById(settings.cameraMode === 'third' ? 'p-cam-third' : 'p-cam-first').classList.add('active');
  ['p-gfx-fast','p-gfx-fancy'].forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById(settings.graphics === 'fast' ? 'p-gfx-fast' : 'p-gfx-fancy').classList.add('active');
  ['p-fps-on','p-fps-off'].forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById(settings.showFps ? 'p-fps-on' : 'p-fps-off').classList.add('active');
  hidePauseSettings();
}
function closePauseMenu() {
  pauseMenu.classList.add('hidden');
  pauseOpen = false;
  hidePauseSettings();
}
function showPauseSettings() {
  document.getElementById('pause-settings-panel').classList.add('vis');
  document.getElementById('pause-settings-btn').textContent = 'BACK';
  document.getElementById('pause-resume-btn').classList.add('hide-btn');
}
function hidePauseSettings() {
  document.getElementById('pause-settings-panel').classList.remove('vis');
  document.getElementById('pause-settings-btn').textContent = 'SETTINGS';
  document.getElementById('pause-resume-btn').classList.remove('hide-btn');
}

document.getElementById('pause-resume-btn').addEventListener('click', () => {
  closePauseMenu();
  if (!isMobile()) canvas.requestPointerLock();
});
document.getElementById('pause-settings-btn').addEventListener('click', () => {
  if (document.getElementById('pause-settings-panel').classList.contains('vis')) hidePauseSettings();
  else showPauseSettings();
});
document.getElementById('pause-quit-btn').addEventListener('click', () => {
  savePlayerProgress();
  closePauseMenu();
  spawnPlayer(); player.vel.set(0,0,0); player.fallStart = null;
  player.health = player.maxHealth; player.hunger = player.maxHunger;
  updateHeartIcons(); updateHungerIcons();
  showPanel('menu-main'); setTitleVisible(true); showOverlay();
});

// Save current player position + (survival) inventory to localStorage.
// Called on quit, periodically during play, on death, and before unload —
// so progress in survival persists the same way it already did in creative.
function savePlayerProgress() {
  if (!currentSingleplayerWorldId) return;
  try {
    localStorage.setItem('craft3d_pos_' + currentSingleplayerWorldId,
      JSON.stringify({ x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw, pitch: player.pitch }));
  } catch(e) {}
  if (currentGameMode === 'survival') {
    try {
      localStorage.setItem('craft3d_inv_' + currentSingleplayerWorldId,
        JSON.stringify({ hotbar: [...HOTBAR], counts: {...survivalCounts} }));
    } catch(e) {}
  }
}
// Periodic autosave every 5s while a world is active.
setInterval(() => {
  if (currentSingleplayerWorldId && overlay.classList.contains('hidden')) savePlayerProgress();
}, 5000);
// Save on tab close / refresh too.
window.addEventListener('beforeunload', () => { savePlayerProgress(); });

// Pause settings sliders (mirror the main settings panel behaviour)
document.getElementById('p-fov-slider').addEventListener('input', e => {
  settings.fov = parseInt(e.target.value);
  document.getElementById('p-fov-val').textContent = settings.fov + '°';
  applyFov(); saveSettings();
});
document.getElementById('p-mouse-sens-slider').addEventListener('input', e => {
  settings.mouseSens = parseInt(e.target.value);
  document.getElementById('p-mouse-sens-val').textContent = settings.mouseSens;
  saveSettings();
});
document.getElementById('p-touch-sens-slider').addEventListener('input', e => {
  settings.touchSens = parseInt(e.target.value);
  document.getElementById('p-touch-sens-val').textContent = settings.touchSens;
  saveSettings();
});
document.getElementById('p-fog-slider').addEventListener('input', e => {
  settings.fogDist = parseInt(e.target.value);
  document.getElementById('p-fog-val').textContent = settings.fogDist;
  applyFog(); saveSettings();
});
document.getElementById('p-cam-first').addEventListener('click', () => {
  settings.cameraMode = 'first';
  document.getElementById('p-cam-first').classList.add('active');
  document.getElementById('p-cam-third').classList.remove('active');
  saveSettings();
});
document.getElementById('p-cam-third').addEventListener('click', () => {
  settings.cameraMode = 'third';
  document.getElementById('p-cam-third').classList.add('active');
  document.getElementById('p-cam-first').classList.remove('active');
  saveSettings();
});
document.getElementById('p-gfx-fast').addEventListener('click', () => {
  settings.graphics = 'fast';
  document.getElementById('p-gfx-fast').classList.add('active');
  document.getElementById('p-gfx-fancy').classList.remove('active');
  applyGraphics(); saveSettings();
});
document.getElementById('p-gfx-fancy').addEventListener('click', () => {
  settings.graphics = 'fancy';
  document.getElementById('p-gfx-fancy').classList.add('active');
  document.getElementById('p-gfx-fast').classList.remove('active');
  applyGraphics(); saveSettings();
});
document.getElementById('p-fps-on').addEventListener('click', () => {
  settings.showFps = true;
  document.getElementById('p-fps-on').classList.add('active');
  document.getElementById('p-fps-off').classList.remove('active');
  applyFpsCounter(); saveSettings();
});
document.getElementById('p-fps-off').addEventListener('click', () => {
  settings.showFps = false;
  document.getElementById('p-fps-off').classList.add('active');
  document.getElementById('p-fps-on').classList.remove('active');
  applyFpsCounter(); saveSettings();
});

document.getElementById('top-pause').addEventListener('click', () => {
  if (chatOpen) closeChat();
  if (pauseOpen) { closePauseMenu(); if (!isMobile()) canvas.requestPointerLock(); }
  else openPauseMenu();
});
document.getElementById('top-chat').addEventListener('click', () => {
  if (chatOpen) closeChat(); else openChat();
});

// Show chat hint after game starts
function showChatHint() {
  chatHintEl.style.display = 'block';
  setTimeout(() => { chatHintEl.style.display = 'none'; }, 5000);
}

// Welcome message on world load
setTimeout(() => {
  addChatLine('Welcome to Craft3D! Press T to chat or /help for commands.', 'system');
}, 1500);


let last = performance.now();
let _lastGrassRebuild = 0;
let fpsFrames = 0, fpsAccum = 0, fpsDisplay = 0;
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.1) dt = 0.1;

  // Generate/unload terrain chunks around the player as they move.
  streamChunksAroundPlayer();

  // Multiplayer: interpolate remote players + broadcast our own position.
  if (MP.active) {
    mpUpdatePeers(dt);
    mpBroadcastPosition();
  }

  // Flush deferred chunk rebuilds (set by block place/break / TNT / world load,
  // and now also by chunk streaming). Budgeted per-frame so a burst of newly
  // streamed-in chunks doesn't all mesh-rebuild in the same frame.
  if (meshDirty) {
    const loadingBudget = (!overlay.classList.contains('hidden')) ? MESH_REBUILDS_PER_FRAME * 6 : MESH_REBUILDS_PER_FRAME;
    flushDirtyChunksBudgeted(loadingBudget);
  }
  // Grass tufts re-scan the whole generated world, which gets more expensive
  // the more you've explored — throttle it instead of rebuilding on every
  // single chunk that streams in.
  if (grassDirty && now - _lastGrassRebuild > 400) {
    grassDirty = false;
    _lastGrassRebuild = now;
    rebuildGrassTufts();
  }

  // FPS counter
  fpsFrames++;
  fpsAccum += dt;
  if (fpsAccum >= 0.5) {
    fpsDisplay = Math.round(fpsFrames / fpsAccum);
    fpsFrames = 0; fpsAccum = 0;
    const el = document.getElementById('fps-counter');
    if (!el.classList.contains('hidden')) el.textContent = fpsDisplay + ' FPS';
  }

  // Spin world slowly while main menu is visible (Minecraft title screen effect)
  if (!overlay.classList.contains('hidden')) {
    player.yaw += dt * 0.18; // ~10°/sec slow pan
    const menuEyeY = player.pos.y + player.eye + 16; // higher vantage for a skyline/sun view
    const menuPitch = -0.30; // look up a bit more to frame the sky
    const dir = new THREE.Vector3(
      -Math.sin(player.yaw) * Math.cos(menuPitch),
       Math.sin(menuPitch),
      -Math.cos(player.yaw) * Math.cos(menuPitch)
    );
    camera.position.set(player.pos.x, menuEyeY, player.pos.z);
    camera.lookAt(camera.position.clone().add(dir));
    handContainer.visible = false;
  }

  // only update physics if locked or mobile AND not in menu
  const inMenu = !overlay.classList.contains('hidden');
  const active = !inMenu && (locked || isMobile());
  if (active) {
    moveAndCollide(dt);
    updateCamera(dt);
    updateHighlight();
    tickBreaking(dt); // advance hold-to-break crack animation
    tickDrops(dt);       // animate & collect block drops
    tickCow(dt);         // cow AI + animations
    tickZombies(dt);     // zombie spawn/AI/attacks + sleep cooldown
    tickBoat(dt);        // boat riding + idle rock
  }
  // Furnaces tick always (even when paused / not locked) so smelting continues
  // while the inventory panel is open — exactly like Minecraft.
  if (typeof tickFurnaces === 'function') tickFurnaces(dt);

  // Day / night cycle — sky, fog, sun/moon lighting
  updateDayCycle(dt);

  // water texture scroll + opacity pulse (set on the material, not the texture)
  T.water.offset.x = (now * 0.00008) % 1;
  T.water.offset.y = (now * 0.00005) % 1;
  // Animate the ocean floor's cloned water texture too.
  floorTex.offset.x = (now * 0.00008) % 1;
  floorTex.offset.y = (now * 0.00005) % 1;
  BLOCKS.water.mats[0].opacity = 0.65 + Math.sin(now * 0.001) * 0.08;

  // Hand / held-block overlay animation: swing on actions, idle bob otherwise.
  if (eatT > 0) {
    eatT = Math.max(0, eatT - dt);
    // 4 rapid bobs over 1.6s — like Minecraft chewing motion
    const prog = 1 - eatT / 1.6;
    const bob = Math.abs(Math.sin(prog * Math.PI * 4)) * 0.22;
    const sway = Math.sin(prog * Math.PI * 4) * 0.08;
    handContainer.rotation.x = -0.35 + bob * 1.4;
    handContainer.rotation.z =  0.05 + sway;
    handContainer.position.y = -0.50 + bob * 0.18;
    handContainer.position.x =  0.65 - bob * 0.10;
    handContainer.position.z = -1.0  + bob * 0.25; // lunge toward face
  } else if (swingT > 0) {
    swingT = Math.max(0, swingT - dt * 6);
    const s = Math.sin((1 - swingT) * Math.PI);
    handContainer.rotation.x = -0.35 - s * 0.75;
    handContainer.rotation.z = 0.05 + s * 0.18;
    handContainer.position.y = -0.50 - s * 0.10;
    handContainer.position.x = 0.65 + s * 0.04;
    handContainer.position.z = -1.0;
  } else {
    const bobY   = active ? Math.sin(now * 0.0030) * 0.020 : 0;
    const bobX   = active ? Math.sin(now * 0.0060) * 0.010 : 0;
    const bobRot = active ? Math.sin(now * 0.0030) * 0.018 : 0;
    handContainer.rotation.x = -0.35 + bobRot * 0.4;
    handContainer.rotation.z =  0.05 + bobRot;
    handContainer.position.y = -0.50 + bobY;
    handContainer.position.x =  0.65 + bobX;
    handContainer.position.z = -1.0;
  }

  // Render main scene, then hand overlay on top (clear depth in between
  // so the hand is never occluded by world geometry).
  renderer.autoClear = false;
  renderer.clear();
  renderer.render(scene, camera);
  renderer.clearDepth();
  renderer.render(handScene, handCamera);
}
/* ========== SIGN SYSTEM ========== */
const signObjects = new Map();  // key(x,y,z) → THREE.Group
const signTexts   = new Map();  // key(x,y,z) → string[4]
const signFacings = new Map();  // key(x,y,z) → yaw

// Oak sign entity PNG — 64×32 px
// Minecraft entity UV box formula for offset (tx,ty), box (w,h,d):
//   Top:    (tx+d,     ty),     w×d
//   Bottom: (tx+d+w,   ty),     w×d
//   Right:  (tx,       ty+d),   d×h
//   Front:  (tx+d,     ty+d),   w×h
//   Left:   (tx+d+w,   ty+d),   d×h
//   Back:   (tx+2d+w,  ty+d),   w×h
//
// Board (tx=0,ty=0, w=24,h=12,d=2):
//   Top=(2,0,24,2)  Bot=(26,0,24,2)
//   Right=(0,2,2,12)  Front=(2,2,24,12)  Left=(26,2,2,12)  Back=(28,2,24,12)
// Post  (tx=0,ty=16, w=2,h=14,d=2):
//   Top=(2,16,2,2)  Bot=(4,16,2,2)
//   Right=(0,18,2,14)  Front=(2,18,2,14)  Left=(4,18,2,14)  Back=(6,18,2,14)

// === Procedural oak sign entity texture (64x32 canvas, no CDN fetch) ===
// Matches the vanilla sign.png UV layout so the existing cropSignTex()
// cropping logic works unchanged:
//   Board (tx=0,ty=0, w=24,h=12, d=2):
//     Top=(2,0,24,2)   Bot=(26,0,24,2)
//     Right=(0,2,2,12)  Front=(2,2,24,12)  Left=(26,2,2,12)  Back=(28,2,24,12)
//   Post  (tx=0,ty=16, w=2,h=14, d=2):
//     Top=(2,16,2,2)   Bot=(4,16,2,2)
//     Right=(0,18,2,14)  Front=(2,18,2,14)  Left=(4,18,2,14)  Back=(6,18,2,14)
function makeSignTextureCanvas() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 32);

  const rng = mulberry32(0x516C);
  const fillRect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const noise = (x, y, w, h, count, colors) => {
    for (let i = 0; i < count; i++) {
      const nx = x + ((rng() * w) | 0), ny = y + ((rng() * h) | 0);
      ctx.fillStyle = colors[(rng() * colors.length) | 0];
      ctx.fillRect(nx, ny, 1, 1);
    }
  };

  // Oak palette
  const OAK       = '#a68151';
  const OAK_DK    = '#6b4f2a';
  const OAK_LT    = '#b89868';
  const OAK_DARK  = '#5a3f20';
  const OAK_GRAIN = '#8a6e44';

  // ===== BOARD (occupies UV 0..52, 0..14) =====
  // Top edge (2,0,24,2) — top of board
  fillRect(2, 0, 24, 2, OAK);
  noise(2, 0, 24, 2, 12, [OAK_DK, OAK_LT]);
  fillRect(2, 0, 24, 1, OAK_LT);  // top highlight
  // Bottom edge (26,0,24,2) — bottom of board
  fillRect(26, 0, 24, 2, OAK);
  noise(26, 0, 24, 2, 12, [OAK_DK, OAK_LT]);
  fillRect(26, 1, 24, 1, OAK_DARK);  // bottom shadow

  // Right side (0,2,2,12) — board edge
  fillRect(0, 2, 2, 12, OAK);
  noise(0, 2, 2, 12, 8, [OAK_DK, OAK_LT]);
  // Front face (2,2,24,12) — main board face (where text goes)
  fillRect(2, 2, 24, 12, OAK);
  noise(2, 2, 24, 12, 40, [OAK_DK, OAK_LT, OAK_GRAIN]);
  // Horizontal grain lines
  fillRect(2, 5, 24, 1, OAK_DK);
  fillRect(2, 9, 24, 1, OAK_DK);
  // Top edge highlight, bottom edge shadow on front face
  fillRect(2, 2, 24, 1, OAK_LT);
  fillRect(2, 13, 24, 1, OAK_DARK);
  // Left side (26,2,2,12)
  fillRect(26, 2, 2, 12, OAK);
  noise(26, 2, 2, 12, 8, [OAK_DK, OAK_LT]);
  // Back face (28,2,24,12) — same as front but reversed grain
  fillRect(28, 2, 24, 12, OAK);
  noise(28, 2, 24, 12, 40, [OAK_DK, OAK_LT, OAK_GRAIN]);
  fillRect(28, 5, 24, 1, OAK_DK);
  fillRect(28, 9, 24, 1, OAK_DK);
  fillRect(28, 2, 24, 1, OAK_LT);
  fillRect(28, 13, 24, 1, OAK_DARK);

  // ===== POST (occupies UV 0..8, 16..32) =====
  // Top of post (2,16,2,2)
  fillRect(2, 16, 2, 2, OAK);
  noise(2, 16, 2, 2, 3, [OAK_DK, OAK_LT]);
  fillRect(2, 16, 2, 1, OAK_LT);  // top highlight
  // Bottom of post (4,16,2,2) — bottom end (cut end, slightly darker)
  fillRect(4, 16, 2, 2, OAK_DK);
  noise(4, 16, 2, 2, 3, [OAK_DARK, OAK]);
  // Right side (0,18,2,14)
  fillRect(0, 18, 2, 14, OAK);
  noise(0, 18, 2, 14, 8, [OAK_DK, OAK_LT]);
  // Front (2,18,2,14)
  fillRect(2, 18, 2, 14, OAK);
  noise(2, 18, 2, 14, 10, [OAK_DK, OAK_LT, OAK_GRAIN]);
  fillRect(2, 18, 1, 14, OAK_LT);  // left edge highlight
  // Left (4,18,2,14)
  fillRect(4, 18, 2, 14, OAK);
  noise(4, 18, 2, 14, 8, [OAK_DK, OAK_LT]);
  // Back (6,18,2,14)
  fillRect(6, 18, 2, 14, OAK);
  noise(6, 18, 2, 14, 10, [OAK_DK, OAK_LT, OAK_GRAIN]);

  return c;
}

// Procedural oak sign texture — generated once, synchronously, at script load.
const signPngCanvas = makeSignTextureCanvas();
const signPngImg = signPngCanvas;  // alias for compatibility (drawImage accepts canvas)
let signPngLoaded = true;  // always true — canvas is ready immediately

// No CDN fetch, no onload handler. The sign meshes will be rebuilt lazily
// when first placed (or when the next sign-edit happens) and will use the
// procedural canvas via cropSignTex() below.

// Crop a region from the procedural sign canvas into a CanvasTexture (NearestFilter)
// sx,sy = source top-left in canvas; sw,sh = source size; dw,dh = dest canvas size
function cropSignTex(sx, sy, sw, sh, dw, dh) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, dw); c.height = Math.max(1, dh);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (signPngLoaded && sw > 0 && sh > 0) {
    ctx.drawImage(signPngCanvas, sx, sy, sw, sh, 0, 0, dw, dh);
  } else {
    // Fallback oak plank color
    ctx.fillStyle = '#c09050'; ctx.fillRect(0, 0, dw, dh);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  return { tex: t, canvas: c };
}

// Build the front-face canvas: PNG crop + text overlay
function makeFrontFaceAsset(lines) {
  const dw = 192, dh = 96; // high-res for crisp text
  const c = document.createElement('canvas');
  c.width = dw; c.height = dh;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  // Background from PNG front face region (2,2,24,12)
  if (signPngLoaded) {
    ctx.drawImage(signPngImg, 2, 2, 24, 12, 0, 0, dw, dh);
  } else {
    ctx.fillStyle = '#c09050'; ctx.fillRect(0, 0, dw, dh);
    ctx.fillStyle = '#a07040';
    for (let py = 16; py < dh; py += 16) ctx.fillRect(0, py, dw, 2);
  }
  // Text overlay (4 lines)
  const fSize = 14;
  ctx.font = `bold ${fSize}px monospace`;
  ctx.textAlign = 'center';
  const lineH = 22;
  const startY = 18;
  (lines || []).forEach((line, i) => {
    if (!line) return;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(line, dw/2+1, startY + i*lineH + 1, dw - 10);
    ctx.fillStyle = '#1a0800';
    ctx.fillText(line, dw/2, startY + i*lineH, dw - 10);
  });
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  return { canvas: c, tex: t };
}

// Preview for the editor UI — same draw logic but on the preview canvas
function drawSignPreview(lines) {
  const cv = document.getElementById('sign-preview-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  ctx.clearRect(0,0,W,H);
  ctx.imageSmoothingEnabled = false;
  if (signPngLoaded) {
    ctx.drawImage(signPngImg, 2, 2, 24, 12, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#c09050'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#a07040';
    for (let py=H/5;py<H;py+=H/5) ctx.fillRect(0,py,W,1);
  }
  const fSize = Math.round(H / 6);
  ctx.font = `bold ${fSize}px monospace`;
  ctx.textAlign = 'center';
  const lineH = Math.round(H / 4.5);
  const startY = Math.round(H * 0.18) + fSize;
  (lines || []).forEach((line, i) => {
    if (!line) return;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(line, W/2+1, startY+i*lineH+1, W-8);
    ctx.fillStyle = '#1a0800';
    ctx.fillText(line, W/2, startY+i*lineH, W-8);
  });
}

// Build or rebuild a sign mesh using per-face PNG crops
function buildSignMesh(x, y, z) {
  const k = key(x, y, z);
  removeSignMesh(x, y, z);

  const facing = signFacings.get(k) || 0;
  const lines  = signTexts.get(k)   || ['','','',''];

  // --- Board materials (Three.js face order: +X,-X,+Y,-Y,+Z,-Z) ---
  // With rotation.y = PI-facing, the -Z local face = front (toward placer)
  // Minecraft UV board (tx=0,ty=0, w=24,h=12, d=2):
  const frontAsset = makeFrontFaceAsset(lines);                // -Z (front)
  const boardMats = [
    new THREE.MeshLambertMaterial({ map: cropSignTex(26, 2,  2, 12, 16, 96).tex }),  // +X right
    new THREE.MeshLambertMaterial({ map: cropSignTex( 0, 2,  2, 12, 16, 96).tex }),  // -X left
    new THREE.MeshLambertMaterial({ map: cropSignTex( 2, 0, 24,  2,192, 16).tex }),  // +Y top
    new THREE.MeshLambertMaterial({ map: cropSignTex(26, 0, 24,  2,192, 16).tex }),  // -Y bottom
    new THREE.MeshLambertMaterial({ map: cropSignTex(28, 2, 24, 12,192, 96).tex }),  // +Z back
    new THREE.MeshLambertMaterial({ map: frontAsset.tex }),                           // -Z front
  ];
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.08), boardMats);
  board.position.set(0, 0.68, 0);

  // --- Post materials (tx=0,ty=16, w=2,h=14, d=2) ---
  const postMats = [
    new THREE.MeshLambertMaterial({ map: cropSignTex( 4, 18, 2, 14, 16,112).tex }), // +X right
    new THREE.MeshLambertMaterial({ map: cropSignTex( 0, 18, 2, 14, 16,112).tex }), // -X left
    new THREE.MeshLambertMaterial({ map: cropSignTex( 2, 16, 2,  2, 16, 16).tex }), // +Y top
    new THREE.MeshLambertMaterial({ map: cropSignTex( 4, 16, 2,  2, 16, 16).tex }), // -Y bottom
    new THREE.MeshLambertMaterial({ map: cropSignTex( 6, 18, 2, 14, 16,112).tex }), // +Z back
    new THREE.MeshLambertMaterial({ map: cropSignTex( 2, 18, 2, 14, 16,112).tex }), // -Z front
  ];
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.09), postMats);
  post.position.set(0, 0.36, 0);

  const g = new THREE.Group();
  g.add(board); g.add(post);
  g.position.set(x + 0.5, y, z + 0.5);
  g.rotation.y = Math.PI - facing;

  g.userData = { signKey: k, frontAsset };
  scene.add(g);
  signObjects.set(k, g);
}

function removeSignMesh(x, y, z) {
  const k = key(x, y, z);
  const g = signObjects.get(k);
  if (!g) return;
  scene.remove(g);
  g.traverse(m => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => {
      if (mt.map) mt.map.dispose();
      mt.dispose();
    });
  });
  signObjects.delete(k);
}

// ===== TORCH SYSTEM =====
const torchObjects = new Map(); // key -> { group: THREE.Group, light: THREE.PointLight }

// Shared torch material (MeshBasicMaterial so it's always bright regardless of lighting)
const _torchMat = new THREE.MeshBasicMaterial({
  map: T.torch,
  transparent: true,
  alphaTest: 0.1,
  side: THREE.DoubleSide,
});

function buildTorchMesh(x, y, z) {
  const k = key(x, y, z);
  removeTorchMesh(x, y, z);

  // Cross-sprite: two planes at ±45° like Minecraft's torch model
  const W = 0.5, H = 0.9;
  const geo1 = new THREE.PlaneGeometry(W, H);
  const geo2 = new THREE.PlaneGeometry(W, H);
  const m1 = new THREE.Mesh(geo1, _torchMat);
  const m2 = new THREE.Mesh(geo2, _torchMat);
  m1.rotation.y = Math.PI / 4;
  m2.rotation.y = -Math.PI / 4;

  const g = new THREE.Group();
  g.add(m1);
  g.add(m2);
  // Center cross vertically: bottom at y, top at y+H, pivot at y+H/2
  g.position.set(x + 0.5, y + H / 2, z + 0.5);
  scene.add(g);

  // Warm orange-yellow point light — flame tip is near the top of the torch
  const light = new THREE.PointLight(0xffaa33, 1.8, 12);
  light.position.set(x + 0.5, y + H + 0.1, z + 0.5);
  scene.add(light);

  torchObjects.set(k, { group: g, light });
}

function removeTorchMesh(x, y, z) {
  const k = key(x, y, z);
  const entry = torchObjects.get(k);
  if (!entry) return;
  scene.remove(entry.group);
  scene.remove(entry.light);
  entry.light.dispose();
  torchObjects.delete(k);
}

function rebuildAllTorchMeshes() {
  // Remove all existing
  for (const entry of torchObjects.values()) {
    scene.remove(entry.group);
    scene.remove(entry.light);
    entry.light.dispose();
  }
  torchObjects.clear();
  // Re-create from world state
  for (const [k, type] of blocks.entries()) {
    if (type !== 'torch') continue;
    const [x, y, z] = k.split(',').map(Number);
    buildTorchMesh(x, y, z);
  }
}
// ===== END TORCH SYSTEM =====

// ===== LADDER SYSTEM =====
const ladderObjects = new Map(); // key -> THREE.Group
const ladderFacings = new Map(); // key -> player.yaw (number)

function buildLadderMesh(x, y, z) {
  const k = key(x, y, z);
  removeLadderMesh(x, y, z);
  const facing = ladderFacings.get(k) || 0;

  // Flat quad filling the full block face, offset to sit on the -Z local face
  const geo = new THREE.PlaneGeometry(1.0, 1.0);
  const lMat = new THREE.MeshLambertMaterial({
    map: T.ladder,
    transparent: true,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
  });
  const plane = new THREE.Mesh(geo, lMat);
  plane.position.z = -0.499; // sits at front face of block

  const g = new THREE.Group();
  g.add(plane);
  // Center in the block; rotate same as sign (front faces toward where player stood)
  g.position.set(x + 0.5, y + 0.5, z + 0.5);
  g.rotation.y = Math.PI - facing;

  scene.add(g);
  ladderObjects.set(k, g);
}

function removeLadderMesh(x, y, z) {
  const k = key(x, y, z);
  const g = ladderObjects.get(k);
  if (!g) return;
  scene.remove(g);
  g.traverse(m => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => {
      if (mt.map) mt.map.dispose();
      mt.dispose();
    });
  });
  ladderObjects.delete(k);
}

function rebuildAllLadderMeshes() {
  for (const [k] of [...ladderObjects]) {
    const [lx, ly, lz] = k.split(',').map(Number);
    removeLadderMesh(lx, ly, lz);
  }
  for (const [k, type] of blocks.entries()) {
    if (type !== 'ladder') continue;
    const [lx, ly, lz] = k.split(',').map(Number);
    buildLadderMesh(lx, ly, lz);
  }
}

function saveLadderData() {
  if (!currentSingleplayerWorldId) return;
  localStorage.setItem('craft3d_ladders_' + currentSingleplayerWorldId,
    JSON.stringify({ facings: [...ladderFacings] }));
}
// ===== END LADDER SYSTEM =====

// ===== BED SYSTEM =====
// Beds render as a thin low-profile mesh (like the real block) instead of a
// full cube: a flat mattress slab plus a slightly raised pillow block, with
// small wooden legs. Facing follows the player's yaw at placement time.
const bedObjects = new Map(); // key -> THREE.Group
const bedFacings = new Map(); // key -> player.yaw (number)
const BED_HEIGHT = 0.5625; // 9/16 of a block — matches vanilla bed height

function buildBedMesh(x, y, z) {
  const k = key(x, y, z);
  removeBedMesh(x, y, z);
  const facing = bedFacings.get(k) || 0;

  const g = new THREE.Group();

  const topMat  = new THREE.MeshLambertMaterial({ map: T.bedTop });
  const sideMat = new THREE.MeshLambertMaterial({ map: T.bedSide });
  const legMat  = new THREE.MeshLambertMaterial({ color: 0x6B3410 });

  // Mattress slab: thin box, sitting near the bottom of the block.
  // Face order for BoxGeometry: [+X, -X, +Y, -Y, +Z, -Z]
  const mattressGeo = new THREE.BoxGeometry(1.0, BED_HEIGHT, 1.0);
  const mattress = new THREE.Mesh(mattressGeo, [sideMat, sideMat, topMat, legMat, sideMat, sideMat]);
  mattress.position.y = BED_HEIGHT / 2 - 0.5 + 0.0625; // sits just above the legs
  g.add(mattress);

  // Four short legs at the corners, lifting the mattress off the floor.
  const legH = 0.125;
  const legGeo = new THREE.BoxGeometry(0.1, legH, 0.1);
  const legY = legH / 2 - 0.5;
  const legOffsets = [[0.42, 0.42], [-0.42, 0.42], [0.42, -0.42], [-0.42, -0.42]];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, legY, lz);
    g.add(leg);
  }

  g.position.set(x + 0.5, y + 0.5, z + 0.5);
  g.rotation.y = facing;

  scene.add(g);
  bedObjects.set(k, g);
}

function removeBedMesh(x, y, z) {
  const k = key(x, y, z);
  const g = bedObjects.get(k);
  if (!g) return;
  scene.remove(g);
  g.traverse(m => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => mt.dispose());
  });
  bedObjects.delete(k);
}

function rebuildAllBedMeshes() {
  for (const [k] of [...bedObjects]) {
    const [bx, by, bz] = k.split(',').map(Number);
    removeBedMesh(bx, by, bz);
  }
  for (const [k, type] of blocks.entries()) {
    if (type !== 'bed') continue;
    const [bx, by, bz] = k.split(',').map(Number);
    buildBedMesh(bx, by, bz);
  }
}

function saveBedData() {
  if (!currentSingleplayerWorldId) return;
  localStorage.setItem('craft3d_beds_' + currentSingleplayerWorldId,
    JSON.stringify({ facings: [...bedFacings] }));
}

// ===== DOOR SYSTEM =====
const doorObjects = new Map(); // key -> THREE.Group (pivot at hinge)
const doorFacings = new Map(); // key -> player.yaw snapped to nearest 90° (number, radians)
const doorOpen    = new Map(); // key -> boolean (true = open)

function snapFacing(yaw) {
  // Snap to nearest of the 4 cardinal directions (0, 90, 180, 270°)
  const step = Math.PI / 2;
  return Math.round(yaw / step) * step;
}

function buildDoorMesh(x, y, z) {
  const k = key(x, y, z);
  removeDoorMesh(x, y, z);
  const facing = doorFacings.get(k) || 0;
  const open = doorOpen.get(k) || false;

  // Group pivot sits at the block's center-bottom; rotation.y = facing points
  // the door's "closed" orientation. The panel itself is offset so one edge
  // (the hinge) sits at the block's edge and the other edge reaches the
  // opposite side — like a real door swinging from a door frame.
  const pivot = new THREE.Group();
  pivot.position.set(x + 0.5, y, z + 0.5);
  pivot.rotation.y = facing + (open ? Math.PI / 2 : 0);

  const doorMat = new THREE.MeshLambertMaterial({ map: T.door, side:THREE.DoubleSide });
  const panelGeo = new THREE.BoxGeometry(0.98, 1.94, 0.12);
  const panel = new THREE.Mesh(panelGeo, doorMat);
  // Panel spans the full width of the block (edge to edge), centered on the
  // block, so a closed door fills the doorway exactly like a wall block would.
  panel.position.set(0, 0.97, 0);
  pivot.add(panel);

  scene.add(pivot);
  doorObjects.set(k, pivot);
}

function removeDoorMesh(x, y, z) {
  const k = key(x, y, z);
  const g = doorObjects.get(k);
  if (!g) return;
  scene.remove(g);
  g.traverse(m => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => mt.dispose());
  });
  doorObjects.delete(k);
}

function rebuildAllDoorMeshes() {
  for (const [k] of [...doorObjects]) {
    const [dx, dy, dz] = k.split(',').map(Number);
    removeDoorMesh(dx, dy, dz);
  }
  for (const [k, type] of blocks.entries()) {
    if (type !== 'door') continue;
    const [dx, dy, dz] = k.split(',').map(Number);
    buildDoorMesh(dx, dy, dz);
  }
}

// Toggle a door open/closed. Right-click on an existing door calls this.
function toggleDoor(x, y, z) {
  const k = key(x, y, z);
  const isOpen = !doorOpen.get(k);
  doorOpen.set(k, isOpen);
  buildDoorMesh(x, y, z);
  SFX.place('log');
  saveDoorData();
}

function saveDoorData() {
  if (!currentSingleplayerWorldId) return;
  localStorage.setItem('craft3d_doors_' + currentSingleplayerWorldId,
    JSON.stringify({ facings: [...doorFacings], open: [...doorOpen] }));
}
// ===== END DOOR SYSTEM =====

// ===== FENCE SYSTEM =====
// A fence is a thin center post + two crossbar rails on each open side,
// like vanilla Minecraft fences. Always solid (blocks movement), 1.5 blocks
// tall so it stops the player from jumping over it.
const fenceObjects = new Map(); // key -> THREE.Group

function buildFenceMesh(x, y, z) {
  const k = key(x, y, z);
  removeFenceMesh(x, y, z);

  const g = new THREE.Group();
  const fenceMat = new THREE.MeshLambertMaterial({ map: T.oakPlanks });

  // Center post: thin column, 1.5 blocks tall.
  const postGeo = new THREE.BoxGeometry(0.25, 1.5, 0.25);
  const post = new THREE.Mesh(postGeo, fenceMat);
  post.position.set(0, 0.25, 0); // -0.5 (floor) + 0.75 (half of 1.5) = 0.25
  g.add(post);

  // Crossbar rails toward each of the 4 neighboring cells, but only where
  // there's an adjacent fence (or solid block) to connect to — otherwise a
  // short stub rail on that side, matching vanilla fence connection logic.
  const dirs = [
    { dx: 1, dz: 0, rx: 0.375, rz: 0 },
    { dx: -1, dz: 0, rx: -0.375, rz: 0 },
    { dx: 0, dz: 1, rx: 0, rz: 0.375 },
    { dx: 0, dz: -1, rx: 0, rz: -0.375 },
  ];
  for (const d of dirs) {
    const nb = getBlock(x + d.dx, y, z + d.dz);
    const connects = nb === 'fence' || (nb && nb !== 'water' && nb !== 'torch' && nb !== 'ladder');
    if (!connects) continue;
    for (const railY of [0.15, 0.55]) {
      const railGeo = (d.dx !== 0)
        ? new THREE.BoxGeometry(0.5, 0.12, 0.1)
        : new THREE.BoxGeometry(0.1, 0.12, 0.5);
      const rail = new THREE.Mesh(railGeo, fenceMat);
      rail.position.set(d.rx, railY, d.rz);
      g.add(rail);
    }
  }

  g.position.set(x + 0.5, y, z + 0.5);
  scene.add(g);
  fenceObjects.set(k, g);
}

function removeFenceMesh(x, y, z) {
  const k = key(x, y, z);
  const g = fenceObjects.get(k);
  if (!g) return;
  scene.remove(g);
  g.traverse(m => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => mt.dispose());
  });
  fenceObjects.delete(k);
}

function rebuildAllFenceMeshes() {
  for (const [k] of [...fenceObjects]) {
    const [fx, fy, fz] = k.split(',').map(Number);
    removeFenceMesh(fx, fy, fz);
  }
  for (const [k, type] of blocks.entries()) {
    if (type !== 'fence') continue;
    const [fx, fy, fz] = k.split(',').map(Number);
    buildFenceMesh(fx, fy, fz);
  }
}
// ===== END FENCE SYSTEM =====

// Sleeping: right-clicking a placed bed at night skips straight to morning,
// same as vanilla Minecraft (minus the multiplayer "everyone must sleep" rule).
let isSleeping = false;
function trySleepInBed() {
  if (ridingBoat) { showActionMessage("You can't sleep while in a boat"); return; }
  if (isSleeping) return; // already sleeping, ignore repeat taps
  if (!isNightTime()) { showActionMessage('You can only sleep at night'); return; }
  const nearbyZombie = zombies.some(z => {
    const dx = player.pos.x - z.x, dz = player.pos.z - z.z;
    return Math.sqrt(dx*dx + dz*dz) < 8;
  });
  if (nearbyZombie) { showActionMessage("You can't sleep now, there are monsters nearby"); return; }
  isSleeping = true;
  player.vel.set(0, 0, 0);
  const fadeEl = document.getElementById('sleep-fade');
  fadeEl.classList.add('show');
  SFX.place('log');
  setTimeout(() => {
    dayTime = 0.25; // skip straight to morning
    showActionMessage('Slept through the night ☀', 'system');
    setTimeout(() => {
      fadeEl.classList.remove('show');
      isSleeping = false;
    }, 400);
  }, 1000);
}
// ===== END BED SYSTEM =====

// Redraw only the front face texture (after text edit)
function updateSignTexture(x, y, z) {
  const k = key(x, y, z);
  const g = signObjects.get(k);
  if (!g) return;
  const lines = signTexts.get(k) || ['','','',''];
  const { frontAsset } = g.userData;
  if (!frontAsset) return;
  const c = frontAsset.canvas;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.imageSmoothingEnabled = false;
  if (signPngLoaded) {
    ctx.drawImage(signPngImg, 2, 2, 24, 12, 0, 0, c.width, c.height);
  } else {
    ctx.fillStyle = '#c09050'; ctx.fillRect(0, 0, c.width, c.height);
  }
  const fSize = 14;
  ctx.font = `bold ${fSize}px monospace`;
  ctx.textAlign = 'center';
  const lineH = 22, startY = 18;
  lines.forEach((line, i) => {
    if (!line) return;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(line, c.width/2+1, startY+i*lineH+1, c.width-10);
    ctx.fillStyle = '#1a0800';
    ctx.fillText(line, c.width/2, startY+i*lineH, c.width-10);
  });
  frontAsset.tex.needsUpdate = true;
}

// ===== Sign editor =====
let editingSignKey = null;

function openSignEditor(x, y, z) {
  editingSignKey = key(x, y, z);
  const saved = signTexts.get(editingSignKey) || ['','','',''];
  if (document.pointerLockElement) document.exitPointerLock();
  const current = saved[0] || '';
  const input = window.prompt('Sign text:', current);
  if (input !== null) {
    const lines = [input.slice(0, 15), '', '', ''];
    signTexts.set(editingSignKey, lines);
    updateSignTexture(x, y, z);
    saveSignData();
  }
  editingSignKey = null;
  if (!isMobile()) { try { canvas.requestPointerLock(); } catch {} }
}

function saveSignData() {
  if (!currentSingleplayerWorldId) return;
  localStorage.setItem('craft3d_signs_' + currentSingleplayerWorldId,
    JSON.stringify({ texts: [...signTexts], facings: [...signFacings] }));
}

animate();


/* ===== Delete World Confirmation Modal ===== */
let _delIdx = -1, _delName = '';

function openDelConfirm(name, idx) {
  const delModal  = document.getElementById('del-confirm-modal');
  const delInput  = document.getElementById('del-confirm-input');
  const delOkBtn  = document.getElementById('del-confirm-ok');
  const delNameEl = document.getElementById('del-confirm-world-name');
  if (!delModal) { console.error('del-confirm-modal not found'); return; }
  _delIdx  = idx;
  _delName = name;
  delNameEl.textContent = '"' + name + '"';
  delInput.value = '';
  delOkBtn.classList.remove('ready');
  delModal.classList.remove('hidden');
  setTimeout(() => delInput.focus(), 80);
}
function closeDelConfirm() {
  const delModal = document.getElementById('del-confirm-modal');
  if (delModal) delModal.classList.add('hidden');
  _delIdx = -1; _delName = '';
}

// Wire modal buttons after DOM is ready
// CRAFT3D title: hand-drawn pixel-art wordmark (Craft3D original, NOT a
// Minecraft asset). Each letter is a 5x7 bitmap rendered with a green/brown
// voxel color scheme (top=grass, middle=grass, bottom=dirt) and a dark
// outline — tying the title to the game's voxel aesthetic.
(function drawCraft3DTitle() {
  const canvas = document.getElementById('menu-title-canvas');
  if (!canvas) return;

  // 5x7 pixel font for the letters in "CRAFT3D"
  const LETTERS = {
    C: [' XXX ', 'X   X', 'X    ', 'X    ', 'X    ', 'X   X', ' XXX '],
    R: ['XXXX ', 'X   X', 'X   X', 'XXXX ', 'X X  ', 'X  X ', 'X   X'],
    A: [' XXX ', 'X   X', 'X   X', 'XXXXX', 'X   X', 'X   X', 'X   X'],
    F: ['XXXXX', 'X    ', 'X    ', 'XXXX ', 'X    ', 'X    ', 'X    '],
    T: ['XXXXX', '  X  ', '  X  ', '  X  ', '  X  ', '  X  ', '  X  '],
    '3': ['XXXX ', 'X   X', '    X', '  XX ', '    X', 'X   X', 'XXXX '],
    D: ['XXXX ', 'X   X', 'X   X', 'X   X', 'X   X', 'X   X', 'XXXX '],
  };

  const WORD = 'CRAFT3D';
  const LW = 5, LH = 7;
  const GAP = 1;  // 1-col gap between letters
  const totalW = WORD.length * LW + (WORD.length - 1) * GAP;  // 7*5 + 6*1 = 41
  const totalH = LH;  // 7

  // Build a boolean grid: true = letter pixel, false = empty
  const grid = [];
  for (let y = 0; y < totalH; y++) grid.push(new Array(totalW).fill(false));
  let offsetX = 0;
  for (let i = 0; i < WORD.length; i++) {
    const bitmap = LETTERS[WORD[i]];
    if (!bitmap) { offsetX += LW + GAP; continue; }
    for (let y = 0; y < LH; y++) {
      for (let x = 0; x < LW; x++) {
        if (bitmap[y][x] === 'X') grid[y][offsetX + x] = true;
      }
    }
    offsetX += LW + GAP;
  }

  // Color palette — grass-block-inspired voxel theme
  const HIGHLIGHT = '#A8E060';  // top row (bright grass highlight)
  const FILL      = '#7BB342';  // upper body (grass green)
  const FILL_DK   = '#5A8A2A';  // lower body (darker grass)
  const OUTLINE   = '#2A1810';  // dark brown outline

  function isFilled(x, y) {
    if (x < 0 || x >= totalW || y < 0 || y >= totalH) return false;
    return grid[y][x];
  }

  function render() {
    const displayW = Math.min(360, window.innerWidth * 0.62);
    const scale = Math.max(2, Math.floor(displayW / totalW));
    const w = totalW * scale;
    const h = totalH * scale;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    for (let y = 0; y < totalH; y++) {
      for (let x = 0; x < totalW; x++) {
        if (isFilled(x, y)) {
          // Color by row: top=highlight, upper=fill, lower=dark fill
          let color;
          if (y === 0) color = HIGHLIGHT;
          else if (y < 3) color = FILL;
          else color = FILL_DK;
          ctx.fillStyle = color;
          ctx.fillRect(x * scale, y * scale, scale, scale);
        } else {
          // Outline: if any of the 8 neighbors is filled, this empty pixel
          // becomes part of the outline.
          if (isFilled(x-1, y) || isFilled(x+1, y) ||
              isFilled(x, y-1) || isFilled(x, y+1) ||
              isFilled(x-1, y-1) || isFilled(x+1, y-1) ||
              isFilled(x-1, y+1) || isFilled(x+1, y+1)) {
            ctx.fillStyle = OUTLINE;
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }
    }
  }

  render();
  window.addEventListener('resize', render);
})();

// Procedural PE-style button textures (Craft3D original pixel art, NOT a
// Minecraft asset). Generates 200x20 button sprites on canvas — same UV layout
// as the original widgets.png button sprites (200x20 at y=66 normal, y=86 hover)
// so the existing 9-slice border-image CSS still works.
(function applyPEButtonTexture() {
  function makeButtonCanvas(hover) {
    const W = 200, H = 20;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Palette — gray with beveled edges (normal = darker, hover = lighter)
    const bg       = hover ? '#a5a5a5' : '#909090';
    const innerTL  = hover ? '#f0f0f0' : '#c8c8c8';
    const innerBR  = hover ? '#707070' : '#505050';
    const outerTL  = '#ffffff';
    const outerBR  = '#000000';

    // Outer 1px border (dark)
    ctx.fillStyle = outerBR;
    ctx.fillRect(0, 0, W, H);
    // Fill (1px inset)
    ctx.fillStyle = bg;
    ctx.fillRect(1, 1, W-2, H-2);
    // Outer top + left bright bevel
    ctx.fillStyle = outerTL;
    ctx.fillRect(1, 1, W-2, 1);
    ctx.fillRect(1, 1, 1, H-2);
    // Outer bottom + right dark bevel
    ctx.fillStyle = outerBR;
    ctx.fillRect(1, H-2, W-2, 1);
    ctx.fillRect(W-2, 1, 1, H-2);
    // Inner 1px bevel (2px inset)
    ctx.fillStyle = innerTL;
    ctx.fillRect(2, 2, W-4, 1);
    ctx.fillRect(2, 2, 1, H-4);
    ctx.fillStyle = innerBR;
    ctx.fillRect(2, H-3, W-4, 1);
    ctx.fillRect(W-3, 2, 1, H-4);

    return c.toDataURL('image/png');
  }
  const normalURL = makeButtonCanvas(false);
  const hoverURL  = makeButtonCanvas(true);
  const s = document.createElement('style');
  s.textContent = `
    .menu-btn { border:4px solid transparent !important; border-image:url("${normalURL}") 2 fill / 4px stretch !important; }
    .menu-btn:hover:not(:disabled) { border-image:url("${hoverURL}") 2 fill / 4px stretch !important; filter:none !important; }
    .menu-btn.disabled-btn { border-image:url("${normalURL}") 2 fill / 4px stretch !important; filter:brightness(0.55) !important; }
  `;
  document.head.appendChild(s);
})();

document.addEventListener('DOMContentLoaded', () => { startMenuSkinPreview(); });
document.addEventListener('DOMContentLoaded', () => {
  const delModal     = document.getElementById('del-confirm-modal');
  const delInput     = document.getElementById('del-confirm-input');
  const delOkBtn     = document.getElementById('del-confirm-ok');
  const delCancelBtn = document.getElementById('del-confirm-cancel');
  if (!delModal) return;

  delInput.addEventListener('input', () => {
    delOkBtn.classList.toggle('ready', delInput.value.trim() === _delName);
  });
  const doConfirmDelete = () => {
    if (!delOkBtn.classList.contains('ready')) return;
    const ws = loadWorlds();
    const deleted = ws.splice(_delIdx, 1)[0];
    if (deleted && deleted.id) localStorage.removeItem('craft3d_mods_' + deleted.id);
    saveWorlds(ws);
    closeDelConfirm();
    showWorldsPanel();
  };
  delOkBtn.addEventListener('touchstart', e => { e.preventDefault(); doConfirmDelete(); }, { passive:false });
  delOkBtn.addEventListener('click', doConfirmDelete);
  const doCancelDelete = e => { e && e.preventDefault(); closeDelConfirm(); };
  delCancelBtn.addEventListener('touchstart', e => { e.preventDefault(); doCancelDelete(); }, { passive:false });
  delCancelBtn.addEventListener('click', doCancelDelete);
  delModal.addEventListener('touchstart', e => { if (e.target === delModal) { e.preventDefault(); closeDelConfirm(); } }, { passive:false });
  delModal.addEventListener('click', e => { if (e.target === delModal) closeDelConfirm(); });
});