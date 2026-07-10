import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className = "",
  accent,
}: {
  children: ReactNode;
  className?: string;
  accent?: "saffron" | "aquifer";
}) {
  const accentBorder =
    accent === "saffron" ? "border-saffron-200" : accent === "aquifer" ? "border-aquifer-200" : "border-indigo-100";
  return (
    <div className={`rounded-xl2 border ${accentBorder} bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover ${className}`}>
      {children}
    </div>
  );
}

const RISK_STYLES: Record<string, string> = {
  Low: "bg-green-50 text-green-700 border-green-200",
  Moderate: "bg-yellow-50 text-yellow-700 border-yellow-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Critical: "bg-red-50 text-red-700 border-red-200",
};

const STATUS_STYLES: Record<string, string> = {
  Received: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Classified: "bg-blue-50 text-blue-700 border-blue-200",
  "Suggested Response": "bg-saffron-50 text-saffron-700 border-saffron-200",
  Escalated: "bg-red-50 text-red-700 border-red-200",
  Resolved: "bg-green-50 text-green-700 border-green-200",
};

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: string }) {
  const style = RISK_STYLES[tone] || STATUS_STYLES[tone] || "bg-indigo-50 text-indigo-700 border-indigo-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {children}
    </span>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "aquifer" };

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const styles: Record<string, string> = {
    primary: "bg-saffron-500 text-indigo-900 hover:bg-saffron-400 hover:shadow-glow active:scale-[0.98]",
    secondary: "bg-indigo-700 text-white hover:bg-indigo-600 active:scale-[0.98]",
    ghost: "bg-transparent text-indigo-700 border border-indigo-200 hover:bg-indigo-50",
    aquifer: "bg-aquifer-500 text-white hover:bg-aquifer-400 active:scale-[0.98]",
  };
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

export function StatNumber({ value, label, tone = "indigo" }: { value: string; label: string; tone?: "indigo" | "saffron" | "aquifer" }) {
  const color = tone === "saffron" ? "text-saffron-600" : tone === "aquifer" ? "text-aquifer-600" : "text-indigo-900";
  return (
    <div>
      <div className={`font-data text-2xl font-semibold ${color}`}>{value}</div>
      <div className="mt-1 text-sm text-indigo-500">{label}</div>
    </div>
  );
}
