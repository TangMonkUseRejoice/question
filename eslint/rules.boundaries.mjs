/**
 * Monorepo boundary rules.
 *
 * F-DEP-1 — only canonical wrapper packages may consume raw third-party packages.
 * F-DEP-3 — packages/** must not import app private modules.
 *
 * questionnaire 当前只有 @questionnaire/ui 这个 UI wrapper；icons/request 还未抽包，
 * 所以先只约束 Radix，避免把当前 admin 的 lucide-react 使用直接打爆。
 */

const PRIVATE_ALIAS_PATTERNS = [
  '@/services/*',
  '@/services',
  '@/stores/*',
  '@/stores',
  '@/features/*',
  '@/features',
  '@/routes/*',
  '@/routes',
  '@/lib/*',
  '@/lib',
  '@/context/*',
  '@/context',
  '@/hooks/*',
  '@/hooks'
];

const PRIVATE_ALIAS_RULE = {
  group: PRIVATE_ALIAS_PATTERNS,
  message:
    'F-DEP-3: packages/** must not depend on app private modules (@/services|stores|features|routes|lib|context|hooks). Inject via props/context, or keep the component inside apps/**.'
};

const RADIX_RULE = {
  group: ['@radix-ui/*'],
  message:
    'F-DEP-1: Consume Radix primitives via @questionnaire/ui, not @radix-ui/* directly. (Exception: packages/ui itself.)'
};

/**
 * Strict default: bans wrapped third-party packages.
 */
export const defaultBoundaries = {
  files: ['apps/**/*.{ts,tsx,js,jsx}', 'packages/**/*.{ts,tsx,js,jsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [RADIX_RULE]
      }
    ]
  }
};

/**
 * Private alias ban applies only to packages/**.
 */
export const packagesPrivateAliasBan = {
  files: ['packages/**/*.{ts,tsx,js,jsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [PRIVATE_ALIAS_RULE, RADIX_RULE]
      }
    ]
  }
};

/**
 * Wrapper exception: packages/ui may consume raw Radix primitives.
 */
export const packagesUiAllowRadix = {
  files: ['packages/ui/**/*.{ts,tsx,js,jsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [PRIVATE_ALIAS_RULE]
      }
    ]
  }
};

export default [
  defaultBoundaries,
  packagesPrivateAliasBan,
  packagesUiAllowRadix
];
