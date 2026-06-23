export default {
  rules: {
    // 禁止 console：当前阶段先不启用，避免 mock/脚手架代码迁移时被阻塞。
    'no-console': 'off',
    // 禁止三元嵌套。
    'no-nested-ternary': 'error',
    // 使用模板字符串。
    'prefer-template': 'error',
    // 单参不要括号。
    'arrow-parens': ['error', 'as-needed'],
    // 最大长度，排除链接、模板、正则。
    'max-len': [
      'warn',
      {
        code: 140,
        ignoreUrls: true,
        ignoreStrings: true,
        ignoreTemplateLiterals: true,
        ignoreRegExpLiterals: true
      }
    ],
    // 使用驼峰。
    camelcase: ['warn', { properties: 'never' }],
    // 永远分号。
    semi: ['error', 'always'],
    // integration 当前规则是不允许尾逗号，这里保持一致。
    'comma-dangle': ['error', 'never'],
    // 多行逗号。
    'comma-spacing': ['error', { before: false, after: true }],
    // 禁止多连空格。
    'no-multi-spaces': ['error', { ignoreEOLComments: false }],
    // 模板字符串花括号内无空格。
    'template-curly-spacing': ['error', 'never'],
    // 箭头函数箭头两侧有空格。
    'arrow-spacing': ['error', { before: true, after: true }],
    // 函数调用名与括号间无空格。
    'func-call-spacing': ['error', 'never'],
    // 对象键值对冒号前无空格，后有空格，严格对齐。
    'key-spacing': ['error', { beforeColon: false, afterColon: true, mode: 'strict' }],
    // 运算符得有间隔。
    'space-infix-ops': 'error',
    // 关键字两侧有空格。
    'keyword-spacing': ['error', { before: true, after: true }],
    // 块前有空格。
    'space-before-blocks': ['error', 'always']
  }
};
