import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      'tablet': {'max': '900px'},
      'mobile': {'max': '769px'},
      'container':'1312px' 
    },
    extend: {
      colors: {
        background: "rgba(255, 255, 255, 1)",
        foreground: "var(--foreground)",
        white: "rgba(255, 255, 255, 1)",
        border_gray: "rgba(229, 231, 235, 1)",
        blue: "rgba(0, 86, 205, 1)",
        modal_bg: "rgba(31, 31, 31, 0.7)",
        gray: {
          100: "rgba(102, 102, 102, 0.8)",
          200: "rgba(229, 231, 235, 1)",
          300: "rgba(0, 0, 0, 0.3)",
          400: "rgba(106, 106, 106, 1)"
        },
        gray_200: "rgba(229, 231, 235, 1)",
        black: "rgba(0, 0, 0, 1)",
        border_input: "rgba(102, 102, 102, 0.35)",
        disabled: "rgba(17, 17, 17, 1)",
        red: "rgba(245, 65, 53, 1)",
        sky: {
          100:  "rgba(26, 120, 242, 1)",
          200: "rgba(248, 251, 254, 1)"

        }
      
      },
      dropShadow: {
        "1xl": "0 18px 18px rgba(72, 101, 128, 0.18)",
        "bottom-nav": "0px -4px 20px 0px rgba(0, 0, 0, 0.1)"

      },
      container: {
        center:true,
        padding: '1rem'
      }
    },
  },
  plugins: [
  ],
};
export default config;
