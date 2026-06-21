import type { Config } from "tailwindcss";

const config: Config = {
  corePlugins: {
    preflight: false
  },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  plugins: [],
  important: '#__next'
};

export default config;
