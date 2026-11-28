const navbar = document.querySelector(".navbar");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

// Native anchor navigation accounts for the actual height of the sticky navbar.
function syncNavHeight() {
  const height = navbar.getBoundingClientRect().height;
  document.documentElement.style.setProperty("--measured-nav-height", height + "px");
}

syncNavHeight();
if ("ResizeObserver" in window) {
  new ResizeObserver(syncNavHeight).observe(navbar);
} else {
  window.addEventListener("resize", syncNavHeight);
}

const portrait = document.querySelector(".portrait");
if (portrait && !motionPreference.matches && portrait.animate) {
  const entrance = portrait.animate(
    [
      { opacity: 0.85, transform: "translateY(6px)" },
      { opacity: 1, transform: "translateY(0)" }
    ],
    { duration: 260, easing: "ease-out" }
  );

  const reduceMotion = (event) => {
    if (event.matches) entrance.cancel();
  };

  motionPreference.addEventListener("change", reduceMotion);
  entrance.finished.catch(() => {}).finally(() => {
    motionPreference.removeEventListener("change", reduceMotion);
  });
}

function drawSpectrumWave() {
  const hero = document.querySelector(".hero");
  const wave = hero?.querySelector(".wave");
  const portrait = hero?.querySelector(".portrait");

  if (!wave || !portrait) return;

  const imageURL = "assets/hero-reference.png";
  const svgNS = "http://www.w3.org/2000/svg";
  const mobileArtwork = Array.from(wave.childNodes);
  const originalViewBox = wave.getAttribute("viewBox");

  const desktop = window.matchMedia(
    "(min-width: 56.01rem), " +
    "(min-width: 47.51rem) and (orientation: landscape)"
  );

  // Coordinates use the full reference image, including its 85px navbar.
  const sourceX = [0, 994, 1558, 1672];
  const sourceY = [85, 176, 798, 941];

  const defs = document.createElementNS(svgNS, "defs");
  defs.innerHTML = `
    <filter id="wave-soft-edge"
            x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="3"/>
    </filter>

    <mask id="wave-cutout"
          maskUnits="userSpaceOnUse"
          maskContentUnits="userSpaceOnUse"
          x="0" y="85" width="1672" height="856">

      <path fill="white" filter="url(#wave-soft-edge)"
            d="M -20 731
               L 700 731
               Q 731 728 751 694
               L 751 625
               Q 871 453 993 405
               L 1170 145
               L 1330 75
               L 1690 75
               L 1690 537
               Q 1618 544 1555 602
               L 1135 821
               Q 990 948 795 957
               L -20 957 Z"/>

      <g fill="black">
        <rect x="850"  y="428" width="70"  height="74"/>
        <rect x="990"  y="172" width="483" height="560" rx="49"/>
        <rect x="1117" y="256" width="445" height="546" rx="49"/>
        <rect x="1032" y="206" width="492" height="574" rx="53"/>
      </g>
    </mask>

    <g id="reference-wave-art" mask="url(#wave-cutout)">
      <image href="${imageURL}"
             x="0" y="0" width="1672" height="941"
             preserveAspectRatio="none"/>
    </g>
  `;

  // The middle tile follows the portrait. The surrounding tiles carry
  // the original strands smoothly out to the edges of the browser.
  const tiles = [];

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const tile = document.createElementNS(svgNS, "svg");
      const use = document.createElementNS(svgNS, "use");

      tile.setAttribute("viewBox", [
        sourceX[col],
        sourceY[row],
        sourceX[col + 1] - sourceX[col],
        sourceY[row + 1] - sourceY[row]
      ].join(" "));

      tile.setAttribute("preserveAspectRatio", "none");
      tile.setAttribute("overflow", "hidden");
      use.setAttribute("href", "#reference-wave-art");

      tile.append(use);
      tiles.push({ tile, row, col });
    }
  }

  function fitWave() {
    if (!desktop.matches) {
      if (defs.parentNode === wave) {
        wave.replaceChildren(...mobileArtwork);
        wave.setAttribute("viewBox", originalViewBox);
      }
      return;
    }

    const frame = wave.getBoundingClientRect();
    const panel = portrait.getBoundingClientRect();

    if (!frame.width || !frame.height) return;

    const x = [0, panel.left - frame.left, panel.right - frame.left, frame.width];
    const y = [0, panel.top - frame.top, panel.bottom - frame.top, frame.height];

    wave.setAttribute("viewBox", `0 0 ${frame.width} ${frame.height}`);

    for (const { tile, row, col } of tiles) {
      tile.setAttribute("x", x[col]);
      tile.setAttribute("y", y[row]);
      tile.setAttribute("width", Math.max(0, x[col + 1] - x[col]));
      tile.setAttribute("height", Math.max(0, y[row + 1] - y[row]));
    }

    if (defs.parentNode !== wave) {
      wave.replaceChildren(defs, ...tiles.map(({ tile }) => tile));
    }
  }

  const source = new Image();
  source.onload = () => {
    fitWave();

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(fitWave);
      observer.observe(hero);
      observer.observe(portrait);
    }

    window.addEventListener("resize", fitWave);
    desktop.addEventListener("change", fitWave);

    // Align once more after the existing portrait entrance animation.
    Promise.allSettled(
      portrait.getAnimations().map(animation => animation.finished)
    ).then(fitWave);
  };

  source.src = imageURL;
}

drawSpectrumWave();