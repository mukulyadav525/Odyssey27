import { prefersStill } from "@/lib/hooks";

export function followSkyline(stage: HTMLElement) {
  if (prefersStill()) return;
  let frame = 0;
  function update() {
    frame = 0;
    const { top, height } = stage.getBoundingClientRect();
    stage.style.setProperty("--rise", Math.min(height, Math.max(0, -top)) + "px");
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  update();
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
  };
}
