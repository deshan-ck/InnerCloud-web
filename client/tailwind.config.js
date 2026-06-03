/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // InnerCloud Brand Colors
        primary: {
          DEFAULT: '#F97316', // Main orange
          dark: '#EA580C',    // Dark orange for hover/emphasis
          light: '#FB923C',   // Light orange
        },
        secondary: {
          DEFAULT: '#1F2937', // Charcoal for text/nav
          light: '#F9FAFB',   // Light gray backgrounds
        },
        border: {
          DEFAULT: '#E5E7EB', // Border gray
        },
        status: {
          success: '#22C55E',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6',
        },
      },
    },
  },
  plugins: [],
};
