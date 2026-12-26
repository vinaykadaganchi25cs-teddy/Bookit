import globals from "globals";
import react from "eslint-plugin-react";
export default [
  {
    files: ["src/**/*.{js,jsx,mjs}"],
    plugins: { react },
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.vitest },
    },
    rules: {
      "no-undef": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "react/jsx-no-undef": "error",
      "react/jsx-no-duplicate-props": "error",
    },
  },
];
