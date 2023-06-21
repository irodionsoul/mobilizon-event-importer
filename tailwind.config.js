/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['src/views/**/*.pug'],
  theme: {
    extend: {},
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
  separator: '_',
}
