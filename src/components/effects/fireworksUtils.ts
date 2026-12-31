import { Vector3 } from "three";

export const FIREWORK_MOON_CLEARANCE = 1.45;
const FIREWORK_HEIGHT_OFFSET = 0.8;
const CAMERA_SLOPE = 0.22;

export function seededValue(index: number, offset: number) {
  const value =
    Math.sin((index + 1) * 78.233 + offset * 19.19) * 43758.5453;
  return value - Math.floor(value);
}

export function createRadialDirections(count: number, offset: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = seededValue(index, offset) * Math.PI * 2;
    const vertical = seededValue(index, offset + 1) * 2 - 1;
    const planar = Math.sqrt(1 - vertical * vertical);
    return new Vector3(
      Math.cos(angle) * planar,
      vertical,
      Math.sin(angle) * planar,
    );
  });
}

export function getFireworkTargetY(
  moonPosition: readonly [number, number, number],
  fireworkZ: number,
  radius: number,
) {
  return (
    moonPosition[1] -
    FIREWORK_MOON_CLEARANCE -
    radius +
    FIREWORK_HEIGHT_OFFSET +
    CAMERA_SLOPE * (fireworkZ - moonPosition[2])
  );
}
