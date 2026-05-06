import { Mic, User, UserCircle2 } from "lucide-react";

const VOICES = [
  { id: "male", label: "Male", icon: User },
  { id: "female", label: "Female", icon: UserCircle2 },
  { id: "neutral", label: "Neutral", icon: Mic },
];

interface Props {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}

export function VoiceSelector({ value, onChange, disabled }: Props) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
        Voice profile
      </label>
      <div className="grid grid-cols-3 gap-2 p-1 rounded-xl glass">
        {VOICES.map((v) => {
          const active = value === v.id;
          return (
            <button
              key={v.id}
              disabled={disabled}
              onClick={() => onChange(v.id)}
              className={`relative flex flex-col items-center gap-1.5 py-3 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${
                active
                  ? "gradient-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <v.icon className="w-4 h-4" />
              {v.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
