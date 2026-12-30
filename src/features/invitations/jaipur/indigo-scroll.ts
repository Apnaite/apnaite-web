// Timing is expressed in viewport heights travelled since the cloth entered.
// Leave the reading surface in normal flow, even for a very long guest list.
export function printCloth(
  frame: HTMLElement,
  edge: number,
  track: (node: Element | null, frames: Keyframe[]) => void,
) {
  const press = "cubic-bezier(.45,0,.68,1)";
  const lift = "cubic-bezier(.22,.7,.28,1)";
  const find = (selector: string) => frame.querySelector(selector);
  const block = find("[data-block]");
  if (block) {
    // Lift the carved block only after the print and handle coincide.
    track(block, [
      {
        offset: 0,
        opacity: 0,
        transform: "translate3d(-154%,32%,90px) rotate(-27deg) rotateY(-38deg)",
      },
      {
        offset: edge * 0.18,
        opacity: 1,
        transform: "translate3d(-68%,12%,74px) rotate(-17deg) rotateY(-18deg)",
        easing: lift,
      },
      {
        offset: edge * 0.43,
        opacity: 1,
        transform: "translateZ(34px) rotate(-3deg)",
        easing: press,
      },
      { offset: edge * 0.52, opacity: 1, transform: "none" },
      { offset: edge * 0.57, opacity: 1, transform: "none", easing: lift },
      {
        offset: edge * 0.73,
        opacity: 1,
        transform: "translate3d(42%,-14%,76px) rotate(11deg) rotateY(33deg)",
        easing: press,
      },
      {
        offset: edge * 0.92,
        opacity: 0,
        transform: "translate3d(230%,-63%,155px) rotate(28deg) rotateY(61deg)",
      },
    ]);
    track(find("[data-imprint]"), [
      { offset: edge * 0.49, opacity: 0 },
      { offset: edge * 0.56, opacity: 0.66 },
      { offset: edge * 0.82, opacity: 1 },
    ]);
  }
  const dye = find("[data-dye]");
  if (dye) {
    const origin = {
      mehendi: "34% 74%",
      sangeet: "77% 28%",
      wedding: "50% 89%",
      reception: "50% 23%",
    };
    const centre = origin[dye.getAttribute("data-dye") as keyof typeof origin] ?? "50% 50%";
    track(dye, [
      {
        offset: edge * 0.34,
        clipPath: "circle(0% at " + centre + ")",
        opacity: 0.82,
        easing: "cubic-bezier(.4,0,.45,1)",
      },
      { offset: edge * 0.92, clipPath: "circle(120% at " + centre + ")", opacity: 1 },
    ]);
    track(find("[data-light]"), [
      { offset: edge * 0.62, opacity: 0 },
      { offset: edge * 0.9, opacity: 1 },
    ]);
    track(find("[data-trace]"), [
      { offset: edge * 0.17, strokeDashoffset: 1, easing: "ease-in-out" },
      { offset: edge * 0.92, strokeDashoffset: 0 },
    ]);
  }
  frame.querySelectorAll<HTMLElement>("[data-swatch]").forEach((cloth, i) => {
    track(cloth, [
      {
        offset: edge * (0.5 + i * 0.04),
        opacity: 0,
        transform: "rotate(" + -Number(cloth.dataset.swatch) * 31 + "deg) translateY(15px)",
        easing: lift,
      },
      { offset: edge * (0.79 + i * 0.06), opacity: 1, transform: "none" },
    ]);
  });
  frame.querySelectorAll("[data-sprig]").forEach((sprig, i) => {
    track(sprig, [
      {
        offset: edge * (0.27 + i * 0.12),
        opacity: 0,
        transform: "rotate(48deg) scale(.26)",
        easing: lift,
      },
      { offset: edge * (0.77 + i * 0.13), opacity: 1, transform: "none" },
    ]);
  });
  track(find("[data-bud]"), [
    { offset: edge * 0.46, transform: "scale(.01)", easing: lift },
    { offset: edge * 0.92, transform: "none" },
  ]);
  frame.querySelectorAll("[data-bird]").forEach((bird, i) => {
    track(bird, [
      {
        offset: edge * (0.28 + i * 0.09),
        transform: "translate(-75px,-28px) rotate(-16deg)",
        opacity: 0,
        easing: lift,
      },
      { offset: edge * (0.69 + i * 0.09), transform: "none", opacity: 1 },
    ]);
  });
  track(find("[data-letter]"), [
    { offset: edge * 0.61, opacity: 0, transform: "translateY(25px)", easing: lift },
    { offset: edge * 0.96, opacity: 1, transform: "none" },
  ]);
  track(find("[data-lens]"), [
    { offset: edge * 0.28, transform: "scale(.14) rotate(-162deg)", easing: lift },
    { offset: edge * 0.94, transform: "none" },
    { offset: 1 - edge * 0.88, transform: "none" },
    { offset: 1 - edge * 0.32, transform: "scale(.5) rotate(105deg)" },
  ]);
  track(find("[data-day]"), [
    { offset: edge * 0.56, opacity: 0, transform: "scale(2) rotate(20deg)", easing: press },
    { offset: edge * 0.79, opacity: 1, transform: "scale(.93)" },
    { offset: edge * 0.91, opacity: 1, transform: "none" },
  ]);
  track(find("[data-panorama]"), [
    { offset: edge * 0.2, clipPath: "inset(0 50%)", transform: "scale(1.24)", easing: lift },
    { offset: edge * 0.88, clipPath: "inset(0 0%)", transform: "scale(1.05)" },
    { offset: 1 - edge * 0.33, clipPath: "inset(0 0%)", transform: "none" },
  ]);
  frame.querySelectorAll("[data-photo]").forEach((photo, i) => {
    track(photo, [
      {
        offset: edge * (0.24 + i * 0.19),
        transform: "perspective(700px) rotateX(-54deg)",
        opacity: 0,
        easing: lift,
      },
      { offset: edge * (0.69 + i * 0.24), transform: "none", opacity: 1 },
    ]);
  });
  track(find("[data-lines]"), [
    { offset: edge * 0.24, opacity: 0.06, transform: "translateY(2.4rem)", easing: lift },
    { offset: edge * 0.76, opacity: 1, transform: "none" },
  ]);
}
