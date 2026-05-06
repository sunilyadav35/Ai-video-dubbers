import { Download, Play } from "lucide-react";

interface Props {
  title: string;
  subtitle?: string;
  src?: string | null;
  loading?: boolean;
  downloadable?: boolean;
  badge?: string;
}

export function VideoPreview({ title, subtitle, src, loading, downloadable, badge }: Props) {
  return (
    <div className="glass rounded-3xl p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold">{title}</h4>
            {badge && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full gradient-primary text-primary-foreground">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {downloadable && src && (
          <a
            href={src}
            download
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg gradient-primary text-primary-foreground hover:opacity-90 shadow-glow transition"
          >
            <Download className="w-3.5 h-3.5" /> Download
          </a>
        )}
      </div>

      <div className="aspect-video rounded-2xl overflow-hidden bg-muted/40 relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute inset-0 animate-shimmer"
              style={{
                backgroundSize: "200% 100%",
                backgroundImage: "linear-gradient(90deg, transparent, oklch(1 0 0 / 0.05), transparent)",
              }}
            />
            <div className="text-xs text-muted-foreground">Rendering preview…</div>
          </div>
        ) : src ? (
          <video src={src} controls className="w-full h-full object-contain bg-black" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-2">
              <Play className="w-5 h-5" />
            </div>
            <div className="text-xs">No video yet</div>
          </div>
        )}
      </div>
    </div>
  );
}
