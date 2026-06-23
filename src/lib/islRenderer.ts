import type { Pose, Vec2 } from "./islData";

export interface DrawOptions {
  width: number;
  height: number;
  bgColor?: string;
  bodyColor?: string;
  accentColor?: string;
  currentWord?: string;
  showWord?: boolean;
  // Which hand shape to draw per wrist
  lHandShape?: HandShape;
  rHandShape?: HandShape;
}

// Hand shapes correspond to ISL handshapes
export type HandShape =
  | "flat"      // all fingers extended, palm out
  | "fist"      // closed fist
  | "point"     // index finger extended
  | "peace"     // index + middle extended (V)
  | "three"     // thumb + index + middle
  | "four"      // four fingers, thumb folded
  | "five"      // open hand, fingers spread
  | "ok"        // thumb + index circle
  | "thumbsup"  // thumb up, fist
  | "pinch"     // thumb + index tips touching
  | "claw"      // curved fingers
  | "l_shape"   // L hand: thumb + index
  | "curl"      // middle joints bent
  | "neutral";  // relaxed default

function v(p: Vec2, w: number, h: number): [number, number] {
  return [p.x * w, p.y * h];
}

/** Draw a detailed hand at (cx,cy) with given size and rotation angle (radians) */
function drawHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  angle: number, // direction hand points (0 = right, -PI/2 = up)
  shape: HandShape,
  bodyColor: string,
  accentColor: string,
  isRight: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const s = size;
  const palmW = s * 0.55;
  const palmH = s * 0.45;

  // Palm
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, palmW, palmH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Finger helper: draw a finger segment from base with bend
  const finger = (
    baseX: number, baseY: number,
    len1: number, len2: number, len3: number,
    ang: number, bend1: number, bend2: number,
    visible: boolean
  ) => {
    if (!visible) return;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = s * 0.09;
    ctx.lineCap = "round";

    const seg = (x: number, y: number, len: number, a: number): [number, number] => {
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
      // knuckle dot
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.055, 0, Math.PI * 2); ctx.fill();
      return [ex, ey];
    };

    const [x1, y1] = seg(baseX, baseY, len1, ang);
    const [x2, y2] = seg(x1, y1, len2, ang + bend1);
    seg(x2, y2, len3, ang + bend1 + bend2);
  };

  // Thumb helper
  const thumb = (baseX: number, baseY: number, ang: number, bend: number, visible: boolean) => {
    if (!visible) return;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = s * 0.1;
    ctx.lineCap = "round";
    const ex = baseX + Math.cos(ang) * s * 0.28;
    const ey = baseY + Math.sin(ang) * s * 0.28;
    ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.lineTo(ex, ey); ctx.stroke();
    const ex2 = ex + Math.cos(ang + bend) * s * 0.22;
    const ey2 = ey + Math.sin(ang + bend) * s * 0.22;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex2, ey2); ctx.stroke();
    ctx.fillStyle = accentColor;
    ctx.beginPath(); ctx.arc(ex2, ey2, s * 0.065, 0, Math.PI * 2); ctx.fill();
  };

  // mirror for left hand
  const mir = isRight ? 1 : -1;

  // Finger bases spread across top of palm
  const bases: [number, number, number][] = [
    [-palmW * 0.55, -palmH * 0.6, -Math.PI / 2 - 0.22],  // index
    [-palmW * 0.18, -palmH * 0.72, -Math.PI / 2 - 0.06], // middle
    [palmW * 0.20,  -palmH * 0.68, -Math.PI / 2 + 0.08], // ring
    [palmW * 0.52,  -palmH * 0.54, -Math.PI / 2 + 0.22], // pinky
  ];

  const fl = [s * 0.28, s * 0.26, s * 0.22, s * 0.18]; // segment 1 lengths
  const sl = [s * 0.22, s * 0.20, s * 0.18, s * 0.14]; // segment 2
  const tl = [s * 0.16, s * 0.14, s * 0.12, s * 0.10]; // segment 3

  // shape presets: [index, middle, ring, pinky] visibility + [bend1, bend2] per finger
  // bend values > 0 = curl toward palm
  type FConfig = { vis: boolean[]; b1: number[]; b2: number[]; thumbVis: boolean; thumbAng: number; thumbBend: number };

  const configs: Record<HandShape, FConfig> = {
    flat:     { vis: [true,true,true,true],   b1:[0,0,0,0],           b2:[0,0,0,0],         thumbVis:true,  thumbAng:-Math.PI/2+mir*1.2, thumbBend:0.2 },
    fist:     { vis: [true,true,true,true],   b1:[1.4,1.4,1.4,1.4],   b2:[1.0,1.0,1.0,1.0], thumbVis:true,  thumbAng:-Math.PI/2+mir*0.6, thumbBend:0.4 },
    point:    { vis: [true,true,true,true],   b1:[0,1.4,1.4,1.4],     b2:[0,1.0,1.0,1.0],   thumbVis:true,  thumbAng:-Math.PI/2+mir*0.6, thumbBend:0.4 },
    peace:    { vis: [true,true,true,true],   b1:[0,0,1.4,1.4],       b2:[0,0,1.0,1.0],     thumbVis:true,  thumbAng:-Math.PI/2+mir*0.6, thumbBend:0.4 },
    three:    { vis: [true,true,true,true],   b1:[0,0,0,1.4],         b2:[0,0,0,1.0],       thumbVis:true,  thumbAng:-Math.PI/2+mir*1.1, thumbBend:0.2 },
    four:     { vis: [true,true,true,true],   b1:[0,0,0,0],           b2:[0,0,0,0],         thumbVis:false, thumbAng:0,                  thumbBend:0   },
    five:     { vis: [true,true,true,true],   b1:[0,0,0,0],           b2:[0,0,0,0],         thumbVis:true,  thumbAng:-Math.PI/2+mir*1.4, thumbBend:0   },
    ok:       { vis: [true,true,true,true],   b1:[0.9,0.1,0.1,0.3],   b2:[0.8,0,0,0.2],     thumbVis:true,  thumbAng:-Math.PI/2+mir*0.5, thumbBend:0.9 },
    thumbsup: { vis: [true,true,true,true],   b1:[1.4,1.4,1.4,1.4],   b2:[1.0,1.0,1.0,1.0], thumbVis:true,  thumbAng:-Math.PI/2+mir*1.5, thumbBend:0   },
    pinch:    { vis: [true,true,true,true],   b1:[0.7,1.3,1.3,1.3],   b2:[0.6,0.8,0.8,0.8], thumbVis:true,  thumbAng:-Math.PI/2+mir*0.3, thumbBend:0.8 },
    claw:     { vis: [true,true,true,true],   b1:[0.5,0.5,0.5,0.5],   b2:[0.8,0.8,0.8,0.8], thumbVis:true,  thumbAng:-Math.PI/2+mir*0.9, thumbBend:0.3 },
    l_shape:  { vis: [true,true,true,true],   b1:[0,1.4,1.4,1.4],     b2:[0,1.0,1.0,1.0],   thumbVis:true,  thumbAng:-Math.PI/2+mir*1.4, thumbBend:0   },
    curl:     { vis: [true,true,true,true],   b1:[0.6,0.6,0.6,0.6],   b2:[0.5,0.5,0.5,0.5], thumbVis:true,  thumbAng:-Math.PI/2+mir*0.8, thumbBend:0.3 },
    neutral:  { vis: [true,true,true,true],   b1:[0.2,0.2,0.2,0.3],   b2:[0.1,0.1,0.1,0.1], thumbVis:true,  thumbAng:-Math.PI/2+mir*0.9, thumbBend:0.2 },
  };

  const cfg = configs[shape] ?? configs.neutral;

  // Draw fingers
  bases.forEach(([bx, by, ang], i) => {
    finger(bx * mir, by, fl[i], sl[i], tl[i], ang * mir, cfg.b1[i], cfg.b2[i], cfg.vis[i]);
  });

  // Draw thumb from side of palm
  thumb(palmW * 0.5 * mir, -palmH * 0.1, cfg.thumbAng, cfg.thumbBend, cfg.thumbVis);

  // Fingertip highlights
  if (shape === "flat" || shape === "five") {
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    bases.forEach(([bx, by, ang], i) => {
      if (!cfg.vis[i]) return;
      const tipX = bx * mir + Math.cos(ang * mir) * (fl[i] + sl[i] + tl[i]);
      const tipY = by + Math.sin(ang * mir) * (fl[i] + sl[i] + tl[i]);
      ctx.beginPath(); ctx.arc(tipX, tipY, s * 0.07, 0, Math.PI * 2); ctx.fill();
    });
  }

  ctx.restore();
}

export function drawPose(
  ctx: CanvasRenderingContext2D,
  pose: Pose,
  opts: DrawOptions
) {
  const { width: W, height: H } = opts;
  const bg = opts.bgColor ?? "#0f172a";
  const body = opts.bodyColor ?? "#60a5fa";
  const accent = opts.accentColor ?? "#34d399";
  const lShape = opts.lHandShape ?? "neutral";
  const rShape = opts.rHandShape ?? "neutral";

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, "#1e293b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.strokeStyle = "rgba(255,255,255,0.03)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Shadow under figure
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.93, W * 0.12, H * 0.02, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  function joint(p: Vec2): [number, number] { return v(p, W, H); }
  function line(a: Vec2, b: Vec2, color = body, lw = 5) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...joint(a));
    ctx.lineTo(...joint(b));
    ctx.stroke();
  }
  function circle(p: Vec2, r: number, fill: string, stroke?: string) {
    ctx.beginPath();
    ctx.arc(...joint(p), r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  const lw = Math.max(3, W / 90);

  // Torso
  line(pose.neck, pose.lShoulder, body, lw);
  line(pose.neck, pose.rShoulder, body, lw);
  line(pose.lShoulder, pose.lHip, body, lw);
  line(pose.rShoulder, pose.rHip, body, lw);
  line(pose.lHip, pose.rHip, body, lw);

  // Arms
  line(pose.lShoulder, pose.lElbow, accent, lw);
  line(pose.lElbow, pose.lWrist, accent, lw * 0.9);
  line(pose.rShoulder, pose.rElbow, accent, lw);
  line(pose.rElbow, pose.rWrist, accent, lw * 0.9);

  // Legs
  line(pose.lHip, pose.lKnee, body, lw);
  line(pose.lKnee, pose.lAnkle, body, lw * 0.85);
  line(pose.rHip, pose.rKnee, body, lw);
  line(pose.rKnee, pose.rAnkle, body, lw * 0.85);

  // Feet
  const footW = W * 0.04;
  const [lax, lay] = joint(pose.lAnkle);
  const [rax, ray] = joint(pose.rAnkle);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(lax, lay + 4, footW, footW * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(rax, ray + 4, footW, footW * 0.5, 0, 0, Math.PI * 2); ctx.fill();

  // Joints
  const jr = Math.max(4, W / 70);
  circle(pose.lElbow, jr, body);
  circle(pose.rElbow, jr, body);
  circle(pose.lShoulder, jr, body);
  circle(pose.rShoulder, jr, body);
  circle(pose.lKnee, jr * 0.8, body);
  circle(pose.rKnee, jr * 0.8, body);

  // ── HANDS with fingers ────────────────────────────────────────────────
  const handSize = Math.max(22, W / 16);

  // Compute angle from elbow→wrist to orient hand
  const wristAngle = (wrist: Vec2, elbow: Vec2) => {
    const dx = (wrist.x - elbow.x) * W;
    const dy = (wrist.y - elbow.y) * H;
    return Math.atan2(dy, dx);
  };

  const [lwx, lwy] = joint(pose.lWrist);
  const [rwx, rwy] = joint(pose.rWrist);
  const lAngle = wristAngle(pose.lWrist, pose.lElbow);
  const rAngle = wristAngle(pose.rWrist, pose.rElbow);

  drawHand(ctx, lwx, lwy, handSize, lAngle, lShape, body, accent, false);
  drawHand(ctx, rwx, rwy, handSize, rAngle, rShape, body, accent, true);

  // Head
  const [hx, hy] = joint(pose.head);
  const headR = Math.max(14, W / 28);
  ctx.beginPath();
  ctx.arc(hx, hy, headR, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Eyes
  ctx.fillStyle = "#0f172a";
  ctx.beginPath(); ctx.arc(hx - headR * 0.3, hy - headR * 0.1, headR * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + headR * 0.3, hy - headR * 0.1, headR * 0.12, 0, Math.PI * 2); ctx.fill();
  // Mouth (slight smile)
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(hx, hy + headR * 0.1, headR * 0.25, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Word label
  if (opts.showWord && opts.currentWord) {
    const word = opts.currentWord.toUpperCase();
    const fontSize = Math.max(16, W / 22);
    ctx.font = `bold ${fontSize}px 'Space Grotesk', monospace`;
    const tw = ctx.measureText(word).width;
    const px = 18, py = 10;
    const bx = W / 2 - tw / 2 - px;
    const by = H - fontSize - 22;
    ctx.fillStyle = "rgba(96,165,250,0.18)";
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + px * 2, fontSize + py * 2, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(96,165,250,0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(word, W / 2, by + fontSize / 2 + py);
  }
}

export function interpolatePoses(a: Pose, b: Pose, t: number): Pose {
  const keys = Object.keys(a) as Array<keyof Pose>;
  const result = {} as Pose;
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  for (const k of keys) {
    result[k] = {
      x: a[k].x + (b[k].x - a[k].x) * ease,
      y: a[k].y + (b[k].y - a[k].y) * ease,
    };
  }
  return result;
}
