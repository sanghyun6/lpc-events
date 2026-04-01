/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        lpc: {
          blue: '#2D5F8A',
          gold: '#F5A623',
        },
        background: '#F8F8F6',
        card: '#FFFFFF',
        category: {
          academic: '#4A90D9',
          career: '#7B68EE',
          club: '#F5A623',
          sports: '#2ECC71',
          health: '#E74C3C',
          financial: '#1ABC9C',
          other: '#95A5A6',
        },
      },
    },
  },
  plugins: [],
};
