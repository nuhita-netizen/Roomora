/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mitti: {
          surface: '#D9E0CA',
          card: '#F6F0E1',
          primary: '#5F734A',
          primaryHover: '#4D5F3B',
          secondary: '#9C7148',
          textDark: '#363126',
          textMuted: '#7A725F'
        },
        woodland: {
          pine: '#2E3E2E',
          pineDeep: '#233023',
          pineSoft: '#3C503B',
          moss: '#5F734A',
          mossHover: '#4D5F3B',
          sage: '#7A8E62',
          meadow: '#D9E0CA',
          meadowLight: '#E5EAD7',
          parchment: '#F6F0E1',
          oat: '#ECE4D0',
          oatHover: '#E2D7BC',
          border: '#D5CBB3',
          wood: '#9C7148',
          woodDark: '#7D5835',
          gold: '#D4A13E',
          ink: '#363126',
          inkSoft: '#5E5748',
          inkMuted: '#7A725F'
        }
      },
      fontFamily: {
        outfit: ['Nunito', 'system-ui', 'sans-serif'],
        jakarta: ['Nunito', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Lora', 'Georgia', 'serif']
      },
      borderRadius: {
        '3xl': '2.5rem',
        'pill': '9999px'
      }
    },
  },
  plugins: [],
}
