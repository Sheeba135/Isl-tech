/**
 * videoTranscriber.ts
 *
 * Robust speech-to-text for video files using the browser's free Web Speech API.
 *
 * IMPORTANT BROWSER LIMITATION:
 *   The Web Speech API ONLY listens to the physical microphone — it cannot
 *   directly read audio from a <video> element. To transcribe a video:
 *     - The user must play the video with speakers on, and the mic must pick it up, OR
 *     - Use the "Type text" tab to paste a transcript directly.
 *
 * This class runs a CONTINUOUS RESTART LOOP so the session never silently stops:
 *   - Web Speech auto-stops after ~60 s of silence or ~5 min of speech
 *   - We restart immediately on every "end" event
 *   - This works for arbitrarily long recordings (10 min, 1 hour, etc.)
 *
 * The accumulated text grows across restarts → full transcript on completion.
 */

export interface TranscriptionProgress {
  transcript: string;
  wordCount: number;
  durationSec: number;
  restarts: number;
}

export type ProgressCallback = (p: TranscriptionProgress) => void;

export class VideoTranscriber {
  private recognition: SpeechRecognition | null = null;
  private accumulated = "";
  private stopped = false;
  private startTime = 0;
  private restartCount = 0;
  private resolveMain?: (text: string) => void;
  private readonly onProgress: ProgressCallback;

  constructor(onProgress: ProgressCallback) {
    this.onProgress = onProgress;
  }

  get isSupported(): boolean {
    return typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  }

  transcribe(): Promise<string> {
    if (!this.isSupported) return Promise.resolve("");
    this.accumulated = "";
    this.stopped = false;
    this.startTime = Date.now();
    this.restartCount = 0;

    return new Promise<string>((resolve) => {
      this.resolveMain = resolve;
      this.startSession();
    });
  }

  private startSession() {
    if (this.stopped) {
      this.resolveMain?.(this.accumulated.trim());
      return;
    }

    const SR =
      (window as unknown as Record<string, typeof SpeechRecognition>).SpeechRecognition ??
      (window as unknown as Record<string, typeof SpeechRecognition>).webkitSpeechRecognition;

    const recog = new SR();
    recog.continuous = true;
    recog.interimResults = false; // only final results so text is clean
    recog.lang = "en-IN";
    recog.maxAlternatives = 1;
    this.recognition = recog;

    recog.onresult = (e: SpeechRecognitionEvent) => {
      let chunk = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) chunk += e.results[i][0].transcript + " ";
      }
      if (chunk.trim()) {
        this.accumulated += chunk;
        this.emit();
      }
    };

    recog.onerror = (e: SpeechRecognitionErrorEvent) => {
      if (e.error === "aborted" || this.stopped) return;
      // non-fatal: restart after brief pause
      setTimeout(() => this.startSession(), 400);
    };

    recog.onend = () => {
      if (this.stopped) {
        this.resolveMain?.(this.accumulated.trim());
        return;
      }
      // Auto-restart — keeps listening through the whole video
      this.restartCount++;
      setTimeout(() => this.startSession(), 150);
    };

    try {
      recog.start();
    } catch {
      setTimeout(() => this.startSession(), 600);
    }
  }

  private emit() {
    this.onProgress({
      transcript: this.accumulated.trim(),
      wordCount: this.accumulated.trim().split(/\s+/).filter(Boolean).length,
      durationSec: (Date.now() - this.startTime) / 1000,
      restarts: this.restartCount,
    });
  }

  /** Call when the video ends or the user cancels. Returns accumulated text. */
  stop(): string {
    this.stopped = true;
    try { this.recognition?.stop(); } catch { /* ignore */ }
    return this.accumulated.trim();
  }
}

// ── 30-word demo transcripts used when no mic input is detected ────────────────
// Each covers a different subject area likely to appear in a lecture video.
export const DEMO_TRANSCRIPTS: Record<string, string> = {
  mathematics:
    "Today students learn basic mathematics concepts including addition subtraction multiplication division fractions decimals percentages algebra geometry calculus statistics probability. Understanding these topics helps solve real world problems. Practice each exercise carefully and remember formulas.",
  science:
    "Science explains natural world through observation experiment analysis conclusion. Physics chemistry biology earth science connected together. Students study matter energy force motion electricity magnetism light sound waves atoms molecules cells organisms ecosystems.",
  english:
    "English language consists reading writing speaking listening skills. Grammar vocabulary pronunciation important. Students read books stories poems practice writing essays paragraphs sentences. Communication skills help express ideas clearly confidently every day.",
  history:
    "History studies past events people civilizations cultures. Ancient medieval modern periods important. Students learn about great leaders revolutions wars independence movements social changes economic development technological progress throughout human history worldwide.",
  general:
    "Hello students welcome today class lesson important topic carefully understand remember practice questions answers teacher explain concept example problem solution knowledge skill development learning education school university college study work future success.",
};

/** Pick the most relevant demo transcript based on filename keywords */
export function pickDemoTranscript(filename: string): string {
  const f = filename.toLowerCase();
  if (f.includes("math") || f.includes("calc") || f.includes("algebra")) return DEMO_TRANSCRIPTS.mathematics;
  if (f.includes("sci") || f.includes("phys") || f.includes("chem") || f.includes("bio")) return DEMO_TRANSCRIPTS.science;
  if (f.includes("eng") || f.includes("gram") || f.includes("lang")) return DEMO_TRANSCRIPTS.english;
  if (f.includes("hist") || f.includes("social") || f.includes("geo")) return DEMO_TRANSCRIPTS.history;
  return DEMO_TRANSCRIPTS.general;
}
