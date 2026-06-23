import { useState, useCallback } from "react";
import { Download, Play, Film, RefreshCw, FileText, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import ISLAnimator from "@/components/ISLAnimator";
import { wordsToAnimations } from "@/lib/islData";

interface VideoPlayerProps {
  originalUrl?: string;
  outputUrl?: string;
  outputFileName?: string;
  isProcessing?: boolean;
  islWords?: string[];
  transcript?: string;        // full English transcript from STT
}

const VideoPlayer = ({
  originalUrl,
  outputUrl,
  outputFileName,
  isProcessing = false,
  islWords = [],
  transcript = "",
}: VideoPlayerProps) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationDone, setAnimationDone] = useState(false);

  const sequence = wordsToAnimations(islWords);

  // ISL words joined as a readable English sentence
  const islSentence = islWords.join(" ");

  const handlePlay = useCallback(() => {
    setIsAnimating(true);
    setAnimationDone(false);
  }, []);

  const handleComplete = useCallback(() => {
    setIsAnimating(false);
    setAnimationDone(true);
  }, []);

  const handleReplay = useCallback(() => {
    setIsAnimating(false);
    setTimeout(() => {
      setIsAnimating(true);
      setAnimationDone(false);
    }, 50);
  }, []);

  const handleDownload = () => {
    if (!outputUrl) return;
    const a = document.createElement("a");
    a.href = outputUrl;
    a.download = outputFileName || "isl-animation.mp4";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const hasISL = islWords.length > 0;

  return (
    <div className="sl-surface p-6 space-y-6">
      <h2 className="text-lg font-semibold sl-heading">Video Output</h2>

      {/* ── Video panels side by side ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Original Video */}
        <div>
          <p className="text-sm font-medium text-foreground mb-2">Original Lecture</p>
          <div className="aspect-video rounded-lg bg-muted border overflow-hidden flex items-center justify-center">
            {originalUrl ? (
              <video
                src={originalUrl}
                controls
                className="w-full h-full object-contain"
                aria-label="Original uploaded lecture video"
              />
            ) : (
              <div className="text-center p-6">
                <Play className="w-10 h-10 text-muted-foreground mx-auto mb-2" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">Upload a video to preview</p>
              </div>
            )}
          </div>
        </div>

        {/* ISL Animation */}
        <div>
          <p className="text-sm font-medium text-foreground mb-2">ISL Animation Output</p>
          <div className="aspect-video rounded-lg bg-[#0f172a] border border-slate-700 overflow-hidden flex items-center justify-center relative">
            {isProcessing ? (
              <div className="text-center p-6" role="status" aria-live="polite">
                <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto mb-3" aria-hidden="true" />
                <p className="text-sm font-medium text-white">Generating Animation…</p>
                <p className="text-xs text-slate-400 mt-1">Translating to ISL signs</p>
              </div>
            ) : hasISL ? (
              <ISLAnimator
                sequence={sequence}
                isPlaying={isAnimating}
                onComplete={handleComplete}
                showWord={true}
              />
            ) : (
              <div className="text-center p-6">
                <Film className="w-10 h-10 text-slate-500 mx-auto mb-2" aria-hidden="true" />
                <p className="text-sm text-slate-400">ISL animation will appear here</p>
              </div>
            )}
          </div>

          {/* Animation playback controls */}
          {hasISL && !isProcessing && (
            <div className="mt-3 flex gap-2">
              {!isAnimating && !animationDone && (
                <Button onClick={handlePlay} className="flex-1" size="sm">
                  <Play className="w-4 h-4 mr-2" />
                  Play ISL Animation
                </Button>
              )}
              {isAnimating && (
                <Button disabled className="flex-1" size="sm" variant="secondary">
                  <div className="w-3 h-3 rounded-full border-2 border-primary/30 border-t-primary animate-spin mr-2" />
                  Animating…
                </Button>
              )}
              {animationDone && (
                <Button onClick={handleReplay} className="flex-1" size="sm" variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Replay Animation
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Speech-to-Text English Transcript ────────────────────────────── */}
      {(transcript || isProcessing) && (
        <div className="rounded-xl border bg-muted/40 overflow-hidden">
          {/* Header row */}
          <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/60">
            <FileText className="w-4 h-4 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground">
              Speech to Text — English Transcript
            </span>
            {transcript && (
              <span className="ml-auto text-xs text-muted-foreground">
                {transcript.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            )}
          </div>

          {/* Transcript body */}
          <div className="px-4 py-3">
            {isProcessing && !transcript ? (
              <p className="text-sm text-muted-foreground italic animate-pulse">
                Transcribing speech… please wait
              </p>
            ) : (
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {transcript}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── ISL Translation — English text form ──────────────────────────── */}
      {(hasISL || isProcessing) && (
        <div className="rounded-xl border bg-muted/40 overflow-hidden">
          {/* Header row */}
          <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/60">
            <Languages className="w-4 h-4 text-accent shrink-0" />
            <span className="text-sm font-semibold text-foreground">
              ISL Translation — English Word Sequence
            </span>
            {hasISL && (
              <span className="ml-auto text-xs text-muted-foreground">
                {islWords.length} signs
              </span>
            )}
          </div>

          {/* ISL text body — shown as plain readable English */}
          <div className="px-4 py-3 space-y-3">
            {isProcessing && !hasISL ? (
              <p className="text-sm text-muted-foreground italic animate-pulse">
                Translating to ISL word order…
              </p>
            ) : (
              <>
                {/* Full sentence view */}
                <p className="text-sm text-foreground leading-relaxed font-medium">
                  {islSentence}
                </p>

                {/* Divider */}
                <div className="border-t pt-2">
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-semibold">
                    Individual Signs
                  </p>
                  {/* Word chips — secondary display */}
                  <div className="flex flex-wrap gap-1.5">
                    {islWords.map((word, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent/10 text-accent border border-accent/25"
                      >
                        <span className="text-accent/50 font-normal">{i + 1}.</span>
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Download button */}
      {outputUrl && !isProcessing && (
        <div className="flex justify-end">
          <Button
            variant="default"
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
            onClick={handleDownload}
          >
            <Download className="w-4 h-4 mr-2" aria-hidden="true" />
            Download ISL Video
          </Button>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
