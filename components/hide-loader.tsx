"use client";

import { useEffect } from "react";

export function HideLoader() {
  useEffect(() => {
    const el = document.getElementById("instant-loader");
    if (el) el.classList.add("hidden");
  }, []);
  return null;
}
