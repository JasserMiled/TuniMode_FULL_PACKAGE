export const toggleSizeSelection = (sizes: string[], size: string): string[] =>
  sizes.includes(size) ? sizes.filter((entry) => entry !== size) : [...sizes, size];
