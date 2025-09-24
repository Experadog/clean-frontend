import typography from "@tailwindcss/typography";
import type { Config } from "tailwindcss";

const config: Config = {

  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    fontFamily: {
      gilroy: ['Gilroy', 'sans-serif'],
      sans: ['var(--font-lato)', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
    },
    screens: {
      'desktop': { 'max': '1440px' },
      'laptop': { 'max': '1026px' },
      'tablet': { 'max': '900px' },
      'mobile': { 'max': '769px' },
      'min-mobile': { 'max': '375px' },
      'container': '1312px',
    },
    extend: {
      colors: {
        background: "rgba(245, 245, 245, 1)",
        foreground: "var(--foreground)",
        white: "rgba(255, 255, 255, 1)",
        footer: "#F9FAFB",
        border_gray: "rgba(229, 231, 235, 1)",
        blue: {
          100: "rgba(0, 86, 205, 1)",
          200: "rgba(1, 98, 221, 1)",
          300: "rgba(26, 120, 242, 1)"
        },
        modal_bg: "rgba(31, 31, 31, 0.7)",
        gray: {
          75: "#F7F7F7",
          100: "rgba(102, 102, 102, 0.8)",
          200: "rgba(229, 231, 235, 1)",
          300: "rgba(0, 0, 0, 0.3)",
          400: "rgba(106, 106, 106, 1)",
          500: "rgba(59, 63, 92, 1)",
          600: "rgba(246, 246, 246, 1)",
          700: "rgba(86, 100, 112, 1)",
          800: "rgba(79, 96, 113, 1)",
          900: "rgba(211, 216, 221, 1)",
        },
        gray_200: "rgba(229, 231, 235, 1)",
        black: {
          100: "rgba(0, 0, 0, 1)",
          200: "rgba(28, 28, 28, 1)",
          300: "rgba(107, 114, 128, 1)",
          400: "rgba(96, 95, 95, 1)",
          500: "rgba(240, 240, 240, 1)",
          600: "rgba(118, 126, 140, 1)",
          700: "rgba(75, 85, 99, 1)",
          800: "rgba(79, 79, 79, 1)",
          900: "rgba(29, 31, 30, 1)"
        },
        border_input: "rgba(102, 102, 102, 0.35)",
        disabled: "rgba(17, 17, 17, 1)",
        red: "rgba(245, 65, 53, 1)",
        sky: {
          100: "rgba(26, 120, 242, 1)",
          200: "rgba(248, 251, 254, 1)",
          300: "rgba(29, 161, 242, 1)",
          400: "rgba(47, 128, 237, 0.1)",
          500: "rgba(47, 128, 237, 1)",
          600: "rgba(218, 234, 255, 1)",
          700: "rgba(243, 246, 251, 1)",
          hover: "rgba(21, 100, 202, 1)"
        },
        silver: {
          100: "rgba(117, 117, 117, 1)"
        },
        yellow: {
          100: "rgba(225, 175, 76, 1)"
        },
        rose: {
          100: "rgba(255, 88, 118, 1)"
        }


      },
      dropShadow: {
        "1xl": "0 18px 18px rgba(72, 101, 128, 0.18)",
        "bottom-nav": "0px -4px 20px 0px rgba(0, 0, 0, 0.1)"
      },
      container: {
        center: true,
        padding: '1rem'
      },
      maxWidth: {
        'wrapper': '1090px',
      },
      wrapper: {},
    },
  },
  plugins: [
    typography,
  ],
};
export default config;
