import { KEY_CHARS } from "../_constants";

interface GenerateOrderKeyParams {
  leftOrderKey: string | null;
  rightOrderKey: string | null;
  personalBuffer: string;
}

export function generateOrderKey({
  leftOrderKey,
  rightOrderKey,
  personalBuffer,
}: GenerateOrderKeyParams): string {
  const { debufferedOrderKey: debufferedLeftOrderKey } = leftOrderKey
    ? debufferOrderKey(leftOrderKey)
    : {};
  const { debufferedOrderKey: debufferedRightOrderKey } = rightOrderKey
    ? debufferOrderKey(rightOrderKey)
    : {};

  if (!debufferedRightOrderKey) {
    if (!debufferedLeftOrderKey) {
      return `${KEY_CHARS[1]}${personalBuffer}`;
    }
    let newOrderKey = "";

    let leftOrderKeyRank =
      KEY_CHARS.length * (debufferedLeftOrderKey.length - 1) +
      KEY_CHARS.indexOf(
        debufferedLeftOrderKey[debufferedLeftOrderKey.length - 1],
      );
    while (leftOrderKeyRank > 0) {
      newOrderKey += KEY_CHARS[(leftOrderKeyRank + 1) % KEY_CHARS.length];
      leftOrderKeyRank = Math.floor(leftOrderKeyRank / KEY_CHARS.length);
    }

    if (debufferedLeftOrderKey < newOrderKey) {
      return `${newOrderKey}${personalBuffer}`;
    }
  }

  if (!leftOrderKey && rightOrderKey) {
    return generateOrderKey({
      leftOrderKey: `${KEY_CHARS[1]}${KEY_CHARS[1]}${KEY_CHARS[1]}${KEY_CHARS[1]}`,
      rightOrderKey,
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

export function debufferOrderKey(orderKey: string) {
  let debufferedOrderKey = "";

  for (let i = 0; i < orderKey.length; i++) {
    if (orderKey[i] === "0") {
      break;
    }
    debufferedOrderKey += orderKey[i];
  }

  return {
    debufferedOrderKey,
    userBuffer: orderKey.slice(debufferedOrderKey.length)
  }
}
