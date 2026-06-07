import { BUFFER_CHARS, KEY_CHARS } from "../constants/keyChars";

interface GenerateOrderKeyParams {
  leftOrderKey: string | null;
  rightOrderKey: string | null;
  pos: number;
  personalBuffer: string;
}

export function generateOrderKey({
  leftOrderKey,
  rightOrderKey,
  pos,
  personalBuffer,
}: GenerateOrderKeyParams): string {
  const debufferedLeftOrderKey = leftOrderKey
    ? debufferOrderKey(leftOrderKey)
    : null;
  const debufferedRightOrderKey = rightOrderKey
    ? debufferOrderKey(rightOrderKey)
    : null;

  if (!debufferedRightOrderKey) {
    if (!debufferedLeftOrderKey) {
      return KEY_CHARS[1];
    }
    let orderKey = "";
    let i = pos;
    while (i > 0) {
      orderKey += KEY_CHARS[(i + 1) % KEY_CHARS.length];
      i = Math.floor(i / KEY_CHARS.length);
    }

    if (compareOrderKey(debufferedLeftOrderKey, orderKey) < 0) {
      return `${orderKey}${personalBuffer}`;
    }
  }

  if (!leftOrderKey && rightOrderKey) {
    generateOrderKey({
      leftOrderKey: "a",
      rightOrderKey,
      pos,
      personalBuffer,
    });
  }

  const toDigits = (s: string) => s.split("").map((c) => KEY_CHARS.indexOf(c));

  const A = toDigits(debufferedLeftOrderKey ?? "");
  const B = toDigits(debufferedRightOrderKey ?? "");

  let result = "";

  let i = 0;
  while (true) {
    const av = A[i] ?? 0;
    const bv = B[i] ?? KEY_CHARS.length - 1;

    if (bv - av > 1) {
      result += KEY_CHARS[Math.floor((av + bv) / 2)];
      break;
    }

    result += KEY_CHARS[av];
    i++;
  }

  return `${result}${personalBuffer}`;
}

export function compareOrderKey(leftOrderKey: string, rightOrderKey: string) {
  const compareChars = `${BUFFER_CHARS}${KEY_CHARS}`;

  const min = Math.min(leftOrderKey.length, rightOrderKey.length);

  for (let i = 0; i < min; i++) {
    const ai = compareChars.indexOf(leftOrderKey[i]);
    const bi = compareChars.indexOf(rightOrderKey[i]);

    if (ai !== bi) return ai - bi;
  }

  return leftOrderKey.length - rightOrderKey.length;
}

export function debufferOrderKey(orderKey: string) {
  let debufferedOrderKey = "";
  for (let i = 0; i < orderKey.length; i++) {
    if (orderKey[i] === "0") {
      break;
    }
    debufferedOrderKey += orderKey[i];
  }
  return debufferedOrderKey;
}
