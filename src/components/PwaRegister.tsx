"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    // Query bust so browsers pick up the new SW + icon precache set
    const swUrl = "/sw.js?v=ff2";
    navigator.serviceWorker
      .register(swUrl)
      .then((reg) => {
        reg.update().catch(() => undefined);
      })
      .catch(() => undefined);
  }, []);
  return null;
}
