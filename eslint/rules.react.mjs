export default {
  rules: {
    // 禁止不安全链接。
    'react/jsx-no-target-blank': 'error',
    // 强制无子元素的组件使用自闭合标签。
    'react/self-closing-comp': ['warn', { component: true, html: true }],
    // JSX 属性使用双引号。
    'jsx-quotes': ['error', 'prefer-double'],
    // 属性三行一换。
    'react/jsx-max-props-per-line': ['error', { maximum: 3, when: 'always' }],
    // JSX 缩进 2 空格，检查属性缩进，逻辑表达式缩进。
    'react/jsx-indent': [
      'error',
      2,
      {
        checkAttributes: true,
        indentLogicalExpressions: true
      }
    ],
    // JSX 属性缩进 2 空格。
    'react/jsx-indent-props': ['error', 2],
    // 属性间禁止多空格。
    'react/jsx-props-no-multi-spaces': 'error',
    // 属性等号两侧无空格。
    'react/jsx-equals-spacing': ['error', 'never'],
    // 闭合标签与开始标签对齐。
    'react/jsx-closing-tag-location': 'error',
    // 闭合括号与标签对齐。
    'react/jsx-closing-bracket-location': ['error', 'tag-aligned'],
    // tag 空格。
    'react/jsx-tag-spacing': [
      'error',
      {
        closingSlash: 'never',
        beforeSelfClosing: 'always',
        afterOpening: 'never',
        beforeClosing: 'allow'
      }
    ],
    // JSX 花括号内无空格。
    'react/jsx-curly-spacing': ['error', { when: 'never', children: true }],
    'react-refresh/only-export-components': 'warn',
    // 允许在表格/图表等库中使用 React Compiler 认为不兼容的模式。
    'react-hooks/incompatible-library': 'off'
  }
};
