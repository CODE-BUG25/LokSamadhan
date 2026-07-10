import { NavLink } from "react-router-dom";
import { useState } from "react";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/nagarvaani", label: "NagarVaani" },
  { to: "/grievances", label: "Grievances" },
  { to: "/aquasentinel", label: "AquaSentinel" },
  { to: "/coverage", label: "Coverage" },
  { to: "/research", label: "Research" },
  { to: "/about", label: "About" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        <NavLink to="/" className="flex items-center gap-2 font-display text-lg font-bold text-indigo-700">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#1f2a6b" />
            <path d="M16 6 L24 12 V25 H8 V12 Z" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="16" cy="18" r="3" fill="#f59e0b" />
          </svg>
          LokSaarthi
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive ? "bg-indigo-700 text-white" : "text-indigo-700 hover:bg-indigo-50"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button
          className="rounded-md p-2 text-indigo-700 md:hidden"
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="border-t border-indigo-100 bg-white px-5 py-3 md:hidden" aria-label="Primary mobile">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? "bg-indigo-700 text-white" : "text-indigo-700 hover:bg-indigo-50"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
