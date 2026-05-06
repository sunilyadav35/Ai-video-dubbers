import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Wand2, Loader2, CheckCircle2 } from "lucide-react";
import { Sidebar } from "@/components/dubber/Sidebar";
import { UploadCard } from "@/components/dubber/UploadCard";
import { LanguageSelector } from "@/components/dubber/LanguageSelector";
import { VoiceSelector } from "@/components/dubber/VoiceSelector";
import { ProgressStepper, STEPS } from "@/components/dubber/ProgressStepper";
import { VideoPreview } from "@/components/dubber/VideoPreview";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Dubly — AI Video Dubbing in any language" },
      {
        name: "description",
        content:
          "Upload a video and get AI-dubbed voice translations in Hindi, English, French, or Spanish in minutes.",
      },
    ],
  }),
});

function Index() {
  const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("en");
  const [voice, setVoice] = useState("female");
  const [step, setStep] = useState<number>(-1); // -1 idle, 0..4 active, 5 done
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [dubbedUrl, setDubbedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const taskIdRef = useRef<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const processing = step >= 0 && step < STEPS.length;
  const done = step >= STEPS.length;

  useEffect(() => {
    if (!file) {
      setOriginalUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setOriginalUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const statusToStep = (status: string) => {
    switch (status) {
      case "uploading":
        return 0;
      case "transcribing":
        return 1;
      case "translating":
        return 2;
      case "merging":
        return 4;
      case "done":
        return STEPS.length;
      default:
        return Math.max(0, Math.min(STEPS.length - 1, step));
    }
  };

  const pollStatus = async (taskId: string) => {
    try {
      const response = await fetch(`${API_BASE}/status/${encodeURIComponent(taskId)}`);
      if (!response.ok) {
        throw new Error(`Status request failed (${response.status})`);
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      if (data.status === "error") {
        throw new Error(data.error || "Processing failed");
      }

      setStep(statusToStep(data.status));

      if (data.status === "done") {
        setDubbedUrl(data.output ?? null);
        return;
      }

      timerRef.current = window.setTimeout(() => pollStatus(taskId), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStep(-1);
      taskIdRef.current = null;
    }
  };

  const start = async () => {
    if (!file || processing) return;
    setError(null);
    setDubbedUrl(null);
    setStep(0);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", language);

    try {
      const response = await fetch(`${API_BASE}/dub`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`);
      }

      const data = await response.json();
      if (!data.task_id) {
        throw new Error(data.error || "Missing task ID from backend");
      }

      taskIdRef.current = data.task_id;
      pollStatus(data.task_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStep(-1);
    }
  };

  const reset = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStep(-1);
    setDubbedUrl(null);
    setError(null);
    taskIdRef.current = null;
  };

  const ctaLabel = useMemo(() => {
    if (processing) return "Processing…";
    if (done) return "Start new dub";
    return "Generate AI Dub";
  }, [processing, done]);

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          {/* Header */}
          <header className="flex items-start justify-between gap-4 mb-10 animate-fade-in">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full glass mb-4">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Powered by neural voice models</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight">
                Dub any video into <span className="text-gradient">any voice</span>
              </h1>
              <p className="text-muted-foreground mt-3 max-w-xl">
                Upload, choose a language and voice, and get a perfectly lip-synced AI-dubbed video in
                minutes.
              </p>
            </div>
          </header>

          <div className="grid lg:grid-cols-5 gap-6">
            {/* Left: configuration */}
            <section className="lg:col-span-3 space-y-6 animate-slide-up">
              <UploadCard file={file} onFile={setFile} disabled={processing} />

              <div className="glass rounded-3xl p-6 grid sm:grid-cols-2 gap-6">
                <LanguageSelector value={language} onChange={setLanguage} disabled={processing} />
                <VoiceSelector value={voice} onChange={setVoice} disabled={processing} />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={done ? reset : start}
                    disabled={!file || processing}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold shadow-glow hover:opacity-95 hover:scale-[1.02] active:scale-[0.99] transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {processing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : done ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    {ctaLabel}
                  </button>
                  {file && !processing && !done && (
                    <button
                      onClick={() => setFile(null)}
                      className="px-5 py-3.5 rounded-2xl glass font-medium hover:bg-muted/50 transition"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {error && (
                  <div className="text-sm text-destructive">{error}</div>
                )}
              </div>
            </section>

            {/* Right: pipeline */}
            <section className="lg:col-span-2 animate-slide-up">
              <ProgressStepper currentStep={step} />
            </section>
          </div>

          {/* Previews */}
          {(originalUrl || processing || done) && (
            <section className="mt-10 animate-fade-in">
              <h2 className="font-display font-semibold text-xl mb-4">Preview</h2>
              <div className="grid md:grid-cols-2 gap-5">
                <VideoPreview title="Original" subtitle="Source upload" src={originalUrl} badge="Source" />
                <VideoPreview
                  title="Dubbed"
                  subtitle={done ? "Ready to download" : "Will appear when ready"}
                  src={done ? dubbedUrl : null}
                  loading={processing}
                  downloadable={done}
                  badge="AI"
                />
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
