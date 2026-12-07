// Site-wide behaviour: start animations when their section scrolls into view,
// and count numbers up from zero. Respects the "reduce motion" setting.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const format = (n: number) => Math.round(n).toLocaleString("en-NZ");

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix ?? "";
  const suffix = el.dataset.suffix ?? "";
  const duration = 1600;
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + format(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const sections = document.querySelectorAll<HTMLElement>("[data-reveal]");
const counters = document.querySelectorAll<HTMLElement>("[data-count]");

if (reduceMotion || !("IntersectionObserver" in window)) {
  sections.forEach((s) => s.classList.add("in-view"));
} else {
  // Show zero before counting, so the numbers visibly count up when seen.
  counters.forEach((el) => {
    el.textContent = (el.dataset.prefix ?? "") + "0" + (el.dataset.suffix ?? "");
  });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        if (el.hasAttribute("data-count")) countUp(el);
        else el.classList.add("in-view");
      });
    },
    { threshold: 0.2 }
  );
  sections.forEach((s) => observer.observe(s));
  counters.forEach((c) => observer.observe(c));
}
