module.exports = {
  content: ['./app-*.js', './index.html'],
  safelist: ['btn-teal', 'btn-purple', 'btn-yellow', 'btn-coral', 'btn-green', 'btn-white', 'btn-ghost-light', 'btn-sm', 'btn-lg', 'btn-xl'],
  theme: {
    extend: {
      colors: { brand: '#18808A', teal: '#18808A', sun: '#FFD65C', coral: '#D9513F', ink: '#2B2A3A', bg: '#18808A', sea: '#18808A', deep: '#0F5F69', foam: '#E4F4F4', green: '#147A43', leaf: '#0E7440', lagoon: '#0F6470', blue: '#2A86C2' },
      fontFamily: { display: ['Londrina Solid', 'Nunito', 'system-ui', 'sans-serif'], sans: ['Londrina Solid', 'Nunito', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 1px 2px rgba(45,48,71,.06), 0 8px 24px -12px rgba(45,48,71,.22)', lift: '0 2px 4px rgba(45,48,71,.08), 0 18px 40px -16px rgba(45,48,71,.38)' }
    }
  }
};
