import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        christmas: {
          bg: "#040A16",
          card: "#0E2240",
          border: "#1E3A63",
          red: {
            DEFAULT: "#B11E31",
            dark: "#781220",
            light: "#D92B42",
            glow: "#EE6B7A",
          },
          green: {
            DEFAULT: "#166138",
            dark: "#0D3B22",
            light: "#22854E",
          },
          gold: {
            DEFAULT: "#F8AD1E",
            light: "#FBBF24",
            bright: "#FDE68A",
          },
          snow: {
            DEFAULT: "#F8FAFC",
            cream: "#EED6BB",
            muted: "#94A3B8",
            subtle: "#334155",
          },
        },
      },
      fontFamily: {
        jewelry: ['"ChristmasJewelry"', '"Baloo 2"', 'sans-serif'],
        homeChristmas: ['"HomeChristmas"', 'serif'],
        theBold: ['"TheBoldFont"', 'sans-serif'],
        welcomeChristmas: ['"WelcomeChristmas"', 'cursive'],
        lucidaConsole: ['"LucidaConsole"', 'monospace'],
        playfulChristmas: ['"PlayfulChristmas"', 'cursive'],
        britannic: ['"BritannicBold"', 'sans-serif'],
        arkusi: ['"Arkusi"', '"Baloo 2"', 'sans-serif'],
        mochary: ['"Mochary"', 'cursive', 'serif'],
        catseye: ['"Catseye"', '"Baloo 2"', '"Nunito"', 'sans-serif'],
        fredoka: ['"Baloo 2"', '"Nunito"', 'sans-serif'],
        baloo: ['"Baloo 2"', '"Nunito"', 'sans-serif'],
        quicksand: ['"Nunito"', '"Be Vietnam Pro"', 'sans-serif'],
        bubbly: ['"Baloo 2"', '"Nunito"', 'sans-serif'],
      },
      animation: {
        "spin-slow": "spin 20s linear infinite",
        "pulse-glow": "pulseGlow 2.5s ease-in-out infinite",
        "float": "float 3s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
        "swing": "swing 3.6s ease-in-out infinite",
        "swing-slow": "swing 4.5s ease-in-out infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", filter: "drop-shadow(0 0 15px rgba(248, 173, 30, 0.55))" },
          "50%": { opacity: "0.75", filter: "drop-shadow(0 0 5px rgba(248, 173, 30, 0.2))" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        swing: {
          "0%, 100%": { transform: "rotate(-6deg)" },
          "50%": { transform: "rotate(6deg)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
