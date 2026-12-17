"use client";

import { routes } from "@/shared/config/routes";
import { changeAddress, useAddressSearch } from "@/shared/hooks";

/** The focused object lives in the URL, so it can be shared and the back button works. */
export const useFocusId = (): string | null => new URLSearchParams(useAddressSearch()).get("focus");

/** `null` leads to the overview. */
export function navigateToFocus(id: string | null): void {
  changeAddress(id ? routes.universeFocus(id) : routes.universe);
}
