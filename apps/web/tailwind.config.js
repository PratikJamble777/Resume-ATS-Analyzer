/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ink: '#111C35', navy: '#1C2B4A', mint: '#2DD4BF', paper: '#F7F8FC', coral: '#FF7D6B', violet: '#7C6CF2' },
    fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'], display: ['Manrope', 'Inter', 'sans-serif'] },
    boxShadow: { soft: '0 22px 60px rgba(28, 43, 74, .11)', glow: '0 18px 55px rgba(45, 212, 191, .18)' },
  }},
  plugins: [],
};
