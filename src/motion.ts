export function enableMotion() {
  const scene = document.querySelector<HTMLElement>(".scene")!;
  const layers = scene.querySelectorAll(".server");
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    ".layer-controls button",
  );
  const description = document.querySelector(
    ".infrastructure figcaption span",
  )!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const milestones = document.querySelectorAll(".timeline li");
  document.documentElement.classList.add("enhanced");

  function inspect(index: number) {
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      layers[i].classList.toggle("active", i === index);
    });
    description.textContent = buttons[index].dataset.description!;
  }
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => inspect(i)),
  );
  inspect(0);

  scene.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const box = scene.getBoundingClientRect();
    scene.style.setProperty(
      "--yaw",
      34 + ((event.clientX - box.left) / box.width - 0.5) * 26 + "deg",
    );
    scene.style.setProperty(
      "--pitch",
      60 + ((event.clientY - box.top) / box.height - 0.5) * 14 + "deg",
    );
  });
  function resetView() {
    scene.style.removeProperty("--yaw");
    scene.style.removeProperty("--pitch");
  }
  scene.addEventListener("pointerleave", resetView);

  let pending = false;
  function update() {
    pending = false;
    const box = scene.getBoundingClientRect();
    const progress = Math.max(
      0,
      Math.min(1, (0.22 * innerHeight - box.top) / box.height),
    );
    scene.style.setProperty(
      "--spread",
      (reduced.matches ? 0 : progress * 7) + "cqw",
    );
    milestones.forEach((item, i) => {
      const threshold = innerWidth > 950 ? 0.84 - 0.12 * i : 0.78;
      item.classList.toggle(
        "reached",
        item.getBoundingClientRect().top < innerHeight * threshold,
      );
    });
  }
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      resetView();
      document.querySelectorAll(".comparison, .flow").forEach((el) => {
        el.getAnimations({ subtree: true }).forEach((animation) =>
          animation.cancel(),
        );
      });
    }
    schedule();
  });
  update();

  function replay(container: Element) {
    if (reduced.matches) return;
    container
      .getAnimations({ subtree: true })
      .forEach((animation) => animation.cancel());
    container.querySelectorAll("b, li").forEach((item, i) => {
      if (item.tagName === "B") {
        item.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: i < 4 ? 750 : 1200,
          delay: i < 4 ? i * 750 : 0,
          fill: "backwards",
        });
      } else {
        item.animate(
          [
            { borderColor: "#ff9358", color: "#ff9358" },
            { borderColor: "#2b343d" },
          ],
          { duration: 1100, delay: i * 650 },
        );
      }
    });
  }
  document.querySelectorAll(".replay").forEach((button) => {
    button.addEventListener("click", () => replay(button.parentElement!));
  });
  document.querySelectorAll("details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (details.open) replay(details);
      schedule();
    });
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target.matches(".comparison")) replay(entry.target);
          entry.target.classList.add("arrived");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.25 },
    );
    document
      .querySelectorAll(".comparison, .row, .timeline, .globe, #contact")
      .forEach((el) => observer.observe(el));
  }
}
