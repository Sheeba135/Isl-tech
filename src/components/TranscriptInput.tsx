import { useState } from "react";
import { Mic, Type, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { cn } from "@/lib/utils";

interface TranscriptInputProps {
  onTranslate: (text: string) => void;
}

const EXAMPLE_TEXTS = [
  "Hello students, today we learn mathematics.",
  "The teacher explains science concepts to the class.",
  "Please come to school tomorrow for the exam.",
];

const TranscriptInput = ({ onTranslate }: TranscriptInputProps) => {
  const [tab, setTab] = useState<"text" | "voice">("text");
  const [text, setText] = useState("");
  const { isListening, fullTranscript, error, isSupported, start, stop, reset } = useSpeechToText();

  const handleTranslateText = () => {
    if (text.trim()) onTranslate(text.trim());
  };

  const handleTranslateVoice = () => {
    if (fullTranscript.trim()) {
      onTranslate(fullTranscript.trim());
      reset();
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stop();
    } else {
      reset();
      start();
    }
  };

  return (
    <div className="sl-surface p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold sl-heading">Quick Text Translation</h2>
          <p className="text-sm sl-subtext mt-0.5">No video? Type or speak text directly to generate ISL signs</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit mb-4">
        <button
          onClick={() => setTab("text")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
            tab === "text" ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Type className="w-4 h-4" />
          Type Text
        </button>
        <button
          onClick={() => setTab("voice")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
            tab === "voice" ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Mic className="w-4 h-4" />
          Voice Input
        </button>
      </div>

      {tab === "text" && (
        <div className="space-y-3">
          <Textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Type or paste lecture text here… e.g. 'Today we will learn about photosynthesis in plants.'"
            className="min-h-[100px] resize-none"
            aria-label="Enter text to translate to ISL"
          />

          {/* Quick examples */}
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_TEXTS.map((ex, i) => (
              <button
                key={i}
                onClick={() => setText(ex)}
                className="text-xs px-3 py-1.5 rounded-full border border-dashed border-primary/40 text-primary/70 hover:border-primary hover:text-primary transition-colors"
              >
                Example {i + 1}
              </button>
            ))}
          </div>

          <Button
            onClick={handleTranslateText}
            disabled={!text.trim()}
            className="w-full"
            size="lg"
          >
            Translate to ISL
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}

      {tab === "voice" && (
        <div className="space-y-4">
          {!isSupported && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">
                ⚠ Speech recognition requires Chrome or Edge browser.
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Live transcript area */}
          <div className={cn(
            "min-h-[100px] p-4 rounded-lg border bg-muted/30 text-sm transition-all",
            isListening && "border-primary/50 bg-primary/5"
          )}>
            {fullTranscript ? (
              <p className="text-foreground leading-relaxed">{fullTranscript}</p>
            ) : (
              <p className="text-muted-foreground italic">
                {isListening ? "Listening… speak clearly into your microphone" : "Press the mic button to start speaking"}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleMicToggle}
              disabled={!isSupported}
              variant={isListening ? "destructive" : "default"}
              className="flex-1"
            >
              <Mic className={cn("w-4 h-4 mr-2", isListening && "animate-pulse")} />
              {isListening ? "Stop Recording" : "Start Recording"}
            </Button>

            <Button
              onClick={handleTranslateVoice}
              disabled={!fullTranscript.trim() || isListening}
              variant="outline"
              className="flex-1"
            >
              Translate to ISL
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TranscriptInput;
