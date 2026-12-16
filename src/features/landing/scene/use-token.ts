"use client";

import { useMemo } from "react";
import { getTokenColour } from "@/shared/three";

/** A design token as a three.js colour, read once. */
export const useToken = (token: `--${string}`) => useMemo(() => getTokenColour(token), [token]);
