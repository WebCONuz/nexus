/** The shape of a text without its wording, so another language can be checked against Uzbek. */
export type Localised<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends (...args: never[]) => unknown
        ? T
        : { readonly [Key in keyof T]: Localised<T[Key]> };
