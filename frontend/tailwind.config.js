/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Hungarian National Palette Accents
        hungary: {
          red: '#CE2939',
          green: '#477050',
          white: '#FFFFFF',
        },
        // Premium Palette
        premium: {
          gold: '#D4AF37',
          dark: '#0F172A', // slate-900
          light: '#F8FAFC', // slate-50
          accent: '#3B82F6', // blue-500
        },
        // Semantic surface colors for dark mode
        surface: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#020617',
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        display: ['Montserrat', 'ui-sans-serif', 'system-ui'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

