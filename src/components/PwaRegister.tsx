"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    const swUrl = "/sw.js?v=header-wordmark-restore";
    navigator.serviceWorker
      .register(swUrl)
      .then((reg) => {
        reg.update().catch(() => undefined);
      })
      .catch(() => undefined);
  }, []);
  return null;
}
