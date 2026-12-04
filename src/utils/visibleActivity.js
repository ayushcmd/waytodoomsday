// Shared lifecycle for decorative work. No timers or observers on the server.
export function observeActivity(element, onChange, { respectMotion = true } = {}) {
  if (!element) return () => {};
  const doc = element.ownerDocument;
  const win = doc.defaultView;
  const motion = respectMotion ? win.matchMedia?.("(prefers-reduced-motion: reduce)") : null;
  let visible = !win.IntersectionObserver;
  let active;
  let disposed = false;
  const sync = () => {
    if (disposed) return;
    const next = visible && !doc.hidden && !motion?.matches;
    if (next === active) return;
    active = next;
    onChange(next);
  };
  const observer = win.IntersectionObserver ? new win.IntersectionObserver(entries => {
    if (disposed) return;
    const entry = entries.find(item => item.target === element);
    if (entry) {
      // At threshold 0, an edge-touching entry can become positive-area
      // without another notification. Treat intersection itself as active.
      visible = entry.isIntersecting;
      sync();
    }
  }) : null;
  doc.addEventListener("visibilitychange", sync);
  if (motion?.addEventListener) motion.addEventListener("change", sync);
  else motion?.addListener?.(sync);
  observer?.observe(element);
  sync();
  return () => {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    doc.removeEventListener("visibilitychange", sync);
    if (motion?.removeEventListener) motion.removeEventListener("change", sync);
    else motion?.removeListener?.(sync);
    if (active) onChange(false);
  };
}
