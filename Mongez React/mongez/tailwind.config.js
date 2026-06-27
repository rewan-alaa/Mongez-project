/** @type {import('tailwindcss').Config} */
export default {
 content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        
        mongez: {
          blue: '#3B82F6',   
          dark: '#1F2937',   
          gray: '#F3F4F6',   
          text: '#6B7280',   
        }
      },
      fontFamily: {
        serif: ['Merriweather', 'serif'], 
      },
    },
  },
  plugins: [],
}

