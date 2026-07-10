import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Ward } from "../lib/api";
import { RISK_COLORS } from "../lib/languages";

export function MapView({ wards }: { wards: Ward[] }) {
  const [hovered, setHovered] = useState<Ward | null>(null);
  const navigate = useNavigate();

  return (
    <div className="relative">
      <svg viewBox="0 0 600 460" role="img" aria-label="Ward risk heatmap of the city" className="w-full rounded-xl2 border border-indigo-100 bg-indigo-50/40">
        <title>Ward risk heatmap</title>
        {wards.map((w) => {
          const isHovered = hovered?.id === w.id;
          return (
            <g key={w.id}>
              <polygon
                points={w.polygon}
                fill={RISK_COLORS[w.riskLevel]}
                fillOpacity={isHovered ? 0.85 : 0.55}
                stroke={isHovered ? "#1f2a6b" : "white"}
                strokeWidth={isHovered ? 3 : 2}
                className="cursor-pointer transition-all duration-150"
                tabIndex={0}
                role="button"
                aria-label={`${w.name}, ${w.zone} zone, risk level ${w.riskLevel}. Press Enter to view details.`}
                onMouseEnter={() => setHovered(w)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(w)}
                onBlur={() => setHovered(null)}
                onClick={() => navigate(`/aquasentinel/${w.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") navigate(`/aquasentinel/${w.id}`);
                }}
              />
              <text
                x={w.centroidX}
                y={w.centroidY}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none select-none fill-indigo-900 text-[11px] font-semibold"
              >
                {w.name}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-lg border border-indigo-100 bg-white px-4 py-2 text-center text-xs shadow-card">
          <div className="font-display font-semibold text-indigo-800">{hovered.name}</div>
          <div className="text-indigo-500">
            Risk score {hovered.riskScore} · {hovered.riskLevel}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-indigo-600">
        {Object.entries(RISK_COLORS).map(([level, color]) => (
          <div key={level} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} aria-hidden="true" />
            {level}
          </div>
        ))}
      </div>
    </div>
  );
}
