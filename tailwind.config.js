export default {
  content: ['./resources/**/*.blade.php', './resources/**/*.js', './resources/**/*.vue'],
  theme: {
    extend: {
      colors: {
        cream: '#FDFBF7',
        paper: '#F4F3ED',
        teal: '#319795',
        mint: '#2DD4BF',
        sage: '#D9EEE6',
        peach: '#FFE4C7',
        coral: '#F7B4AC',
        ink: '#22313A',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        soft: '0 18px 45px rgba(36, 54, 66, 0.08)',
      },
    },
  },
  plugins: [],
};
