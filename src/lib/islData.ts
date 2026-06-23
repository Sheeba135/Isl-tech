import type { HandShape } from "./islRenderer";

export type JointName =
  | "head" | "neck"
  | "lShoulder" | "rShoulder"
  | "lElbow" | "rElbow"
  | "lWrist" | "rWrist"
  | "lHip" | "rHip"
  | "lKnee" | "rKnee"
  | "lAnkle" | "rAnkle";

export interface Vec2 { x: number; y: number; }
export type Pose = Record<JointName, Vec2>;

export interface SignKeyframe {
  pose: Pose;
  duration: number;      // ms
  lHand?: HandShape;     // left hand shape
  rHand?: HandShape;     // right hand shape
}
export type SignAnimation = SignKeyframe[];

// ── Neutral standing pose ─────────────────────────────────────────────────────
const N: Pose = {
  head:      { x: 0.50, y: 0.10 },
  neck:      { x: 0.50, y: 0.17 },
  lShoulder: { x: 0.38, y: 0.25 },
  rShoulder: { x: 0.62, y: 0.25 },
  lElbow:    { x: 0.30, y: 0.40 },
  rElbow:    { x: 0.70, y: 0.40 },
  lWrist:    { x: 0.28, y: 0.54 },
  rWrist:    { x: 0.72, y: 0.54 },
  lHip:      { x: 0.42, y: 0.55 },
  rHip:      { x: 0.58, y: 0.55 },
  lKnee:     { x: 0.40, y: 0.72 },
  rKnee:     { x: 0.60, y: 0.72 },
  lAnkle:    { x: 0.38, y: 0.90 },
  rAnkle:    { x: 0.62, y: 0.90 },
};

const p = (overrides: Partial<Pose>): Pose => ({ ...N, ...overrides });
const kf = (
  pose: Partial<Pose>,
  dur: number,
  lHand: HandShape = "neutral",
  rHand: HandShape = "neutral"
): SignKeyframe => ({ pose: p(pose), duration: dur, lHand, rHand });
const neutral = (): SignKeyframe => kf({}, 200, "neutral", "neutral");

// ── Sign dictionary ───────────────────────────────────────────────────────────
const SIGNS: Record<string, SignAnimation> = {

  // ── GREETINGS ──────────────────────────────────────────────────────────────
  hello: [
    kf({ rWrist:{x:0.82,y:0.18}, rElbow:{x:0.70,y:0.28} }, 150, "neutral", "flat"),
    kf({ rWrist:{x:0.88,y:0.15}, rElbow:{x:0.72,y:0.26} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.82,y:0.18}, rElbow:{x:0.70,y:0.28} }, 300, "neutral", "flat"),
    neutral(),
  ],
  hi: [
    kf({ rWrist:{x:0.86,y:0.14}, rElbow:{x:0.72,y:0.26} }, 400, "neutral", "five"),
    neutral(),
  ],
  namaste: [
    kf({ lWrist:{x:0.50,y:0.30}, rWrist:{x:0.50,y:0.30}, lElbow:{x:0.42,y:0.32}, rElbow:{x:0.58,y:0.32} }, 600, "flat", "flat"),
    kf({ lWrist:{x:0.48,y:0.28}, rWrist:{x:0.52,y:0.28}, lElbow:{x:0.42,y:0.32}, rElbow:{x:0.58,y:0.32} }, 400, "flat", "flat"),
    neutral(),
  ],
  good: [
    kf({ rWrist:{x:0.65,y:0.26}, rElbow:{x:0.65,y:0.36} }, 200, "neutral", "flat"),
    kf({ rWrist:{x:0.68,y:0.20}, rElbow:{x:0.66,y:0.32} }, 400, "neutral", "thumbsup"),
    neutral(),
  ],
  bad: [
    kf({ rWrist:{x:0.68,y:0.26}, rElbow:{x:0.66,y:0.36} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.70,y:0.32}, rElbow:{x:0.68,y:0.40} }, 300, "neutral", "fist"),
    neutral(),
  ],

  // ── YES / NO ───────────────────────────────────────────────────────────────
  yes: [
    kf({ head:{x:0.50,y:0.11}, rWrist:{x:0.65,y:0.28}, rElbow:{x:0.66,y:0.36} }, 200, "neutral", "fist"),
    kf({ head:{x:0.50,y:0.09}, rWrist:{x:0.65,y:0.26}, rElbow:{x:0.65,y:0.34} }, 200, "neutral", "fist"),
    kf({ head:{x:0.50,y:0.11}, rWrist:{x:0.65,y:0.28}, rElbow:{x:0.66,y:0.36} }, 200, "neutral", "fist"),
    neutral(),
  ],
  no: [
    kf({ head:{x:0.47,y:0.10}, rWrist:{x:0.68,y:0.28}, rElbow:{x:0.67,y:0.36} }, 180, "neutral", "point"),
    kf({ head:{x:0.53,y:0.10}, rWrist:{x:0.72,y:0.28}, rElbow:{x:0.69,y:0.36} }, 180, "neutral", "point"),
    kf({ head:{x:0.47,y:0.10} }, 180, "neutral", "point"),
    neutral(),
  ],

  // ── NUMBERS ────────────────────────────────────────────────────────────────
  one: [
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.67,y:0.34} }, 600, "neutral", "point"),
    neutral(),
  ],
  two: [
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.67,y:0.34} }, 600, "neutral", "peace"),
    neutral(),
  ],
  three: [
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.67,y:0.34} }, 600, "neutral", "three"),
    neutral(),
  ],
  four: [
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.67,y:0.34} }, 600, "neutral", "four"),
    neutral(),
  ],
  five: [
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.67,y:0.34} }, 600, "neutral", "five"),
    neutral(),
  ],

  // ── PEOPLE ─────────────────────────────────────────────────────────────────
  i: [
    kf({ rWrist:{x:0.54,y:0.24}, rElbow:{x:0.60,y:0.34} }, 500, "neutral", "point"),
    neutral(),
  ],
  me: [
    kf({ rWrist:{x:0.52,y:0.26}, rElbow:{x:0.58,y:0.34} }, 500, "neutral", "point"),
    neutral(),
  ],
  you: [
    kf({ rWrist:{x:0.76,y:0.28}, rElbow:{x:0.70,y:0.36} }, 500, "neutral", "point"),
    neutral(),
  ],
  we: [
    kf({ rWrist:{x:0.54,y:0.24}, rElbow:{x:0.60,y:0.34} }, 280, "neutral", "point"),
    kf({ rWrist:{x:0.46,y:0.24}, rElbow:{x:0.52,y:0.34} }, 280, "neutral", "point"),
    neutral(),
  ],
  they: [
    kf({ rWrist:{x:0.76,y:0.28}, rElbow:{x:0.70,y:0.36} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.80,y:0.28}, rElbow:{x:0.72,y:0.36} }, 250, "neutral", "point"),
    neutral(),
  ],
  person: [
    kf({ lWrist:{x:0.42,y:0.24}, lElbow:{x:0.38,y:0.34}, rWrist:{x:0.58,y:0.24}, rElbow:{x:0.62,y:0.34} }, 500, "flat", "flat"),
    neutral(),
  ],

  // ── ACTIONS ────────────────────────────────────────────────────────────────
  learn: [
    kf({ rWrist:{x:0.56,y:0.22}, rElbow:{x:0.62,y:0.32} }, 250, "neutral", "flat"),
    kf({ rWrist:{x:0.56,y:0.16}, rElbow:{x:0.62,y:0.28} }, 300, "neutral", "curl"),
    kf({ rWrist:{x:0.56,y:0.22}, rElbow:{x:0.62,y:0.32} }, 250, "neutral", "flat"),
    neutral(),
  ],
  teach: [
    kf({ lWrist:{x:0.42,y:0.20}, lElbow:{x:0.40,y:0.30}, rWrist:{x:0.58,y:0.20}, rElbow:{x:0.60,y:0.30} }, 300, "pinch", "pinch"),
    kf({ lWrist:{x:0.38,y:0.22}, rWrist:{x:0.62,y:0.22} }, 350, "pinch", "pinch"),
    neutral(),
  ],
  understand: [
    kf({ rWrist:{x:0.60,y:0.14}, rElbow:{x:0.64,y:0.26} }, 350, "neutral", "fist"),
    kf({ rWrist:{x:0.60,y:0.14}, rElbow:{x:0.64,y:0.26} }, 350, "neutral", "point"),
    neutral(),
  ],
  know: [
    kf({ rWrist:{x:0.54,y:0.14}, rElbow:{x:0.60,y:0.24} }, 500, "neutral", "flat"),
    neutral(),
  ],
  think: [
    kf({ rWrist:{x:0.54,y:0.12}, rElbow:{x:0.60,y:0.22} }, 500, "neutral", "point"),
    neutral(),
  ],
  see: [
    kf({ rWrist:{x:0.58,y:0.12}, rElbow:{x:0.62,y:0.22} }, 500, "neutral", "peace"),
    neutral(),
  ],
  look: [
    kf({ rWrist:{x:0.58,y:0.14}, rElbow:{x:0.62,y:0.24} }, 300, "neutral", "peace"),
    kf({ rWrist:{x:0.64,y:0.18}, rElbow:{x:0.64,y:0.28} }, 300, "neutral", "peace"),
    neutral(),
  ],
  listen: [
    kf({ rWrist:{x:0.56,y:0.14}, rElbow:{x:0.60,y:0.24} }, 500, "neutral", "curl"),
    neutral(),
  ],
  speak: [
    kf({ rWrist:{x:0.56,y:0.16}, rElbow:{x:0.60,y:0.26} }, 250, "neutral", "flat"),
    kf({ rWrist:{x:0.58,y:0.18}, rElbow:{x:0.61,y:0.27} }, 250, "neutral", "pinch"),
    kf({ rWrist:{x:0.56,y:0.16}, rElbow:{x:0.60,y:0.26} }, 250, "neutral", "flat"),
    neutral(),
  ],
  come: [
    kf({ rWrist:{x:0.78,y:0.30}, rElbow:{x:0.72,y:0.36} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.64,y:0.30}, rElbow:{x:0.67,y:0.36} }, 350, "neutral", "point"),
    neutral(),
  ],
  go: [
    kf({ rWrist:{x:0.64,y:0.30}, rElbow:{x:0.67,y:0.36} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.80,y:0.28}, rElbow:{x:0.72,y:0.34} }, 350, "neutral", "point"),
    neutral(),
  ],
  give: [
    kf({ rWrist:{x:0.64,y:0.32}, rElbow:{x:0.66,y:0.38} }, 250, "neutral", "flat"),
    kf({ rWrist:{x:0.72,y:0.30}, rElbow:{x:0.69,y:0.36} }, 350, "neutral", "flat"),
    neutral(),
  ],
  take: [
    kf({ rWrist:{x:0.76,y:0.30}, rElbow:{x:0.71,y:0.36} }, 250, "neutral", "five"),
    kf({ rWrist:{x:0.64,y:0.32}, rElbow:{x:0.66,y:0.38} }, 350, "neutral", "fist"),
    neutral(),
  ],
  help: [
    kf({ lWrist:{x:0.46,y:0.38}, lElbow:{x:0.40,y:0.42}, rWrist:{x:0.54,y:0.32}, rElbow:{x:0.58,y:0.38} }, 300, "flat", "thumbsup"),
    kf({ lWrist:{x:0.46,y:0.34}, rWrist:{x:0.54,y:0.28} }, 300, "flat", "thumbsup"),
    neutral(),
  ],
  want: [
    kf({ lWrist:{x:0.42,y:0.30}, rWrist:{x:0.58,y:0.30}, lElbow:{x:0.40,y:0.38}, rElbow:{x:0.60,y:0.38} }, 300, "claw", "claw"),
    kf({ lWrist:{x:0.44,y:0.34}, rWrist:{x:0.56,y:0.34} }, 350, "fist", "fist"),
    neutral(),
  ],
  like: [
    kf({ rWrist:{x:0.58,y:0.26}, rElbow:{x:0.62,y:0.34} }, 300, "neutral", "pinch"),
    kf({ rWrist:{x:0.62,y:0.22}, rElbow:{x:0.63,y:0.32} }, 350, "neutral", "flat"),
    neutral(),
  ],
  love: [
    kf({ lWrist:{x:0.44,y:0.28}, rWrist:{x:0.56,y:0.28}, lElbow:{x:0.40,y:0.36}, rElbow:{x:0.60,y:0.36} }, 600, "fist", "fist"),
    neutral(),
  ],
  need: [
    kf({ rWrist:{x:0.64,y:0.28}, rElbow:{x:0.66,y:0.36} }, 300, "neutral", "point"),
    kf({ rWrist:{x:0.62,y:0.32}, rElbow:{x:0.65,y:0.38} }, 350, "neutral", "curl"),
    neutral(),
  ],
  work: [
    kf({ lWrist:{x:0.46,y:0.36}, rWrist:{x:0.54,y:0.32}, lElbow:{x:0.40,y:0.40}, rElbow:{x:0.58,y:0.38} }, 250, "fist", "fist"),
    kf({ lWrist:{x:0.44,y:0.34}, rWrist:{x:0.56,y:0.30} }, 250, "fist", "fist"),
    neutral(),
  ],
  study: [
    kf({ lWrist:{x:0.44,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.60,y:0.22}, rElbow:{x:0.63,y:0.32} }, 300, "flat", "point"),
    kf({ rWrist:{x:0.58,y:0.20}, rElbow:{x:0.62,y:0.30} }, 300, "flat", "point"),
    neutral(),
  ],
  write: [
    kf({ lWrist:{x:0.44,y:0.36}, lElbow:{x:0.40,y:0.40}, rWrist:{x:0.60,y:0.34}, rElbow:{x:0.63,y:0.38} }, 250, "flat", "pinch"),
    kf({ rWrist:{x:0.56,y:0.36}, rElbow:{x:0.61,y:0.39} }, 250, "flat", "pinch"),
    kf({ rWrist:{x:0.60,y:0.34}, rElbow:{x:0.63,y:0.38} }, 250, "flat", "pinch"),
    neutral(),
  ],
  read: [
    kf({ lWrist:{x:0.44,y:0.36}, lElbow:{x:0.40,y:0.40}, rWrist:{x:0.60,y:0.30}, rElbow:{x:0.63,y:0.36} }, 300, "flat", "peace"),
    kf({ rWrist:{x:0.58,y:0.32} }, 300, "flat", "peace"),
    neutral(),
  ],

  // ── QUESTIONS ──────────────────────────────────────────────────────────────
  what: [
    kf({ lWrist:{x:0.32,y:0.28}, lElbow:{x:0.36,y:0.36}, rWrist:{x:0.68,y:0.28}, rElbow:{x:0.64,y:0.36} }, 350, "flat", "flat"),
    kf({ lWrist:{x:0.30,y:0.30}, rWrist:{x:0.70,y:0.30} }, 350, "flat", "flat"),
    neutral(),
  ],
  how: [
    kf({ lWrist:{x:0.40,y:0.26}, lElbow:{x:0.38,y:0.34}, rWrist:{x:0.60,y:0.26}, rElbow:{x:0.62,y:0.34} }, 500, "curl", "curl"),
    neutral(),
  ],
  where: [
    kf({ rWrist:{x:0.72,y:0.24}, rElbow:{x:0.70,y:0.32} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.68,y:0.20}, rElbow:{x:0.68,y:0.30} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.72,y:0.24}, rElbow:{x:0.70,y:0.32} }, 250, "neutral", "point"),
    neutral(),
  ],
  when: [
    kf({ rWrist:{x:0.68,y:0.24}, rElbow:{x:0.67,y:0.34} }, 300, "neutral", "point"),
    kf({ rWrist:{x:0.66,y:0.28}, rElbow:{x:0.66,y:0.36} }, 300, "neutral", "curl"),
    neutral(),
  ],
  why: [
    kf({ rWrist:{x:0.62,y:0.16}, rElbow:{x:0.64,y:0.26} }, 300, "neutral", "three"),
    kf({ rWrist:{x:0.64,y:0.20}, rElbow:{x:0.65,y:0.28} }, 300, "neutral", "three"),
    neutral(),
  ],
  who: [
    kf({ rWrist:{x:0.58,y:0.16}, rElbow:{x:0.62,y:0.26} }, 500, "neutral", "l_shape"),
    neutral(),
  ],

  // ── TIME ───────────────────────────────────────────────────────────────────
  today: [
    kf({ lWrist:{x:0.44,y:0.34}, lElbow:{x:0.40,y:0.40}, rWrist:{x:0.56,y:0.34}, rElbow:{x:0.60,y:0.40} }, 350, "flat", "flat"),
    kf({ lWrist:{x:0.44,y:0.38}, rWrist:{x:0.56,y:0.38} }, 350, "flat", "flat"),
    neutral(),
  ],
  now: [
    kf({ lWrist:{x:0.44,y:0.34}, rWrist:{x:0.56,y:0.34} }, 500, "flat", "flat"),
    neutral(),
  ],
  tomorrow: [
    kf({ rWrist:{x:0.64,y:0.18}, rElbow:{x:0.66,y:0.28} }, 300, "neutral", "thumbsup"),
    kf({ rWrist:{x:0.68,y:0.16}, rElbow:{x:0.67,y:0.26} }, 300, "neutral", "thumbsup"),
    neutral(),
  ],
  yesterday: [
    kf({ rWrist:{x:0.64,y:0.18}, rElbow:{x:0.66,y:0.28} }, 300, "neutral", "thumbsup"),
    kf({ rWrist:{x:0.60,y:0.16}, rElbow:{x:0.63,y:0.26} }, 300, "neutral", "thumbsup"),
    neutral(),
  ],
  before: [
    kf({ rWrist:{x:0.60,y:0.28}, rElbow:{x:0.64,y:0.36} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.64,y:0.26}, rElbow:{x:0.65,y:0.34} }, 300, "neutral", "flat"),
    neutral(),
  ],
  after: [
    kf({ rWrist:{x:0.64,y:0.26}, rElbow:{x:0.65,y:0.34} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.68,y:0.24}, rElbow:{x:0.66,y:0.32} }, 300, "neutral", "flat"),
    neutral(),
  ],
  always: [
    kf({ rWrist:{x:0.68,y:0.28}, rElbow:{x:0.67,y:0.36} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.64,y:0.26}, rElbow:{x:0.66,y:0.34} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.68,y:0.28}, rElbow:{x:0.67,y:0.36} }, 250, "neutral", "point"),
    neutral(),
  ],
  never: [
    kf({ rWrist:{x:0.68,y:0.26}, rElbow:{x:0.67,y:0.34} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.70,y:0.30}, rElbow:{x:0.68,y:0.37} }, 300, "neutral", "fist"),
    neutral(),
  ],

  // ── EDUCATION ──────────────────────────────────────────────────────────────
  school: [
    kf({ lWrist:{x:0.44,y:0.26}, lElbow:{x:0.40,y:0.34}, rWrist:{x:0.56,y:0.26}, rElbow:{x:0.60,y:0.34} }, 280, "flat", "flat"),
    kf({ lWrist:{x:0.42,y:0.24}, rWrist:{x:0.58,y:0.24} }, 280, "flat", "flat"),
    neutral(),
  ],
  student: [
    kf({ lWrist:{x:0.44,y:0.22}, rWrist:{x:0.56,y:0.22}, lElbow:{x:0.40,y:0.32}, rElbow:{x:0.60,y:0.32} }, 350, "flat", "flat"),
    kf({ lWrist:{x:0.44,y:0.28}, rWrist:{x:0.56,y:0.28} }, 350, "flat", "flat"),
    neutral(),
  ],
  teacher: [
    kf({ lWrist:{x:0.44,y:0.20}, lElbow:{x:0.40,y:0.30}, rWrist:{x:0.56,y:0.20}, rElbow:{x:0.60,y:0.30} }, 300, "pinch", "pinch"),
    kf({ lWrist:{x:0.42,y:0.22}, rWrist:{x:0.58,y:0.22} }, 300, "pinch", "pinch"),
    neutral(),
  ],
  lecture: [
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.66,y:0.32} }, 250, "neutral", "flat"),
    kf({ rWrist:{x:0.64,y:0.18}, rElbow:{x:0.64,y:0.30} }, 250, "neutral", "point"),
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.66,y:0.32} }, 250, "neutral", "flat"),
    neutral(),
  ],
  class: [
    kf({ lWrist:{x:0.44,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.56,y:0.28}, rElbow:{x:0.60,y:0.36} }, 300, "curl", "curl"),
    kf({ lWrist:{x:0.46,y:0.28}, rWrist:{x:0.54,y:0.28} }, 300, "curl", "curl"),
    neutral(),
  ],
  book: [
    kf({ lWrist:{x:0.46,y:0.32}, lElbow:{x:0.40,y:0.38}, rWrist:{x:0.54,y:0.32}, rElbow:{x:0.60,y:0.38} }, 300, "flat", "flat"),
    kf({ lWrist:{x:0.44,y:0.30}, rWrist:{x:0.56,y:0.30} }, 300, "flat", "flat"),
    neutral(),
  ],
  question: [
    kf({ rWrist:{x:0.66,y:0.20}, rElbow:{x:0.66,y:0.30} }, 300, "neutral", "point"),
    kf({ rWrist:{x:0.66,y:0.24}, rElbow:{x:0.66,y:0.33} }, 300, "neutral", "curl"),
    neutral(),
  ],
  answer: [
    kf({ lWrist:{x:0.46,y:0.22}, lElbow:{x:0.40,y:0.30}, rWrist:{x:0.54,y:0.22}, rElbow:{x:0.60,y:0.30} }, 300, "point", "point"),
    kf({ lWrist:{x:0.44,y:0.26}, rWrist:{x:0.56,y:0.26} }, 300, "point", "point"),
    neutral(),
  ],
  exam: [
    kf({ lWrist:{x:0.44,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.60,y:0.24}, rElbow:{x:0.63,y:0.32} }, 300, "flat", "pinch"),
    kf({ rWrist:{x:0.58,y:0.28}, rElbow:{x:0.62,y:0.35} }, 300, "flat", "pinch"),
    neutral(),
  ],
  topic: [
    kf({ rWrist:{x:0.64,y:0.22}, rElbow:{x:0.65,y:0.32} }, 300, "neutral", "l_shape"),
    kf({ rWrist:{x:0.66,y:0.24}, rElbow:{x:0.66,y:0.33} }, 300, "neutral", "l_shape"),
    neutral(),
  ],
  concept: [
    kf({ lWrist:{x:0.44,y:0.24}, lElbow:{x:0.40,y:0.32}, rWrist:{x:0.60,y:0.22}, rElbow:{x:0.63,y:0.30} }, 300, "point", "curl"),
    kf({ rWrist:{x:0.62,y:0.20}, rElbow:{x:0.64,y:0.29} }, 300, "point", "point"),
    neutral(),
  ],

  // ── SCIENCE / MATH ─────────────────────────────────────────────────────────
  mathematics: [
    kf({ lWrist:{x:0.46,y:0.30}, lElbow:{x:0.40,y:0.37}, rWrist:{x:0.54,y:0.30}, rElbow:{x:0.60,y:0.37} }, 300, "three", "three"),
    kf({ lWrist:{x:0.44,y:0.32}, rWrist:{x:0.56,y:0.32} }, 300, "three", "three"),
    neutral(),
  ],
  science: [
    kf({ lWrist:{x:0.46,y:0.26}, lElbow:{x:0.40,y:0.34}, rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.34} }, 300, "ok", "ok"),
    kf({ lWrist:{x:0.48,y:0.28}, rWrist:{x:0.52,y:0.28} }, 300, "ok", "ok"),
    neutral(),
  ],
  physics: [
    kf({ lWrist:{x:0.46,y:0.26}, lElbow:{x:0.40,y:0.34}, rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.34} }, 300, "peace", "peace"),
    kf({ lWrist:{x:0.44,y:0.28}, rWrist:{x:0.56,y:0.28} }, 300, "peace", "peace"),
    neutral(),
  ],
  chemistry: [
    kf({ lWrist:{x:0.46,y:0.26}, lElbow:{x:0.40,y:0.34}, rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.34} }, 300, "curl", "curl"),
    kf({ lWrist:{x:0.48,y:0.24}, rWrist:{x:0.52,y:0.24} }, 300, "curl", "curl"),
    neutral(),
  ],
  biology: [
    kf({ lWrist:{x:0.46,y:0.26}, lElbow:{x:0.40,y:0.34}, rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.34} }, 300, "three", "three"),
    kf({ lWrist:{x:0.44,y:0.30}, rWrist:{x:0.56,y:0.30} }, 300, "three", "three"),
    neutral(),
  ],
  english: [
    kf({ lWrist:{x:0.46,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.54,y:0.28}, rElbow:{x:0.60,y:0.36} }, 400, "flat", "flat"),
    neutral(),
  ],
  history: [
    kf({ rWrist:{x:0.64,y:0.24}, rElbow:{x:0.65,y:0.33} }, 300, "neutral", "fist"),
    kf({ rWrist:{x:0.62,y:0.26}, rElbow:{x:0.64,y:0.34} }, 300, "neutral", "flat"),
    neutral(),
  ],
  important: [
    kf({ lWrist:{x:0.46,y:0.24}, lElbow:{x:0.40,y:0.32}, rWrist:{x:0.54,y:0.24}, rElbow:{x:0.60,y:0.32} }, 300, "pinch", "pinch"),
    kf({ lWrist:{x:0.46,y:0.28}, rWrist:{x:0.54,y:0.28} }, 300, "pinch", "pinch"),
    neutral(),
  ],
  remember: [
    kf({ rWrist:{x:0.54,y:0.12}, rElbow:{x:0.60,y:0.22} }, 300, "neutral", "thumbsup"),
    kf({ rWrist:{x:0.64,y:0.20}, rElbow:{x:0.64,y:0.30} }, 300, "neutral", "thumbsup"),
    neutral(),
  ],
  forget: [
    kf({ rWrist:{x:0.54,y:0.12}, rElbow:{x:0.60,y:0.22} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.68,y:0.18}, rElbow:{x:0.66,y:0.28} }, 300, "neutral", "five"),
    neutral(),
  ],
  example: [
    kf({ lWrist:{x:0.46,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.64,y:0.22}, rElbow:{x:0.65,y:0.30} }, 300, "flat", "point"),
    kf({ rWrist:{x:0.68,y:0.22}, rElbow:{x:0.66,y:0.30} }, 300, "flat", "point"),
    neutral(),
  ],
  problem: [
    kf({ lWrist:{x:0.46,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.60,y:0.24}, rElbow:{x:0.62,y:0.32} }, 300, "fist", "fist"),
    kf({ lWrist:{x:0.44,y:0.30}, rWrist:{x:0.62,y:0.26} }, 300, "fist", "fist"),
    neutral(),
  ],
  solution: [
    kf({ lWrist:{x:0.46,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.54,y:0.28}, rElbow:{x:0.60,y:0.36} }, 300, "flat", "point"),
    kf({ lWrist:{x:0.44,y:0.26}, rWrist:{x:0.56,y:0.26} }, 300, "flat", "point"),
    neutral(),
  ],

  // ── DESCRIPTORS ────────────────────────────────────────────────────────────
  big: [
    kf({ lWrist:{x:0.34,y:0.30}, lElbow:{x:0.36,y:0.38}, rWrist:{x:0.66,y:0.30}, rElbow:{x:0.64,y:0.38} }, 500, "flat", "flat"),
    neutral(),
  ],
  small: [
    kf({ lWrist:{x:0.46,y:0.30}, rWrist:{x:0.54,y:0.30}, lElbow:{x:0.42,y:0.37}, rElbow:{x:0.58,y:0.37} }, 500, "flat", "flat"),
    neutral(),
  ],
  easy: [
    kf({ lWrist:{x:0.46,y:0.30}, lElbow:{x:0.40,y:0.37}, rWrist:{x:0.58,y:0.26}, rElbow:{x:0.62,y:0.34} }, 300, "flat", "flat"),
    kf({ rWrist:{x:0.60,y:0.24}, rElbow:{x:0.63,y:0.32} }, 300, "flat", "flat"),
    neutral(),
  ],
  difficult: [
    kf({ lWrist:{x:0.46,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.60,y:0.24}, rElbow:{x:0.63,y:0.32} }, 300, "fist", "fist"),
    kf({ lWrist:{x:0.44,y:0.30}, rWrist:{x:0.62,y:0.26} }, 300, "fist", "fist"),
    neutral(),
  ],
  correct: [
    kf({ rWrist:{x:0.64,y:0.24}, rElbow:{x:0.66,y:0.32} }, 500, "neutral", "thumbsup"),
    neutral(),
  ],
  wrong: [
    kf({ lWrist:{x:0.48,y:0.28}, rWrist:{x:0.52,y:0.28}, lElbow:{x:0.42,y:0.34}, rElbow:{x:0.58,y:0.34} }, 300, "point", "point"),
    kf({ lWrist:{x:0.50,y:0.28}, rWrist:{x:0.50,y:0.28} }, 300, "point", "point"),
    neutral(),
  ],
  same: [
    kf({ lWrist:{x:0.46,y:0.32}, rWrist:{x:0.54,y:0.32}, lElbow:{x:0.40,y:0.38}, rElbow:{x:0.60,y:0.38} }, 500, "point", "point"),
    neutral(),
  ],
  different: [
    kf({ lWrist:{x:0.44,y:0.30}, rWrist:{x:0.56,y:0.30}, lElbow:{x:0.40,y:0.37}, rElbow:{x:0.60,y:0.37} }, 300, "point", "point"),
    kf({ lWrist:{x:0.40,y:0.32}, rWrist:{x:0.60,y:0.32} }, 300, "point", "point"),
    neutral(),
  ],

  // ── PHRASES / DISCOURSE ────────────────────────────────────────────────────
  please: [
    kf({ rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.34} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.56,y:0.28}, rElbow:{x:0.61,y:0.35} }, 300, "neutral", "flat"),
    neutral(),
  ],
  sorry: [
    kf({ rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.34} }, 500, "neutral", "fist"),
    neutral(),
  ],
  thank: [
    kf({ rWrist:{x:0.56,y:0.16}, rElbow:{x:0.62,y:0.26} }, 300, "neutral", "flat"),
    kf({ rWrist:{x:0.64,y:0.24}, rElbow:{x:0.65,y:0.32} }, 300, "neutral", "flat"),
    neutral(),
  ],
  welcome: [
    kf({ lWrist:{x:0.42,y:0.30}, lElbow:{x:0.38,y:0.38}, rWrist:{x:0.58,y:0.30}, rElbow:{x:0.62,y:0.38} }, 300, "flat", "flat"),
    kf({ lWrist:{x:0.44,y:0.28}, rWrist:{x:0.56,y:0.28} }, 300, "flat", "flat"),
    neutral(),
  ],
  finish: [
    kf({ lWrist:{x:0.44,y:0.28}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.56,y:0.28}, rElbow:{x:0.60,y:0.36} }, 300, "five", "five"),
    kf({ lWrist:{x:0.42,y:0.32}, rWrist:{x:0.58,y:0.32} }, 300, "five", "five"),
    neutral(),
  ],
  start: [
    kf({ lWrist:{x:0.46,y:0.30}, lElbow:{x:0.40,y:0.37}, rWrist:{x:0.56,y:0.26}, rElbow:{x:0.61,y:0.33} }, 300, "flat", "point"),
    kf({ rWrist:{x:0.60,y:0.24} }, 300, "flat", "point"),
    neutral(),
  ],
  stop: [
    kf({ lWrist:{x:0.46,y:0.30}, lElbow:{x:0.40,y:0.37}, rWrist:{x:0.54,y:0.26}, rElbow:{x:0.60,y:0.33} }, 400, "flat", "flat"),
    neutral(),
  ],
  continue: [
    kf({ lWrist:{x:0.46,y:0.30}, lElbow:{x:0.40,y:0.36}, rWrist:{x:0.58,y:0.28}, rElbow:{x:0.62,y:0.34} }, 250, "fist", "fist"),
    kf({ lWrist:{x:0.48,y:0.28}, rWrist:{x:0.60,y:0.26} }, 250, "fist", "fist"),
    neutral(),
  ],
  next: [
    kf({ rWrist:{x:0.64,y:0.28}, rElbow:{x:0.66,y:0.36} }, 250, "neutral", "flat"),
    kf({ rWrist:{x:0.72,y:0.26}, rElbow:{x:0.68,y:0.33} }, 300, "neutral", "flat"),
    neutral(),
  ],

  // ── DEFAULT ────────────────────────────────────────────────────────────────
  _default: [
    kf({ lWrist:{x:0.38,y:0.36}, rWrist:{x:0.62,y:0.36} }, 250, "neutral", "neutral"),
    kf({ lWrist:{x:0.36,y:0.34}, rWrist:{x:0.64,y:0.34} }, 250, "neutral", "neutral"),
    neutral(),
  ],
};

export function getSignAnimation(word: string): SignAnimation {
  const key = word.toLowerCase().replace(/[^a-z]/g, "");
  return SIGNS[key] || SIGNS["_default"];
}

export function wordsToAnimations(words: string[]): Array<{ word: string; animation: SignAnimation }> {
  return words.map(word => ({ word, animation: getSignAnimation(word) }));
}
