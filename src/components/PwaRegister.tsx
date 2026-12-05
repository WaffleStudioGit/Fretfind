"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    const swUrl = "/sw.js";
    navigator.serviceWorker.register(swUrl).catch(() => undefined);
  }, []);
  return null;
}
