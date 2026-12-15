"use client";

import { type RefObject, useEffect } from "react";

/**
 * Tell the browser's own form validation what is wrong with a control, so a
 * form can't be sent with it. An empty message means nothing is.
 */
export function useValidity(
  ref: RefObject<HTMLInputElement | null>,
  message: string,
) {
  useEffect(() => {
    ref.current?.setCustomValidity(message);
  }, [ref, message]);
}
