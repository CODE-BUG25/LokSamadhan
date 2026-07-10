/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        indigo: {
          DEFAULT: "#1f2a6b",
          50: "#eef0fb",
          100: "#d6dcf3",
          200: "#adb9e8",
          300: "#8496dc",
          400: "#5b73d1",
          500: "#3850c0",
          600: "#2b3e9c",
          700: "#1f2a6b",
          800: "#171f4f",
          900: "#0f1533",
        },
        saffron: {
          DEFAULT: "#f59e0b",
          50: "#fef7e8",
          100: "#fdecc4",
          200: "#fbd98c",
          300: "#f9c454",
          400: "#f7b028",
          500: "#f59e0b",
          600: "#c67d08",
          700: "#945d06",
          800: "#633e04",
          900: "#331f02",
        },
        risk: {
          low: "#16a34a",
          moderate: "#eab308",
          high: "#ea580c",
          critical: "#dc2626",
        },
        // Signature accent for AquaSentinel / water-related surfaces —
        // keeps NagarVaani (saffron) and AquaSentinel (teal) visually
        // distinct while both stay tethered to the indigo trust color.
        aquifer: {
          DEFAULT: "#0f766e",
          50: "#eefaf8",
          100: "#cdf0ea",
          200: "#9be1d6",
          300: "#63c9ba",
          400: "#35a99a",
          500: "#0f766e",
          600: "#0c5f59",
          700: "#0a4a45",
          800: "#083733",
          900: "#052421",
        },
        sand: {
          DEFAULT: "#faf6ef",
          100: "#faf6ef",
          200: "#f3ecdc",
        },
        ink: "#131a3d",
      },
      fontFamily: {
        // Fraunces: a characterful serif with real optical weight for
        // headlines — deliberately not another geometric SaaS sans.
        display: ["'Fraunces'", "Georgia", "serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        // Reserved for stats, risk scores, confidence %, timestamps —
        // gives the platform an "instrument panel" register for data.
        data: ["'JetBrains Mono'", "'SFMono-Regular'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 21, 51, 0.06), 0 4px 16px rgba(15, 21, 51, 0.08)",
        "card-hover": "0 4px 8px rgba(15, 21, 51, 0.08), 0 12px 32px rgba(15, 21, 51, 0.14)",
        glow: "0 0 0 1px rgba(245, 158, 11, 0.15), 0 8px 32px rgba(245, 158, 11, 0.18)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      backgroundImage: {
        "contour-lines":
          "repeating-radial-gradient(circle at 15% 25%, transparent 0, transparent 26px, rgba(255,255,255,0.035) 27px, transparent 28px)",
      },
    },
  },
  plugins: [],
};
