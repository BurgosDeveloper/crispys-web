export function getSessionId(): string {
  try {
    const key = "crispys_visit_id";
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

export function getDeviceType(): "movil" | "tablet" | "computadora" {
  const w = window.innerWidth;
  if (w < 640) return "movil";
  if (w < 1024) return "tablet";
  return "computadora";
}

export function trackEvent(
  eventType: "page_view" | "item_view" | "add_to_cart" | "open_cart",
  itemSlug?: string
) {
  try {
    const payload = JSON.stringify({
      eventType,
      itemSlug,
      sessionId: getSessionId(),
      deviceType: getDeviceType(),
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/track", blob);
    } else {
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }
  } catch {
    // Nunca interrumpir al cliente si falla una métrica
  }
}
