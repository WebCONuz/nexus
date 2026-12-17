/** Planck's law for the cosmic background: how bright a black body is at each frequency. */

const PLANCK = 6.626_070_15e-34;
const BOLTZMANN = 1.380_649e-23;
/** Solution of 3(1 − e⁻ˣ) = x, where x = hν / kT. The spectrum peaks there at any temperature. */
const PEAK_X = 2.821_439_372;

/** hν / kT */
const getX = (frequencyGHz: number, temperatureK: number) =>
  (PLANCK * frequencyGHz * 1e9) / (BOLTZMANN * temperatureK);

/** Frequency of the greatest brightness (Wien's law), in GHz. */
export const getPeakGHz = (temperatureK: number) =>
  (PEAK_X * BOLTZMANN * temperatureK) / PLANCK / 1e9;

/** B(ν, T) without its constants, which only scale the curve. */
function radiance(x: number): number {
  return x === 0 ? 0 : x ** 3 / Math.expm1(x);
}

/** Brightness as a share of the peak, from 0 to 1. */
export const getBrightness = (frequencyGHz: number, temperatureK: number) =>
  radiance(getX(frequencyGHz, temperatureK)) / radiance(PEAK_X);

export interface SpectrumBox {
  width: number;
  height: number;
  /** Room above the peak, for its dot. */
  top: number;
}

/** A point of the curve in a box, with the axis at its bottom edge. */
export function getSpectrumPoint(
  frequencyGHz: number,
  temperatureK: number,
  maxGHz: number,
  { width, height, top }: SpectrumBox,
) {
  return {
    x: (frequencyGHz / maxGHz) * width,
    y: height - getBrightness(frequencyGHz, temperatureK) * (height - top),
  };
}

const SAMPLES = 120;

/** The curve from 0 to `maxGHz` as SVG path data. */
export function getSpectrumPath(temperatureK: number, maxGHz: number, box: SpectrumBox): string {
  return Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const { x, y } = getSpectrumPoint((index / SAMPLES) * maxGHz, temperatureK, maxGHz, box);
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
}
