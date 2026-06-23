export default {
  rules: {
    // 检查未使用变量。
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    // 禁止 interface。
    '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
    // 禁止 any。
    '@typescript-eslint/no-explicit-any': 'error',
    // 禁止无说明地禁用类型检查。
    '@typescript-eslint/ban-ts-comment': [
      'error',
      {
        // 禁止使用 // @ts-check。
        'ts-check': false,
        // 允许，但必须带描述。
        'ts-expect-error': 'allow-with-description',
        // 禁止使用 // @ts-ignore。
        'ts-ignore': false,
        // 禁止使用 // @ts-nocheck。
        'ts-nocheck': false,
        // 描述至少 8 个字符。
        minimumDescriptionLength: 8
      }
    ]
  }
};
