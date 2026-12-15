"use client";

import { createContext } from "react";

/** True inside a `CheckboxGroup` in error: its unticked boxes turn red. */
export const CheckboxGroupContext = createContext(false);
