import { useCallback, useRef, useState } from "react";
import { UploadCloud, Film, X, AlertCircle } from "lucide-react";

const MAX_SIZE = 200 * 1024 * 1024; // 200MB

interface Props {
  file: File | null;
  onFile: (f: File | null) => void;
  disabled?: boolean;
}

export function UploadCard({ file, onFile, disabled }: Props) {
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handle = useCallback(
    (f: File | null) => {
      setError(null);
      if (!f) return onFile(null);
      if (!f.type.startsWith("video/")) return setError("Please upload a video file.");
      if (f.size > MAX_SIZE) return setError("File too large. Max 200MB.");
      onFile(f);
    },
    [onFile],
  );

  const fmt = (n: number) =>
    n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

  if (file) {
    return (
      <div className="glass rounded-3xl p-5 flex items-center gap-4 animate-fade-in">
        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
          <Film className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{file.name}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{fmt(file.size)} · ready to dub</div>
        </div>
        {!disabled && (
          <button
            onClick={() => handle(null)}
            className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center transition"
            aria-label="Remove"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (disabled) return;
          handle(e.dataTransfer.files?.[0] ?? null);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`relative rounded-3xl border-2 border-dashed p-12 text-center cursor-pointer transition-all overflow-hidden ${
          drag
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border hover:border-primary/50 hover:bg-card/40"
        } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
      >
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-accent/30 blur-3xl" />
        </div>

        <div className="mx-auto w-16 h-16 rounded-2xl glass flex items-center justify-center mb-5 animate-float">
          <UploadCloud className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Drop your video here</h3>
        <p className="text-sm text-muted-foreground mb-5">
          or <span className="text-primary font-medium">browse files</span> · MP4, MOV, WEBM up to 200MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handle(e.target.files?.[0] ?? null)}
        />
      </div>
      {error && (
        <div className="mt-3 flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}
    </div>
  );
}
