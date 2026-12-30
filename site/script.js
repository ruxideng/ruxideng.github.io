const root = document.documentElement;

/* Theme button */
const button = document.getElementById("theme");
const setTheme = (theme) => {
  root.dataset.theme = theme;
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(root).getPropertyValue("--bg"); // phone browser bar
};
setTheme(root.dataset.theme);

button.onclick = async () => {
  const theme = localStorage.theme = root.dataset.theme === "dark" ? "light" : "dark";
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return setTheme(theme);
  const box = button.getBoundingClientRect(), at = `at ${box.x + box.width / 2}px ${box.y + box.height / 2}px`;
  await document.startViewTransition(() => setTheme(theme)).ready.then(() => root.animate(
    { clipPath: [`circle(0 ${at})`, `circle(${Math.hypot(innerWidth, innerHeight)}px ${at})`] },
    { duration: 600, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
  ), () => {}); // a second click skips the animation
};
// Follow the system until the visitor has chosen.
matchMedia("(prefers-color-scheme: dark)").onchange = (e) => localStorage.theme || setTheme(e.matches ? "dark" : "light");

/* Navigation marker: glides to the next link over the last 220px before its section arrives. */
const nav = document.querySelector("nav"), links = [...nav.children];
const sections = links.map((a) => document.querySelector(a.hash));

const mark = () => {
  const end = root.scrollHeight - innerHeight, bar = nav.closest("header").offsetHeight;
  const stops = sections.map((s) => Math.min(end, s.offsetTop - bar));
  let to = stops.findIndex((y) => scrollY < y - 1);
  if (to < 0) to = links.length - 1;
  const from = Math.max(0, to - 1), start = Math.max(stops[to] - 220, to ? stops[from] : 0);
  const t = Math.min(1, Math.max(0, (scrollY - start) / (stops[to] - start || 1)));
  const mix = (key) => links[from][key] + (links[to][key] - links[from][key]) * t;
  nav.style.setProperty("--x", mix("offsetLeft") + "px");
  nav.style.setProperty("--w", mix("offsetWidth") / 100);
  nav.style.setProperty("--on", to ? 1 : t);
  const now = t < 0.5 ? (to ? links[from] : null) : links[to];
  for (const a of links) a === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
};
addEventListener("scroll", mark, { passive: true });
new ResizeObserver(mark).observe(document.body);
