import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#26221d",
        cream: "#f7f4ee",
        paprika: {
          50: "#fff2ed",
          300: "#ef9b82",
          600: "#c84d2b",
          700: "#a83d22",
          800: "#87331f",
        },
        saffron: { 300: "#f0b45d" },
      },
      boxShadow: {
        soft: "0 24px 70px rgba(48, 35, 25, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
