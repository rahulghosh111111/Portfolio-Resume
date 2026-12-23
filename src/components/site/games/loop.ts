/** Runs `frame` on every animation frame, in CSS pixels, and rests while the canvas is out of view. */
export function startLoop(
  canvas: HTMLCanvasElement,
  frame: (c: CanvasRenderingContext2D, dt: number, width: number, height: number) => void,
) {
  const c = canvas.getContext("2d")!;
  let id = 0;
  let last = 0;
  let visible = true;
  let width = 0;
  let height = 0;

  const loop = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    if (width) frame(c, dt, width, height);
    id = visible ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (id) return;
    last = performance.now();
    id = requestAnimationFrame(loop);
  };
  const resize = new ResizeObserver(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingEnabled = false;
  });
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  resize.observe(canvas);
  view.observe(canvas);
  wake();

  return () => {
    cancelAnimationFrame(id);
    resize.disconnect();
    view.disconnect();
  };
}
