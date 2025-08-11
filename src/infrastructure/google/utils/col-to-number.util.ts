export function colToNumber(col: string): number {
  return col
    .split('')
    .reduce((res, char, i) => res * 26 + (char.charCodeAt(0) - 64), 0);
}
