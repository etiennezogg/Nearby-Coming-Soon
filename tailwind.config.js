/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        syne: ['Plus Jakarta Sans', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
      },
      colors: {
        green: { DEFAULT: '#22c55e', light: '#e0f5ee' },
        ink: '#0d0d0d',
        paper: '#fafaf8',      // Fenster: Blatt (wie in nearby und nearby-launch)
        charcoal: '#262626',   // Fenster: Schrift und dunkle Knöpfe
        linie: '#e8e8e4',      // Haarlinie um Karten und Felder
      },
    },
  },
  plugins: [],
}
