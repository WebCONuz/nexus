/** One part of a whole. */
export interface Share {
  name: string;
  /** Percent. */
  value: number;
  /** Any CSS colour. */
  colour: string;
  /** Short form, such as a chemical formula. */
  symbol?: string | undefined;
}
