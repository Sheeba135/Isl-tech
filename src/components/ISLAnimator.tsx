import { useEffect, useRef, useCallback } from "react";
import { drawPose, interpolatePoses } from "@/lib/islRenderer";
import type { DrawOptions } from "@/lib/islRenderer";
import type { HandShape } from "@/lib/islRenderer";
import type { Pose, SignAnimation } from "@/lib/islData";

interface ISLAnimatorProps {
  sequence: Array<{ word: string; animation: SignAnimation }>;
  isPlaying: boolean;
  onComplete?: () => void;
  className?: string;
  showWord?: boolean;
}

const NEUTRAL_POSE: Pose = {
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

const ISLAnimator = ({
  sequence,
  isPlaying,
  onComplete,
  className = "",
  showWord = true,
}: ISLAnimatorProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const seqRef = useRef(sequence);
  const playingRef = useRef(isPlaying);

  seqRef.current = sequence;
  playingRef.current = isPlaying;

  const drawIdle = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawPose(ctx, NEUTRAL_POSE, {
      width: canvas.width,
      height: canvas.height,
      showWord: false,
      lHandShape: "neutral",
      rHandShape: "neutral",
    });
    ctx.font = "bold 13px monospace";
    ctx.fillStyle = "rgba(96,165,250,0.55)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ISL ANIMATOR READY", canvas.width / 2, canvas.height - 18);
  }, []);

  const startAnimation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    cancelAnimationFrame(rafRef.current);

    const seq = seqRef.current;
    if (!seq.length) return;

    // Flatten all keyframes into a flat list of transitions
    type Frame = {
      fromPose: Pose; toPose: Pose;
      fromLH: HandShape; toLH: HandShape;
      fromRH: HandShape; toRH: HandShape;
      duration: number; word: string;
    };
    const frames: Frame[] = [];

    for (const { word, animation } of seq) {
      for (let i = 0; i < animation.length; i++) {
        const cur = animation[i];
        const nxt = animation[Math.min(i + 1, animation.length - 1)];
        frames.push({
          fromPose: cur.pose,
          toPose: nxt.pose,
          fromLH: (cur.lHand ?? "neutral") as HandShape,
          toLH: (nxt.lHand ?? "neutral") as HandShape,
          fromRH: (cur.rHand ?? "neutral") as HandShape,
          toRH: (nxt.rHand ?? "neutral") as HandShape,
          duration: cur.duration,
          word,
        });
      }
    }

    let frameIdx = 0;
    let frameStart = performance.now();

    const tick = (now: number) => {
      if (!playingRef.current || frameIdx >= frames.length) {
        if (frameIdx >= frames.length) onComplete?.();
        return;
      }

      const frame = frames[frameIdx];
      const elapsed = now - frameStart;
      const t = Math.min(elapsed / frame.duration, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const pose = t >= 1
        ? frame.toPose
        : interpolatePoses(frame.fromPose, frame.toPose, t);

      // Interpolate hand shapes: switch halfway through the transition
      const lHand = ease < 0.5 ? frame.fromLH : frame.toLH;
      const rHand = ease < 0.5 ? frame.fromRH : frame.toRH;

      const drawOpts: DrawOptions = {
        width: canvas.width,
        height: canvas.height,
        currentWord: frame.word,
        showWord,
        lHandShape: lHand,
        rHandShape: rHand,
      };
      drawPose(ctx, pose, drawOpts);

      if (t >= 1) {
        frameIdx++;
        frameStart = now;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [onComplete, showWord]);

  useEffect(() => {
    drawIdle();
  }, [drawIdle]);

  useEffect(() => {
    if (isPlaying && sequence.length > 0) {
      startAnimation();
    } else {
      cancelAnimationFrame(rafRef.current);
      if (!isPlaying) drawIdle();
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, sequence, startAnimation, drawIdle]);

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={390}
      className={`w-full h-full object-contain ${className}`}
      aria-label="Indian Sign Language animation with detailed hand shapes"
    />
  );
};

export default ISLAnimator;
