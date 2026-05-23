import base from './base.js';

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...base,
  {
    rules: {
      'react/no-unescaped-entities': 'off',
    },
  },
];
