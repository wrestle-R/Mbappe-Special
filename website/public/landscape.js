// Coordinates are relative to the setting sun. Only moving details are drawn
// each frame. The six depth layers are cached until the palette or size changes.
(() => {
  const canvas = document.querySelector(".landscape");
  const hero = canvas.parentElement;
  const copy = hero.querySelector(".wrap");
  const ctx = canvas.getContext("2d");
  const control = document.querySelector("#motion");
  const sunButton = document.querySelector("#sun");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // The water and sun keep the same geometry while the sky expands above them.
  const base = 256,
    horizon = 174;
  let height, skyTop, towerY;
  let width, sun, tower, layers, stars, ripples, day;
  const color = (dusk, dawn) => (day ? dawn : dusk);
  let paused = false,
    visible = false,
    frame,
    time = 0,
    last = 0;
  let pan = 0,
    target = 0;
  let seed;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (min, max) => min + random() * (max - min);
  function layer(paint) {
    const sheet = document.createElement("canvas");
    sheet.width = width + 40;
    sheet.height = height;
    const g = sheet.getContext("2d");
    g.translate(sun + 20, -skyTop);
    paint(g);
    return sheet;
  }
  function rect(g, fill, x, y, w = 1, h = 1) {
    g.fillStyle = fill;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(g, fill, x0, y0, x1, y1) {
    const n = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(y1 - y0), Math.abs(x1 - x0))),
    );
    for (let i = 0; i <= n; i++)
      rect(g, fill, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
  }
  function wash(g, stops, start, end) {
    const gradient = g.createLinearGradient(0, start, 0, end);
    for (const [v, c] of stops) gradient.addColorStop(v, c);
    return gradient;
  }
  function glow(g, x, y, r, ink) {
    const halo = g.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, ink);
    halo.addColorStop(1, ink.slice(0, 7) + "00");
    rect(g, halo, x - r, y - r, 2 * r, 2 * r);
  }
  function sky(g) {
    const dawn = [
      [0, "#fff9ec"],
      [0.39, "#ffedd2"],
      [0.63, "#ffc48d"],
      [0.9, "#ff9663"],
      [1, "#ffce69"],
    ];
    const dusk = [
      [0, "#141319"],
      [0.36, "#261b2a"],
      [0.57, "#5c283e"],
      [0.79, "#d65044"],
      [1, "#ffad48"],
    ];
    rect(
      g,
      wash(g, day ? dawn : dusk, skyTop, horizon),
      -sun - 20,
      skyTop,
      width + 40,
      horizon - skyTop,
    );
    rect(
      g,
      wash(
        g,
        [
          [0, color("#ff8744", "#f39965")],
          [1, color("#281a33", "#923d48")],
        ],
        horizon,
        base,
      ),
      -sun - 20,
      horizon,
      width + 40,
      base - horizon,
    );
    glow(g, -sun * 0.6, 124, 194, "#ff672c4d");
    glow(g, sun * 0.6, 124, 194, "#ff672c4d");
    glow(g, 0, 142, 165, "#ff6c1cb3");
    glow(g, 0, 141, 92, "#ffca30e5");
    for (let i = 0; i < width * 23; i++)
      rect(
        g,
        random() > 0.5 ? "#ffe2af0b" : "#170d1c0d",
        range(-sun, width - sun),
        range(skyTop, horizon),
      );
    const disk = wash(
      g,
      [
        [0, "#fffde5"],
        [0.57, "#ffecaa"],
        [1, "#ffbc50"],
      ],
      81,
      157,
    );
    for (let y = -36; y <= 36; y++) {
      const r = Math.round(Math.sqrt(36.5 ** 2 - y * y));
      rect(g, disk, -r, 118 + y, 2 * r);
    }
    glow(g, 0, 118, 65, "#fffbac52");
    // A sunlit path on the water, seen between the headlands.
    for (let y = horizon; y < base; y++) {
      const d = y - horizon;
      const radius = 19 + d * 0.22;
      rect(g, "#ff982b5c", -radius * 1.6, y, radius * 3);
      rect(g, "#ffb72d8f", -random() * radius, y, range(0.6, 1.4) * radius);
      for (let i = 0; i < 12; i++)
        rect(
          g,
          random() < 0.5 ? "#ffab5044" : "#4f213641",
          range(-170, 170),
          y,
          range(2, 20),
        );
    }
  }
  function clouds(g) {
    // Irregular cloud banks with narrow, broken edges facing the sun.
    for (const [x, y, w, h] of [
      // Keep high clouds below the subtitle on narrow screens.
      [-sun * 0.94, width < 920 ? 73 : 20, 102, 11],
      [sun * 0.67, width < 920 ? 80 : 29, 98, 14],
      [-238, 80, 79, 16],
      [-153, 98, 74, 8],
      [-83, 119, 63, 3],
      [29, 108, 74, 7],
      [104, 85, 96, 15],
      [66, 79, 68, 6],
      [-28, 133, 84, 3],
      [-194, 124, 70, 5],
      [122, 98, 89, 8],
    ]) {
      const body = color("#62243c8a", "#ffe8c574");
      const light = color("#ff9d6180", "#fff6d39a");
      for (let i = 0; i < w; i++) {
        const t = random(),
          cap = Math.sin(Math.PI * t);
        const rise =
          h * cap * (0.72 + 0.22 * Math.sin(t * 16) + 0.1 * Math.sin(t * 27));
        const start = x + t * w,
          length = range(3, w * 0.3);
        const top = y - range(0, rise);
        rect(g, body, start, top, length, range(1, Math.max(2, y - top)));
        if (i % 4 === 0) rect(g, light, start, top + 2, range(4, 17));
      }
      for (let i = 0; i < 12; i++)
        rect(
          g,
          light,
          x + range(-w * 0.2, w),
          y + range(0, 4),
          range(3, w * 0.4),
        );
    }
  }
  // Midpoint displacement gives each ridge several scales of detail, with
  // the major saddles and peaks laid out by hand around the water.
  function profile(points, roughness) {
    const heights = new Map();
    function split(a, b, c, d) {
      if (c - a <= 1) {
        heights.set(a, Math.round(b));
        return;
      }
      const u = Math.floor((a + c) / 2);
      const v =
        b +
        ((d - b) * (u - a)) / (c - a) +
        range(-1, 1) * roughness * Math.min(6, Math.sqrt(c - a));
      split(a, b, u, v);
      split(u, v, c, d);
    }
    for (let i = 1; i < points.length; i++)
      split(...points[i - 1], ...points[i]);
    return heights;
  }
  // Compose the valley around the middle of the catalog. The shoulders rise on
  // wider layouts, leaving a clear patch of sky behind the installation control.
  function elevation(x) {
    const distance = Math.abs(x);
    return Math.round(Math.min(104, Math.max(0, distance - 116) * 0.275));
  }
  function ridge(points) {
    const scale = sun / 280;
    return points.map(([x, y]) => {
      const at = Math.round(x * scale);
      return [at, y - elevation(at)];
    });
  }
  function mountains(g) {
    const ranges = [
      [
        [
          [-480, 123],
          [-270, 64],
          [-230, 96],
          [-200, 89],
          [-183, 106],
          [-165, 82],
          [-131, 127],
          [-116, 111],
          [-96, 116],
          [-82, 123],
          [-64, 106],
          [-27, 141],
          [-16, 135],
          [7, 153],
          [24, 139],
          [33, 142],
          [58, 114],
          [69, 122],
          [89, 97],
          [130, 135],
          [170, 91],
          [197, 110],
          [229, 72],
          [260, 92],
          [430, 70],
        ],
        color("#b04344", "#d15e45"),
        color("#ff8950", "#ffac65"),
      ],
      [
        [
          [-480, 104],
          [-254, 115],
          [-230, 105],
          [-206, 127],
          [-177, 121],
          [-145, 134],
          [-124, 119],
          [-84, 147],
          [-49, 133],
          [-12, 155],
          [3, 152],
          [14, 158],
          [49, 141],
          [59, 149],
          [108, 112],
          [137, 125],
          [195, 125],
          [222, 93],
          [257, 129],
          [435, 104],
        ],
        color("#77293e", "#b34a3e"),
        color("#d25340", "#f87d47"),
      ],
      [
        [
          [-480, 116],
          [-204, 125],
          [-139, 152],
          [-102, 143],
          [-65, 155],
          [-49, 151],
          [-31, 163],
          [-18, 161],
          [7, 173],
          [27, 160],
          [48, 160],
          [73, 138],
          [89, 140],
          [126, 136],
          [168, 114],
          [441, 100],
        ],
        color("#452037", "#85323b"),
        color("#982f37", "#d15345"),
      ],
    ];
    for (const [points, shade, lit] of ranges) {
      const heights = profile(ridge(points), 0.86);
      for (const [x, y] of heights) {
        rect(g, shade, x, y, 1, horizon - y);
        const towardSun = x < 0 ? 1 : -1;
        const face = heights.get(x + 6 * towardSun) - y;
        if (face > 0) {
          const depth = Math.min(face * 1.4 + random() * 5, horizon - y);
          for (let k = 0; k < depth; k++) {
            if (random() > 0.23 + (k / depth) * 0.65)
              rect(g, lit, x - k * 0.28 * towardSun, y + k);
          }
        }
      }
    }
    // Lit cabins in the distance.
    for (const x of [-79, -58, -47, 47, 54, 86]) {
      for (let i = 0; i < 6; i++)
        rect(g, "#ffac59", x + range(-6, 7), range(169, 174), random() * 2);
      glow(g, x, 171, 10, "#fa662c60");
    }
  }
  function pine(g, x, y, h, ink, lit) {
    if (h < 9) {
      rect(g, ink, x, y - h, 1, h + 1);
      return;
    }
    rect(g, ink, x, y - h, Math.max(1, h / 47), h + 1);
    for (let i = 2; i < h * 0.89; i += Math.max(1, Math.round(i * 0.075))) {
      for (const side of [-1, 1]) {
        const spread = range(0.13, 0.26) * i;
        const start = y - h + i;
        for (let j = 0; j < spread; j++) {
          const down = Math.round(j * 0.6 + range(-1, 1));
          const len = Math.round(
            range(1, 2 + i * 0.08) * (1 - (0.54 * j) / spread),
          );
          rect(g, ink, x + j * side, start + down, 1, len);
          if (lit && j > spread - 2 && side < 0 && random() < 0.55)
            rect(g, lit, x + j * side, start + down);
        }
      }
    }
  }
  function shore(g, points, ink, trees, floor = base) {
    const hill = profile(ridge(points), 0.44);
    for (const [x, y] of hill) {
      if (y > floor) continue;
      rect(g, ink, x, y, 1, floor - y + 1);
      if (random() < 0.36 && y < floor - 2)
        pine(g, x, y + 1, Math.round(3 + trees * random() ** 2), ink);
    }
    if (floor < base) {
      for (const [x, y] of hill) {
        const depth = Math.min(10, (floor - y) * 0.55);
        rect(g, ink, x, floor + 1, 1, Math.floor(depth * 0.43));
        for (let j = 0; j < 2; j++)
          rect(g, ink, x, floor + random() * depth, range(2, 9));
        if (random() < 0.11) rect(g, "#ff916270", x, floor + 2, range(1, 14));
      }
    }
  }
  function lookout(g) {
    const ink = color("#150f19", "#562535"),
      rim = "#ef7641";
    g.save();
    g.translate(tower, towerY);
    // Splayed timber legs, cross-braces and stairs.
    for (let i = 0; i < 4; i++) {
      line(g, ink, -14 + i, 5, -11 + i, -40);
      line(g, ink, 11 + i, 5, 8 + i, -40);
    }
    for (const y of [0, -18]) {
      for (let w = 0; w < 2; w++) {
        line(g, ink, -11, y - w, 11, y - 17 - w);
        line(g, ink, 11, y - w, -11, y - 17 - w);
      }
      rect(g, ink, -13, y - 18, 26, 2);
    }
    line(g, rim, -15, 2, -12, -36);
    for (let i = 0; i < 15; i++) rect(g, ink, 15 + i * 1.5, -37 + i * 2.6, 5);
    line(g, ink, 16, -37, 38, 1);
    line(g, ink, 16, -44, 39, -5);
    rect(g, ink, -20, -41, 41, 5);
    rect(g, "#682932", -20, -37, 32);
    rect(g, ink, -14, -57, 28, 16);
    rect(g, "#8c3324", -14, -48, 15, 6);
    rect(g, rim, -14, -56, 1, 12);
    for (let i = 0; i < 5; i++) {
      rect(g, i < 3 ? "#ffb848" : "#9b3521", -13 + i * 5, -55, 4, 8);
      if (i < 3) rect(g, "#fff197", -13 + i * 5, -54, 4, 3);
    }
    for (let i = -20; i < 21; i += 4) rect(g, ink, i, -45, 1, 5);
    rect(g, ink, -20, -45, 41);
    rect(g, rim, -20, -45, 6);
    for (let i = 0; i < 9; i++) rect(g, ink, -3 - i * 2, -65 + i, 6 + i * 4);
    line(g, rim, -20, -57, -3, -65);
    rect(g, ink, -10, -89, 1, 30);
    rect(g, ink, -14, -83, 9);
    rect(g, ink, -12, -79, 5);
    rect(g, ink, 8, -72, 2, 12);
    line(g, ink, -10, -79, 0, -64);
    for (let i = 0; i < 140; i++) {
      const sag = 11 * Math.sin((Math.PI * i) / 122);
      rect(g, ink, 20 + i, -42 + sag - i * 0.15);
      rect(g, ink, 20 + i, -39 + sag * 1.36 - i * 0.15);
    }
    glow(g, -6, -51, 23, "#ff8c2580");
    g.restore();
  }
  function forest(g) {
    const ink = color("#241429", "#72303c");
    shore(
      g,
      [
        [-760, 118],
        [-240, 143],
        [-182, 142],
        [-131, 141],
        [-105, 161],
        [-61, 172],
        [-38, 186],
      ],
      ink,
      13,
      186,
    );
    shore(
      g,
      [
        [27, 182],
        [52, 171],
        [69, 167],
        [99, 151],
        [151, 148],
        [451, 117],
      ],
      ink,
      10,
      182,
    );
    shore(
      g,
      [
        [-752, 120],
        [-225, 161],
        [-155, 156],
        [-130, 165],
        [-113, 185],
        [-83, 191],
        [-68, 208],
      ],
      color("#190f20", "#582834"),
      19,
      208,
    );
  }
  function cliffs(g) {
    const ink = color("#100e17", "#44212d"),
      lit = color("#6e2932", "#ac483e");
    const hill = profile(
      [
        [tower - 84, 255],
        [tower - 70, 228],
        [tower - 53, 220],
        [tower - 42, 190],
        [tower - 30, 185],
        [tower - 24, 172],
        [tower - 11, 164],
        [tower + 14, 165],
        [tower + 39, 154],
        [tower + 76, 156],
        [tower + 110, 120],
        [Math.max(sun + 24, tower + 150), 119],
      ].map(([x, y]) => [x, y - elevation(x)]),
      0.82,
    );
    for (const [x, y] of hill) {
      rect(g, ink, x, y, 1, base - y);
      if (hill.get(x - 2) > y) {
        rect(g, lit, x, y, 1, random() * 8);
        if (random() < 0.4) rect(g, "#db6235", x, y);
      }
      if (x > tower + 22 && random() < 0.3)
        pine(g, x, y + 2, Math.floor(range(16, 70)), ink, lit);
      else if (x < tower - 29 && random() < 0.21)
        pine(g, x, y + 2, Math.floor(range(4, 19)), ink, lit);
    }
    lookout(g);
    if (width > 670) hut(g);
    for (const [x, h] of [
      [53, 76],
      [81, 102],
      [112, 72],
      [158, 113],
    ])
      pine(g, tower + x, 166 - elevation(tower + x), h, ink, lit);
  }
  // A small hut and the lookout sit on opposite sides of the valley.
  function hut(g) {
    const x = -tower,
      y = 195 - elevation(x);
    const ink = color("#1c1220", "#502331");
    g.save();
    g.translate(x, y);
    // Root the cabin on a ledge extending into the trees.
    for (let i = 0; i < 34; i++) rect(g, ink, -51 - i, -3 + i, 78 + i * 2);
    rect(g, ink, -23, -26, 44, 30);
    rect(g, "#753029", -15, -26, 32, 22);
    rect(g, ink, 7, -47, 4, 22);
    rect(g, ink, 6, -48, 6, 2);
    rect(g, ink, -23, -29, 44, 4);
    for (let i = 0; i < 14; i++) {
      rect(g, ink, -10 - i, -41 + i, 18 + 2 * i);
      rect(g, "#e7662d", 8 + i, -41 + i, 2);
    }
    for (const x of [-9, 3, 10]) rect(g, "#ffad47", x, -22, 5, 8);
    rect(g, ink, -8, -9, 26, 4);
    rect(g, ink, -12, -20, 30, 1);
    rect(g, ink, -5, -9, 2, 12);
    rect(g, ink, 14, -9, 2, 13);
    rect(g, "#de6e42", -13, -6, 33, 1);
    glow(g, 6, -18, 21, "#ff842d65");
    g.restore();
  }
  function near(g) {
    const ink = color("#0c0c10", "#341d28"),
      rim = color("#522234", "#873841");
    const hill = profile(
      ridge([
        [-350, 160],
        [-255, 216],
        [-219, 202],
        [-198, 201],
        [-178, 226],
        [-158, 211],
        [-138, 228],
        [-105, 214],
        [-79, 220],
        [-54, 243],
        [-20, 258],
        [26, 265],
        [63, 239],
        [96, 225],
        [133, 232],
        [181, 233],
        [210, 207],
        [248, 202],
        [350, 177],
      ]),
      0.75,
    );
    for (const [x, y] of hill) {
      rect(g, ink, x, y, 1, base - y + 1);
      if (random() < 0.38) pine(g, x, y + 4, range(5, 17), ink);
    }
    for (const [x, h] of [
      [-276, 94],
      [-256, 74],
      [-238, 87],
      [-223, 106],
      [-211, 86],
      [-164, 49],
      [-154, 58],
      [-126, 34],
      [-111, 66],
      [-93, 42],
      [-70, 34],
      [-61, 42],
      [-39, 18],
      [48, 25],
      [66, 32],
      [85, 53],
      [108, 35],
      [124, 28],
      [160, 32],
      [211, 65],
      [252, 81],
      [268, 64],
    ]) {
      const at = Math.round((x * sun) / 280);
      pine(g, at, hill.get(at) + 8, h, ink, rim);
    }
  }
  function build() {
    seed = 8133;
    day = document.documentElement.classList.contains("light");
    const valley = canvas.clientHeight - copy.offsetHeight;
    const density = 194 / Math.max(1, valley);
    width = canvas.width = 2 * Math.round((canvas.clientWidth * density) / 2);
    height = canvas.height = Math.round(canvas.clientHeight * density);
    skyTop = base - height;
    sun = width / 2;
    tower = Math.round(sun * 0.66);
    towerY = 169 - elevation(tower);
    stars = Array.from({ length: 180 }, () => [
      range(-sun, sun),
      range(skyTop, 110),
      random() * 6,
    ]);
    ripples = Array.from({ length: 850 }, () => [
      range(-sun * 0.56, sun * 0.56),
      range(horizon, base),
      range(0, 7),
      random(),
    ]);
    layers = [sky, clouds, mountains, forest, cliffs, near].map(layer);
  }
  const meteors = [];
  function meteor(x, y) {
    if (meteors.length < 5) meteors.push({ x, y, start: time });
  }
  function draw() {
    const offset = (i) => Math.round(pan * i);
    ctx.setTransform(1, 0, 0, 1, 0, -skyTop);
    const show = (i, move = 0) => ctx.drawImage(layers[i], move - 20, skyTop);
    show(0);
    if (!day) {
      for (const [x, y, t] of stars) {
        ctx.globalAlpha =
          (0.52 + 0.38 * Math.sin(time * 1.5 + t * 6)) *
          (1 - (y - skyTop) / (145 - skyTop));
        rect(ctx, "#fff6e0", x + sun, y);
        if (t > 5.76) {
          rect(ctx, "#ffd2a68f", x + sun - 1, y, 3);
          rect(ctx, "#ffd2a68f", x + sun, y - 1, 1, 3);
        }
      }
      ctx.globalAlpha = 1;
      if (!paused && !reduced.matches && time > nextMeteor) {
        meteor(
          random() > 0.5 ? sun * 1.78 : sun * 0.44,
          range(skyTop + 5, skyTop + 60),
        );
        nextMeteor = time + range(8, 17);
      }
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const { x, y, start } = meteors[i];
      const t = time - start;
      if (t > 1.1) {
        meteors.splice(i, 1);
        continue;
      }
      for (let k = 0; k < 51; k++) {
        const s = t * 121 - k;
        if (s < 0) break;
        ctx.globalAlpha = (1 - k / 51) * Math.min(1, (1.1 - t) * 3);
        rect(ctx, "#ffe6ba", x - s, y + s * 0.42, 1, k < 3 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
    }
    show(1, Math.round(Math.sin(time * 0.086) * 17));
    for (const [dx, dy] of [
      [0, 0],
      [-14, 5],
      [-28, 11],
      [-17, -5],
      [-40, 14],
      [-48, 9],
    ]) {
      const x = ((time * 7 + sun * 0.72) % (width + 66)) + dx;
      const y = 106 + dy + 4 * Math.sin(time * 0.6 + dx * 0.02);
      const wing = Math.round(1.5 * Math.sin(time * 4 + dx * 0.8));
      rect(ctx, "#371829", x, y, 3);
      line(ctx, "#371829", x - 2, y + wing, x, y);
      line(ctx, "#371829", x + 4, y + wing, x + 2, y);
    }
    show(2, offset(2));
    for (const [x, y, t, n] of ripples) {
      const dx = x + Math.sin(time * 0.65 + t * 5) * 4;
      const bright =
        Math.abs(dx) <
        (7 + (y - horizon) * 0.45) * (1 + 0.58 * Math.cos(time * 1.5 + t));
      const ink = bright
        ? n > 0.56
          ? "#ffe988"
          : "#ffbc44"
        : n < 0.52
          ? "#ff95584a"
          : "#38183255";
      rect(ctx, ink, sun + dx, y, 1 + n * 10);
    }
    show(3, offset(4));
    show(4, offset(8));
    if (Math.cos(time * 2.5) > 0.24) {
      const x = sun + tower - 10 + offset(8);
      glow(ctx, x, towerY - 89, 6, "#ff40008a");
      rect(ctx, "#ff9067", x - 1, towerY - 90, 2, 2);
    }
    if (width > 670) {
      // Smoke drifts away from the opposite ridge's beacon.
      const chimney = sun - tower + offset(8) + 9;
      for (let k = 0; k < 11; k++) {
        const age = (time * 0.19 + k / 11) % 1;
        ctx.globalAlpha = 0.46 * (1 - age);
        rect(
          ctx,
          "#ffdabe",
          chimney - 4 * age - 32 * age * age + 2 * Math.sin(age * 10 - time),
          147 - elevation(-tower) - 38 * age,
          2 + 7 * age,
          3 + age,
        );
      }
      ctx.globalAlpha = 1;
    }
    show(5, offset(15));
    if (!day)
      for (let i = 0; i < 27; i++) {
        const x = Math.cos(i * 1.41) * sun + Math.sin(time * 0.4 + i) * 7;
        const y = 225 + Math.cos(time * 0.28 + i * 9) * 27;
        if (Math.abs(x) < 70) continue;
        ctx.globalAlpha = Math.max(0, Math.cos(time * 1.4 + i * 24));
        rect(ctx, "#ffbf65", sun + x, y);
      }
    ctx.globalAlpha = 1;
  }
  let nextMeteor = 0.5;
  function tick(now) {
    if (now - last > 1000 / 30) {
      const dt = Math.min(now - last, 80) * 0.001;
      time += dt;
      last = now;
      pan += (target - pan) * (1 - Math.exp(-dt * 5));
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function positionSun() {
    const diameter = (canvas.clientHeight * 73) / height;
    sunButton.style.width = diameter + "px";
    sunButton.style.left = (sun / width) * 100 + "%";
    sunButton.style.top =
      canvas.offsetTop + (canvas.clientHeight * (118 - skyTop)) / height + "px";
    sunButton.hidden = false;
  }
  function update() {
    cancelAnimationFrame(frame);
    control.hidden = reduced.matches;
    if (!visible || !canvas.clientHeight) return;
    if (reduced.matches) {
      pan = target = 0;
      meteors.length = 0;
    }
    if (!layers || day !== document.documentElement.classList.contains("light"))
      build();
    positionSun();
    draw();
    // Keep the two landscapes aligned while the new palette sweeps in.
    if (
      !reduced.matches &&
      !paused &&
      !document.documentElement.classList.contains("changing-theme") &&
      !document.querySelector("dialog[open]")
    )
      frame = requestAnimationFrame(tick);
  }
  new MutationObserver(update).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  const dialogs = new MutationObserver(update);
  document
    .querySelectorAll("dialog")
    .forEach((el) =>
      dialogs.observe(el, { attributes: true, attributeFilter: ["open"] }),
    );
  const sizeObserver = new ResizeObserver(() => {
    layers = null;
    update();
  });
  sizeObserver.observe(canvas);
  sizeObserver.observe(copy);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  reduced.addEventListener("change", update);
  control.onclick = () => {
    paused = !paused;
    control.classList.toggle("paused", paused);
    control.setAttribute(
      "aria-label",
      paused ? "Play animation" : "Pause animation",
    );
    update();
  };
  hero.onpointermove = (e) => {
    if (!reduced.matches && !paused && e.pointerType === "mouse") {
      const bounds = canvas.getBoundingClientRect();
      target = 1 - (2 * (e.clientX - bounds.left)) / bounds.width;
    }
  };
  hero.addEventListener("pointerdown", (e) => {
    if (
      paused ||
      reduced.matches ||
      e.button !== 0 ||
      e.target.closest("button")
    )
      return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const y = skyTop + ((e.clientY - rect.top) / rect.height) * height;
    if (y >= skyTop && y < 150) meteor(x + 50, Math.max(skyTop, y - 21));
  });
  hero.onpointerleave = () => {
    target = 0;
  };
})();
