const js = require('@eslint/js')
const ts = require('@typescript-eslint/eslint-plugin')
const tsp = require('@typescript-eslint/parser')
const prettier = require('eslint-plugin-prettier')
const simpleImportSort = require('eslint-plugin-simple-import-sort')
const checkFile = require('eslint-plugin-check-file')

module.exports = [
  js.configs.recommended,
  {
    files: ['src/**/*.{js,ts}', 'tests/**/*.{js,ts}'],
    languageOptions: {
      parser: tsp,
      parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
      globals: {
        console: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        exports: 'readonly',
        module: 'readonly',
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': ts,
      prettier: prettier,
      'simple-import-sort': simpleImportSort,
      'check-file': checkFile,
    },
    rules: {
      // Prettier 集成
      'prettier/prettier': 'error',

      // Prettier 已负责缩进

      // 小驼峰变量名
      camelcase: ['error', { properties: 'always' }],

      // import 自动排序
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',

      // 文件命名：小驼峰
      'check-file/filename-naming-convention': [
        'error',
        { '**/*': 'CAMEL_CASE' },
        { ignoreMiddleExtensions: true },
      ],

      // 常见约束
      'no-console': 'warn',
      'no-debugger': 'error',
    },
  },
]
