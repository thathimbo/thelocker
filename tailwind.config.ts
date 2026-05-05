import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        kelly: "#4CBB17",
        "kelly-hover": "#3A9011",
        steel: "#D1D5DB",
        "steel-dark": "#6B7280",
      },
      boxShadow: {
        brutal: "8px 8px 0px 0px rgba(0,0,0,1)",
        "brutal-focus": "4px 4px 0px 0px rgba(76,187,23,1)",
      },
      fontFamily: {
        impact: ["Impact", '"Arial Black"', "sans-serif"],
      },
    },
  },
};

export default config;
