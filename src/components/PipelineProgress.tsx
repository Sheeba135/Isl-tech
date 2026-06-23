import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type PipelineStep = {
  id: string;
  label: string;
  description: string;
  status: "pending" | "active" | "complete" | "error";
};

interface PipelineProgressProps {
  steps: PipelineStep[];
  currentStepIndex: number;
}

const PipelineProgress = ({ steps, currentStepIndex }: PipelineProgressProps) => {
  const progressPercent = steps.length > 0
    ? ((steps.filter(s => s.status === "complete").length) / steps.length) * 100
    : 0;

  return (
    <div className="sl-surface p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold sl-heading">Processing Pipeline</h2>
        <span className="text-sm font-medium sl-subtext" aria-live="polite">
          Step {Math.min(currentStepIndex + 1, steps.length)} of {steps.length}
        </span>
      </div>

      {/* Overall progress bar */}
      <div className="h-2 bg-muted rounded-full mb-6 overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Overall translation progress">
        <div
          className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-700 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className={cn(
              "flex items-center gap-4 p-3 rounded-lg transition-all",
              step.status === "active" && "bg-primary/5 pipeline-active",
              step.status === "complete" && "bg-accent/5"
            )}
            role="listitem"
            aria-label={`${step.label}: ${step.status}`}
          >
            {/* Step indicator */}
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold transition-all",
              step.status === "complete" && "bg-accent text-accent-foreground",
              step.status === "active" && "bg-primary text-primary-foreground",
              step.status === "pending" && "bg-muted text-muted-foreground",
              step.status === "error" && "bg-destructive text-destructive-foreground"
            )}>
              {step.status === "complete" ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : step.status === "active" ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                idx + 1
              )}
            </div>

            {/* Step text */}
            <div className="flex-1 min-w-0">
              <p className={cn(
                "text-sm font-medium",
                step.status === "active" && "text-primary",
                step.status === "complete" && "text-accent",
                step.status === "pending" && "text-muted-foreground"
              )}>
                {step.label}
              </p>
              <p className="text-xs sl-subtext truncate">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PipelineProgress;
