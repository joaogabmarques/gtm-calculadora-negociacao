import type { ReactNode } from "react";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium" style={{ color: "var(--text-strong)" }}>
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-xs" style={{ color: "var(--text-weak)" }}>
          {hint}
        </span>
      )}
    </label>
  );
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  placeholder,
  suffix,
}: {
  value: number | "";
  onChange: (v: number | "") => void;
  min?: number;
  max?: number;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div className="relative">
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
        style={{
          borderColor: "var(--border-default)",
          borderRadius: "var(--radius-md)",
          background: "var(--bg-elevated)",
          color: "var(--text-strong)",
        }}
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={{ color: "var(--text-weak)" }}>
          {suffix}
        </span>
      )}
    </div>
  );
}

export function RadioPills<T extends string | number>({
  value,
  onChange,
  options,
}: {
  value: T | undefined;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className="rounded-full px-4 py-1.5 text-sm font-medium border transition"
            style={{
              borderColor: active ? "var(--color-brand-primary)" : "var(--border-default)",
              background: active ? "var(--color-brand-primary)" : "var(--bg-elevated)",
              color: active ? "#fff" : "var(--text-strong)",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function PrimaryButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-md px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
      style={{ background: "var(--color-brand-primary)", color: "#fff", borderRadius: "var(--radius-md)" }}
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md px-4 py-2 text-sm font-medium border transition"
      style={{ borderColor: "var(--border-default)", color: "var(--text-medium)", borderRadius: "var(--radius-md)" }}
    >
      {children}
    </button>
  );
}
