export default {
  base: {
    '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
    '@stylistic/spaced-comment': ['error', 'always']
  },
  typescript: {
    '@stylistic/ts/type-annotation-spacing': [
      'error',
      {
        before: true,
        after: true,
        overrides: {
          colon: {
            before: false,
            after: true
          }
        }
      }
    ]
  }
};
