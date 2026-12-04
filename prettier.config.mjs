/*
 * singleQuote prefers single quotes and printWidth targets 100 characters per line.
 * The template override selects Angular's HTML dialect for component templates.
 */
export default {
  singleQuote: true,
  printWidth: 100,
  overrides: [{ files: 'frontend/src/app/**/*.html', options: { parser: 'angular' } }],
};
