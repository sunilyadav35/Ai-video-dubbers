import { Upload, FileText, Languages, Mic2, Film, Check, Loader2 } from "lucide-react";

export type StepStatus = "pending" | "active" | "done" | "error";

export const STEPS = [
  { id: "upload", label: "Uploading", icon: Upload },
  { id: "transcribe", label: "Transcribing", icon: FileText },
  { id: "translate", label: "Translating", icon: Languages },
  { id: "voice", label: "Generating Voice", icon: Mic2 },
  { id: "merge", label: "Merging Video", icon: Film },
] as const;

interface Props {
  currentStep: number; // -1 = idle, 0..4 active, 5 = done
}

export function ProgressStepper({ currentStep }: Props) {
  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-semibold text-lg">Processing pipeline</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {currentStep < 0
              ? "Waiting to start"
              : currentStep >= STEPS.length
                ? "All done!"
                : `Step ${currentStep + 1} of ${STEPS.length}`}
          </p>
        </div>
        <div className="text-2xl font-display font-bold text-gradient">
          {currentStep < 0 ? "0" : Math.min(100, Math.round(((currentStep + 1) / STEPS.length) * 100))}
          <span className="text-sm">%</span>
        </div>
      </div>

      <div className="space-y-1">
        {STEPS.map((step, i) => {
          const status: StepStatus =
            currentStep > i ? "done" : currentStep === i ? "active" : "pending";
          const Icon = step.icon;
          return (
            <div key={step.id} className="flex items-center gap-4 py-3">
              <div className="relative shrink-0">
                {status === "active" && (
                  <div className="absolute inset-0 rounded-full gradient-primary blur-md opacity-70 animate-glow-pulse" />
                )}
                <div
                  className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                    status === "done"
                      ? "bg-success text-success-foreground"
                      : status === "active"
                        ? "gradient-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {status === "done" ? (
                    <Check className="w-5 h-5" strokeWidth={3} />
                  ) : status === "active" ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div
                  className={`font-medium ${
                    status === "pending" ? "text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {step.label}
                </div>
                {status === "active" && (
                  <div className="mt-1.5 h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full w-1/3 gradient-primary rounded-full animate-shimmer"
                      style={{
                        backgroundSize: "200% 100%",
                        backgroundImage:
                          "linear-gradient(90deg, transparent, var(--primary), var(--primary-glow), transparent)",
                      }}
                    />
                  </div>
                )}
              </div>

              <div
                className={`text-xs font-medium uppercase tracking-wider ${
                  status === "done"
                    ? "text-success"
                    : status === "active"
                      ? "text-primary"
                      : "text-muted-foreground/60"
                }`}
              >
                {status === "done" ? "Done" : status === "active" ? "Working" : "Queued"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
