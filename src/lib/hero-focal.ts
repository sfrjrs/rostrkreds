export const HERO_FOCAL_DEFAULT = 50;
export const HERO_FOCAL_MIN = 0;
export const HERO_FOCAL_MAX = 100;
export const HERO_FOCAL_STEP = 2;
export const HERO_FOCAL_STEP_LARGE = 10;

export const HERO_MOBILE_HEIGHT = 210;
export const HERO_DESKTOP_HEIGHT = 300;
export const HERO_MOBILE_PREVIEW_WIDTH = 390;
export const HERO_DESKTOP_PREVIEW_WIDTH = 960;

export type HeroFocalPoint = {
  x: number;
  y: number;
};

export type HeroCoverMetrics = {
  overflowX: number;
  overflowY: number;
};

export function clampFocal(value: number): number {
  if (!Number.isFinite(value)) return HERO_FOCAL_DEFAULT;
  const clamped = Math.min(HERO_FOCAL_MAX, Math.max(HERO_FOCAL_MIN, value));
  return Math.round(clamped * 100) / 100;
}

export function readFocal(value: unknown, fallback = HERO_FOCAL_DEFAULT): number {
  if (typeof value === "number") return clampFocal(value);
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return clampFocal(parsed);
  }
  return fallback;
}

export function normalizeFocalPoint(
  x: unknown,
  y: unknown,
): HeroFocalPoint {
  return { x: readFocal(x), y: readFocal(y) };
}

export function isValidFocalValue(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= HERO_FOCAL_MIN && value <= HERO_FOCAL_MAX;
}

export function objectPosition(x: unknown, y: unknown): string {
  const focal = normalizeFocalPoint(x, y);
  return `${focal.x}% ${focal.y}%`;
}

export function coverMetrics(
  containerWidth: number,
  containerHeight: number,
  imageWidth: number,
  imageHeight: number,
): HeroCoverMetrics {
  if (containerWidth <= 0 || containerHeight <= 0 || imageWidth <= 0 || imageHeight <= 0) {
    return { overflowX: 0, overflowY: 0 };
  }
  const scale = Math.max(containerWidth / imageWidth, containerHeight / imageHeight);
  return {
    overflowX: Math.max(0, imageWidth * scale - containerWidth),
    overflowY: Math.max(0, imageHeight * scale - containerHeight),
  };
}

export function focalFromDrag(
  start: HeroFocalPoint,
  deltaX: number,
  deltaY: number,
  metrics: HeroCoverMetrics,
): HeroFocalPoint {
  const nextX = metrics.overflowX > 0 ? start.x - (deltaX / metrics.overflowX) * 100 : start.x;
  const nextY = metrics.overflowY > 0 ? start.y - (deltaY / metrics.overflowY) * 100 : start.y;
  return { x: clampFocal(nextX), y: clampFocal(nextY) };
}

export function focalFromKey(
  current: HeroFocalPoint,
  key: string,
  largeStep = false,
): HeroFocalPoint | "reset" | null {
  const step = largeStep ? HERO_FOCAL_STEP_LARGE : HERO_FOCAL_STEP;
  switch (key) {
    case "ArrowLeft":
      return { x: clampFocal(current.x - step), y: current.y };
    case "ArrowRight":
      return { x: clampFocal(current.x + step), y: current.y };
    case "ArrowUp":
      return { x: current.x, y: clampFocal(current.y - step) };
    case "ArrowDown":
      return { x: current.x, y: clampFocal(current.y + step) };
    case "Home":
      return "reset";
    default:
      return null;
  }
}

export function centeredFocal(): HeroFocalPoint {
  return { x: HERO_FOCAL_DEFAULT, y: HERO_FOCAL_DEFAULT };
}

export function formatFocalReadout(focal: HeroFocalPoint): string {
  return `Horizontal ${Math.round(focal.x)}%, vertical ${Math.round(focal.y)}%`;
}
