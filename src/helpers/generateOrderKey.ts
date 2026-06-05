import { KEY_CHARS } from "../constants/keyChars";

export function generateOrderKey(a: string, b: string): string {
  const base = KEY_CHARS.length;

  const toDigits = (s: string) => s.split("").map((c) => KEY_CHARS.indexOf(c));

  const A = toDigits(a);
  const B = toDigits(b);

  const result: number[] = [];

  let i = 0;

  while (true) {
    const av = A[i] ?? 0;
    const bv = B[i] ?? base - 1;

    if (bv - av > 1) {
      result.push(Math.floor((av + bv) / 2));
      break;
    }

    result.push(av);
    i++;
  }

  return result.map((n) => KEY_CHARS[n]).join("");
}
