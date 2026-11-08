// Finds the caret position closest to a click, for clicks that miss the text
// (blank lines, past the end of a line, below the last line, the margins).

const CARET_TARGET = "[data-caret-key]";

// How far a point is from a box: [vertical gap, horizontal gap], each 0 when the point is inside.
type Gap = [number, number];

function gapTo(rect: DOMRect, x: number, y: number): Gap {
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  return [dy, dx];
}

// The nearest line wins first; only then the nearest spot along that line.
function isCloser(a: Gap, b: Gap) {
  return a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1];
}

export function caretFromPoint(
  container: HTMLElement,
  x: number,
  y: number,
): { orderKey: string; index: number } | null {
  // 1. Find the closest node. Each node is one inline span, which can wrap over several
  //    lines, so check each of its line pieces.
  let closestNode: Element | null = null;
  let closestGap: Gap = [Infinity, Infinity];
  for (const nodeElement of container.children) {
    for (const rect of nodeElement.getClientRects()) {
      const gap = gapTo(rect, x, y);
      if (isCloser(gap, closestGap)) {
        closestGap = gap;
        closestNode = nodeElement;
      }
    }
  }
  if (!closestNode) return null;

  // 2. Inside that node, find the closest click zone (each character has a left half and
  //    a right half, and each line break has one on each side).
  let closestTarget: HTMLElement | null = null;
  closestGap = [Infinity, Infinity];
  for (const target of closestNode.querySelectorAll<HTMLElement>(CARET_TARGET)) {
    const gap = gapTo(target.getBoundingClientRect(), x, y);
    if (isCloser(gap, closestGap)) {
      closestGap = gap;
      closestTarget = target;
    }
  }
  if (!closestTarget) return null;

  return {
    orderKey: closestTarget.dataset.caretKey!,
    index: Number(closestTarget.dataset.caretIndex),
  };
}
