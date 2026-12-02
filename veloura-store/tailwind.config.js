export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Archivo"', 'system-ui', 'sans-serif'] },
      colors: { stone: { 50: '#f6f6f5', 100: '#efefed' }, accent: 'var(--accent)' },
    },
  },
  plugins: [],
}