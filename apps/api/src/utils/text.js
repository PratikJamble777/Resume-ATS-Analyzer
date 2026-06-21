export const cleanText = (value = '') => value
  .replace(/\r/g, '')
  .replace(/[\t\u00a0]+/g, ' ')
  .replace(/ {2,}/g, ' ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

export const normalize = (value = '') => value.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim();
export const words = (value = '') => normalize(value).match(/[a-z][a-z0-9+#.-]*/g) || [];
export const unique = (items) => [...new Set(items)];
export const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
