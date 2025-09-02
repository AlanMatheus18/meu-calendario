/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          500: '#6b7280',
          600: '#4b5563',
        },
        red: {
          600: '#dc2626',
          700: '#b91c1c',
        }
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: 0, transform: 'translateY(20px) scale(0.95)' },
          '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
        }
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.3s ease-out forwards',
      }
    },
  },
  plugins: [],
  safelist: [
    'bg-blue-500', 'text-white', 'rounded-full', 'h-8', 'w-8', 'flex', 'items-center', 'justify-center',
    'hover:bg-gray-50', 'hover:bg-gray-200', 'hover:bg-red-700', 'hover:bg-blue-700', 'transition', 'transition-shadow',
    'shadow-md', 'shadow-sm',
    'text-gray-500', 'text-gray-600', 'text-gray-700', 'text-blue-700', 'text-blue-800', 'font-semibold', 'font-bold',
  ]
}
