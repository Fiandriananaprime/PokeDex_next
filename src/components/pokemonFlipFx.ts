// @ts-nocheck
/**
 * Moteur d'effets de retournement (canvas) : un effet par type de Pokémon.
 * Utilisé par PokemonCard.tsx via runFlipFx(FLIP_FX[type], canvases, geoFor(width), opts).
 */
const Ft = (obj, key, value) => {
  Object.defineProperty(obj, typeof key !== "symbol" ? key + "" : key, {
    enumerable: true,
    configurable: true,
    writable: true,
    value,
  });
  return value;
};

const engine = (() => {
  let t = Math.PI * 2,
    l = (i, C = 0, w = 1) => (i < C ? C : i > w ? w : i),
    a = (i, C, w) => i + (C - i) * w,
    e = (i, C, w) => {
      let O = l((w - i) / (C - i));
      return O * O * (3 - 2 * O);
    },
    n = (i) => 1 - Math.pow(1 - l(i), 3),
    u = (i) => l(i) * l(i);
  function o(i) {
    return () => {
      ((i |= 0), (i = (i + 1831565813) | 0));
      let C = Math.imul(i ^ (i >>> 15), 1 | i);
      return (
        (C = (C + Math.imul(C ^ (C >>> 7), 61 | C)) ^ C),
        ((C ^ (C >>> 14)) >>> 0) / 4294967296
      );
    };
  }
  let d = (i) => {
      let C = parseInt(i.slice(1), 16);
      return [(C >> 16) & 255, (C >> 8) & 255, C & 255];
    },
    p = (i, C) => `rgba(${i[0] | 0},${i[1] | 0},${i[2] | 0},${C})`,
    A = (i, C, w) => [a(i[0], C[0], w), a(i[1], C[1], w), a(i[2], C[2], w)];
  function B(i, C) {
    let w = Math.sin(i * 127.1 + C * 311.7) * 43758.5453;
    return w - Math.floor(w);
  }
  function H(i, C) {
    let w = Math.floor(i),
      O = Math.floor(C),
      T = i - w,
      g = C - O,
      S = T * T * (3 - 2 * T),
      r = g * g * (3 - 2 * g);
    return a(a(B(w, O), B(w + 1, O), S), a(B(w, O + 1), B(w + 1, O + 1), S), r);
  }
  function E(i, C, w = 3) {
    let O = 0,
      T = 0.5;
    for (let g = 0; g < w; g++)
      ((O += T * H(i, C)), (i *= 2.03), (C *= 2.03), (T *= 0.5));
    return O / (1 - Math.pow(0.5, w));
  }
  let q = new Map();
  function $(i, C) {
    let w = document.createElement("canvas");
    return ((w.width = i), (w.height = C), w);
  }
  let ut = $;
  function it(i, C = 1) {
    let w = "g" + i + C,
      O = q.get(w);
    if (O) return O;
    O = $(64, 64);
    let T = O.getContext("2d"),
      g = T.createRadialGradient(32, 32, 0, 32, 32, 32);
    return (
      g.addColorStop(0, `rgba(255,255,255,${C})`),
      g.addColorStop(0.18, p(i, 0.95)),
      g.addColorStop(0.5, p(i, 0.32)),
      g.addColorStop(1, p(i, 0)),
      (T.fillStyle = g),
      T.fillRect(0, 0, 64, 64),
      q.set(w, O),
      O
    );
  }
  function x(i, C = 1) {
    let w = "p" + i + C,
      O = q.get(w);
    if (O) return O;
    O = $(128, 128);
    let T = O.getContext("2d"),
      g = o(C * 977);
    for (let S = 0; S < 14; S++) {
      let r = g() * t,
        N = g() * 30,
        R = 64 + Math.cos(r) * N,
        G = 64 + Math.sin(r) * N,
        j = 22 + g() * 26,
        Z = T.createRadialGradient(R, G, 0, R, G, j);
      (Z.addColorStop(0, p(i, 0.32)),
        Z.addColorStop(0.6, p(i, 0.14)),
        Z.addColorStop(1, p(i, 0)),
        (T.fillStyle = Z),
        T.fillRect(0, 0, 128, 128));
    }
    return (q.set(w, O), O);
  }
  function M(i, C, w, O, T, g = 1, S = 0) {
    ((i.globalAlpha = g),
      S
        ? (i.save(),
          i.translate(w, O),
          i.rotate(S),
          i.drawImage(C, -T / 2, -T / 2, T, T),
          i.restore())
        : i.drawImage(C, w - T / 2, O - T / 2, T, T),
      (i.globalAlpha = 1));
  }
  function _(i) {
    let C = new Uint8ClampedArray(1024);
    for (let w = 0; w < 256; w++) {
      let O = w / 255,
        T = 0;
      for (; T < i.length - 2 && O > i[T + 1][0];) T++;
      let [g, S] = i[T],
        [r, N] = i[T + 1],
        R = l((O - g) / (r - g));
      for (let G = 0; G < 4; G++) C[w * 4 + G] = a(S[G], N[G], R);
    }
    return C;
  }
  class Y {
    constructor(C, w, O, T, g, S = 1.2, r = 0) {
      Ft(this, "W", C);
      Ft(this, "H", w);
      Ft(this, "cell", O);
      Ft(this, "table", g);
      Ft(this, "sway", S);
      Ft(this, "side", r);
      Ft(this, "gw");
      Ft(this, "gh");
      Ft(this, "a");
      Ft(this, "b");
      Ft(this, "img");
      Ft(this, "oc");
      Ft(this, "ox");
      Ft(this, "acc", 0);
      Ft(this, "decay");
      ((this.gw = Math.ceil(C / O)),
        (this.gh = Math.ceil(w / O)),
        (this.a = new Float32Array(this.gw * this.gh)),
        (this.b = new Float32Array(this.gw * this.gh)),
        (this.oc = $(this.gw, this.gh)),
        (this.ox = this.oc.getContext("2d")),
        (this.img = this.ox.createImageData(this.gw, this.gh)),
        (this.decay = Math.pow(0.1, 1 / Math.max(4, T))));
    }
    add(C, w, O) {
      let T = (C / this.cell) | 0,
        g = (w / this.cell) | 0;
      if (T < 1 || g < 0 || T >= this.gw - 1 || g >= this.gh) return;
      let S = g * this.gw + T;
      this.a[S] < O && (this.a[S] = O);
    }
    step(C, w) {
      let { gw: O, gh: T } = this,
        g = this.a,
        S = this.b;
      for (let r = 0; r < T; r++) {
        let N = Math.min(T - 1, r + 1) * O,
          R = Math.min(T - 1, r + 2) * O,
          G =
            Math.sin(r * 0.19 + C * 4.1) * this.sway * 0.8 +
            Math.sin(r * 0.07 - C * 2.3 + 1.3) * this.sway * 1.2 +
            this.side;
        for (let j = 0; j < O; j++) {
          let Z = j + Math.round(G + (w() - 0.5) * 1.6);
          Z = Z < 1 ? 1 : Z > O - 2 ? O - 2 : Z;
          let tt =
            ((g[N + Z - 1] + g[N + Z] * 2 + g[N + Z + 1] + g[R + Z] * 1.6) /
              5.6) *
              this.decay *
              (0.96 + w() * 0.05) -
            0.003;
          S[r * O + j] = tt > 0 ? tt : 0;
        }
      }
      ((this.a = S), (this.b = g));
    }
    clear(C, w, O, T) {
      let g = Math.max(0, (C / this.cell) | 0),
        S = Math.min(this.gw, Math.ceil(O / this.cell)),
        r = Math.max(0, (w / this.cell) | 0),
        N = Math.min(this.gh, Math.ceil(T / this.cell));
      for (let R = r; R < N; R++)
        for (let G = g; G < S; G++) this.a[R * this.gw + G] = 0;
    }
    draw(C, w = 1, O = 0) {
      let T = this.img.data,
        g = this.table,
        S = this.gw * this.gh,
        r = this.a;
      for (let N = 0; N < S; N++) {
        let R = Math.min(255, (r[N] * 255) | 0) * 4,
          G = N * 4;
        ((T[G] = g[R]),
          (T[G + 1] = g[R + 1]),
          (T[G + 2] = g[R + 2]),
          (T[G + 3] = g[R + 3]));
      }
      (this.ox.putImageData(this.img, 0, 0),
        (C.globalAlpha = w),
        (C.imageSmoothingEnabled = !0),
        (C.imageSmoothingQuality = "high"),
        O && "filter" in C
          ? ((C.filter = `blur(${O}px)`),
            C.drawImage(this.oc, 0, 0, this.W, this.H),
            (C.filter = "none"))
          : C.drawImage(this.oc, 0, 0, this.W, this.H),
        (C.globalAlpha = 1));
    }
  }
  function nt(i, C, w, O, T, g, S = [[i, C]], r = Math.random) {
    let N = w - i,
      R = O - C,
      G = Math.hypot(N, R);
    if (G < g) return (S.push([w, O]), S);
    let j = (i + w) / 2 - (R / G) * (r() - 0.5) * G * T,
      Z = (C + O) / 2 + (N / G) * (r() - 0.5) * G * T;
    return (nt(i, C, j, Z, T, g, S, r), nt(j, Z, w, O, T, g, S, r), S);
  }
  function rt(i, C, w, O, T = 0, g = O) {
    if (!(C.length < 2)) {
      (i.save(),
        (i.lineJoin = "round"),
        (i.lineCap = "round"),
        (i.strokeStyle = O),
        (i.lineWidth = w),
        T && ((i.shadowColor = g), (i.shadowBlur = T)),
        i.beginPath(),
        i.moveTo(C[0][0], C[0][1]));
      for (let S = 1; S < C.length; S++) i.lineTo(C[S][0], C[S][1]);
      (i.stroke(), i.restore());
    }
  }
  function W(i, C, w, O, T, g) {
    (i.beginPath(),
      i.moveTo(C + g, w),
      i.arcTo(C + O, w, C + O, w + T, g),
      i.arcTo(C + O, w + T, C, w + T, g),
      i.arcTo(C, w + T, C, w, g),
      i.arcTo(C, w, C + O, w, g),
      i.closePath());
  }
  function et(i, C, w) {
    let O = 2 * (C + w),
      T = (((i % 1) + 1) % 1) * O;
    return T < C
      ? [T, 0, 0, -1]
      : ((T -= C),
        T < w
          ? [C, T, 1, 0]
          : ((T -= w),
            T < C ? [C - T, w, 0, 1] : ((T -= C), [0, w - T, -1, 0])));
  }
  let F = (i, C, w, O, T) => e(C, w, i) * (1 - e(O, T, i)),
    at = (i, C, w = 0, O = 0) => {
      for (let T = i.length - 1; T >= 0; T--) {
        let g = i[T];
        if (((g.age += C), g.age >= g.life)) {
          i.splice(T, 1);
          continue;
        }
        if (((g.vy += w * C), O)) {
          let S = Math.exp(-O * C);
          ((g.vx *= S), (g.vy *= S));
        }
        ((g.x += g.vx * C), (g.y += g.vy * C), (g.r += g.vr * C));
      }
    },
    ct = (i, C, w, O, T, g, S = {}) => ({
      x: i,
      y: C,
      vx: w,
      vy: O,
      age: 0,
      life: T,
      s: g,
      r: 0,
      vr: 0,
      ...S,
    });
  function tn(i, C, w, O, T = 0.045) {
    (i.save(), (i.globalCompositeOperation = "lighter"), (i.lineCap = "round"));
    for (let g of C) {
      let S = 1 - g.age / g.life,
        r = g.vx * T,
        N = g.vy * T,
        R = i.createLinearGradient(g.x, g.y, g.x - r, g.y - N);
      (R.addColorStop(0, `rgba(255,255,255,${S})`),
        R.addColorStop(0.25, p(w, S * 0.9)),
        R.addColorStop(1, p(w, 0)),
        (i.strokeStyle = R),
        (i.lineWidth = g.s * O * (0.4 + S * 0.6)),
        i.beginPath(),
        i.moveTo(g.x, g.y),
        i.lineTo(g.x - r, g.y - N),
        i.stroke());
    }
    i.restore();
  }
  let Nd = _([
      [0, [0, 0, 0, 0]],
      [0.06, [120, 12, 0, 70]],
      [0.18, [200, 28, 0, 175]],
      [0.36, [247, 72, 0, 228]],
      [0.56, [255, 142, 12, 247]],
      [0.76, [255, 212, 64, 255]],
      [1, [255, 251, 215, 255]],
    ]),
    Rd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = Math.max(3, Math.round(3 * r)),
        R = new Y(C, w, N, (0.42 * S) / N, Nd, 0.38, 0),
        G = (k) => e(0, 0.28, k) * (1 - e(0.85, 1.45, k)),
        j = 0,
        Z = [],
        tt = [];
      return [
        {
          z: "back",
          draw: (k, f) => {
            let h = G(f),
              m = 0.82 + 0.18 * Math.sin(f * 31) * Math.sin(f * 17 + 1),
              c = k.createRadialGradient(
                O + g / 2,
                T + S * 0.55,
                g * 0.1,
                O + g / 2,
                T + S * 0.55,
                g * 1.05,
              );
            (c.addColorStop(0, `rgba(255,130,30,${0.5 * h * m})`),
              c.addColorStop(0.5, `rgba(230,60,10,${0.22 * h * m})`),
              c.addColorStop(1, "rgba(180,20,0,0)"),
              k.save(),
              (k.globalCompositeOperation = "lighter"),
              (k.fillStyle = c),
              k.fillRect(0, 0, C, w),
              k.restore());
          },
        },
        {
          z: "front",
          draw: (k, f, h) => {
            let m = G(f),
              c = i.sil(f);
            for (j += h; j > 1 / 30;) {
              j -= 1 / 30;
              for (let s = c.x0; s <= c.x1; s += N)
                R.add(s, c.y0 + 2, m * (0.78 + i.rnd() * 0.22));
              for (let s = c.y0; s <= c.y1; s += N) {
                let v = m * (0.8 + i.rnd() * 0.2);
                for (let y = 0; y < 2; y++)
                  (R.add(c.x0 + 1 + y * N, s, v * (1 - y * 0.25)),
                    R.add(c.x1 - 1 - y * N, s, v * (1 - y * 0.25)));
              }
              (R.step(f, i.rnd),
                R.clear(
                  c.x0 + N * 7,
                  c.y0 + N * 2,
                  c.x1 - N * 7,
                  c.y1 - N * 2,
                ));
            }
            (i.rnd() < 0.55 * m &&
              tt.push(
                ct(
                  a(c.x0, c.x1, i.rnd()),
                  c.y0 - S * (0.1 + i.rnd() * 0.12),
                  (i.rnd() - 0.5) * 12 * r,
                  -(28 + i.rnd() * 28) * r,
                  1.8 + i.rnd(),
                  (26 + i.rnd() * 26) * r,
                  { r: i.rnd() * 6, vr: (i.rnd() - 0.5) * 0.8, k: i.rnd() },
                ),
              ),
              at(tt, h, -6 * r, 0.2));
            for (let s of tt) {
              let v = Math.sin((s.age / s.life) * Math.PI) * 0.2;
              M(
                k,
                x([48, 36, 34], 1 + ((s.k * 3) | 0)),
                s.x,
                s.y,
                s.s * (1 + s.age * 1.3),
                v,
                s.r,
              );
            }
            if (
              (k.save(),
              (k.globalCompositeOperation = "lighter"),
              R.draw(k, 0.5, 7 * r),
              k.restore(),
              R.draw(k, 0.97),
              i.rnd() < 1.1 * m)
            )
              for (let s = 0; s < 2; s++) {
                let v = i.rnd(),
                  y =
                    v < 0.7
                      ? a(c.x0, c.x1, i.rnd())
                      : i.rnd() < 0.5
                        ? c.x0
                        : c.x1,
                  z = v < 0.7 ? c.y0 : a(c.y0, c.y1, i.rnd());
                Z.push(
                  ct(
                    y,
                    z,
                    (i.rnd() - 0.5) * 70 * r,
                    -(70 + i.rnd() * 190) * r,
                    0.8 + i.rnd() * 1.3,
                    (1.5 + i.rnd() * 3) * r,
                    { k: i.rnd() },
                  ),
                );
              }
            for (let s of Z)
              s.vx += (E(s.x * 0.02, s.y * 0.02 + f * 2) - 0.5) * 500 * h * r;
            (at(Z, h, -40 * r, 0.3),
              k.save(),
              (k.globalCompositeOperation = "lighter"));
            for (let s of Z) {
              let v = 1 - s.age / s.life,
                y = 0.6 + 0.4 * Math.sin(s.age * 30 + s.k * 9),
                z = v > 0.55 ? [255, 210, 110] : [255, 110, 30];
              M(k, it(z), s.x, s.y, s.s * 5 * (0.4 + v), v * y);
            }
            k.restore();
          },
        },
        {
          z: "face",
          draw: (k, f) => {
            let h = G(f),
              m = 0.8 + 0.2 * Math.sin(f * 27),
              c = (y, z, b, D, Q, V, lt, J) => {
                let K = k.createLinearGradient(y, z, b, D);
                (K.addColorStop(0, `rgba(28,8,0,${0.8 * h})`),
                  K.addColorStop(0.35, `rgba(120,30,0,${0.5 * h})`),
                  K.addColorStop(0.6, `rgba(255,110,20,${0.35 * h * m})`),
                  K.addColorStop(1, "rgba(255,90,0,0)"),
                  (k.fillStyle = K),
                  k.fillRect(Q, V, lt, J));
              },
              s = g * 0.16;
            (c(0, 0, s, 0, 0, 0, s, S),
              c(g, 0, g - s, 0, g - s, 0, s, S),
              c(0, S, 0, S - s * 1.3, 0, S - s * 1.3, g, s * 1.3),
              c(0, 0, 0, s * 0.8, 0, 0, g, s * 0.8));
            let v = k.createRadialGradient(
              g / 2,
              S * 0.5,
              g * 0.2,
              g / 2,
              S * 0.5,
              g * 0.85,
            );
            (v.addColorStop(0, "rgba(255,120,30,0)"),
              v.addColorStop(1, `rgba(255,150,40,${0.28 * h * m})`),
              (k.fillStyle = v),
              k.fillRect(0, 0, g, S));
          },
        },
      ];
    },
    ji = null;
  function Ud() {
    if (ji) return ji;
    let i = 128,
      C = ut(i, i),
      w = C.getContext("2d"),
      O = w.createImageData(i, i),
      T = [],
      g = 7,
      S = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < 14; r++) T.push([S() * i, S() * i]);
    for (let r = 0; r < i; r++)
      for (let N = 0; N < i; N++) {
        let R = 1e9,
          G = 1e9;
        for (let tt of T)
          for (let ot = -1; ot <= 1; ot++)
            for (let U = -1; U <= 1; U++) {
              let L = Math.hypot(N - (tt[0] + ot * i), r - (tt[1] + U * i));
              L < R ? ((G = R), (R = L)) : L < G && (G = L);
            }
        let j = Math.pow(1 - l((G - R) / 7), 2.2),
          Z = (r * i + N) * 4;
        ((O.data[Z] = 200),
          (O.data[Z + 1] = 240),
          (O.data[Z + 2] = 255),
          (O.data[Z + 3] = j * 255));
      }
    return (w.putImageData(O, 0, 0), (ji = C));
  }
  let Bd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = [],
        R = [],
        G = [],
        j = !1,
        Z = Array.from({ length: 46 }, () => ({
          x: i.rnd() * g,
          y: i.rnd() * S,
          r: (1.2 + i.rnd() * 3.4) * r,
        })),
        tt = Array.from({ length: 16 }, () => ({
          x: i.rnd() * g,
          l: (0.1 + i.rnd() * 0.25) * S,
          ph: i.rnd(),
        })),
        ot = (f) =>
          f < 0.66
            ? a(S + 30 * r, -24 * r, n((f - 0.04) / 0.62))
            : a(-24 * r, S + 50 * r, Math.pow(l((f - 0.66) / 0.62), 1.6));
      return [
        {
          z: "back",
          draw: (f, h) => {
            let m = O + g / 2,
              c = T + S + S * 0.045,
              s = f.createRadialGradient(
                m,
                T + S / 2,
                g * 0.2,
                m,
                T + S / 2,
                g * 1.1,
              );
            (s.addColorStop(
              0,
              `rgba(60,150,255,${0.35 * e(0, 0.3, h) * (1 - e(0.9, 1.5, h))})`,
            ),
              s.addColorStop(1, "rgba(30,90,220,0)"),
              (f.fillStyle = s),
              f.fillRect(0, 0, C, w));
            for (let v = 0; v < 4; v++) {
              let y = (h - 0.18 - v * 0.14) / 0.9;
              if (y < 0 || y > 1) continue;
              let z = g * (0.35 + y * 0.85),
                b = z * 0.2,
                D = (1 - y) * 0.7;
              (f.save(), (f.lineWidth = (2.6 - y * 1.6) * r));
              let Q = f.createLinearGradient(m - z, 0, m + z, 0);
              (Q.addColorStop(0, `rgba(120,200,255,${D * 0.3})`),
                Q.addColorStop(0.5, `rgba(235,250,255,${D})`),
                Q.addColorStop(1, `rgba(120,200,255,${D * 0.3})`),
                (f.strokeStyle = Q),
                (f.shadowColor = "rgba(100,180,255,.8)"),
                (f.shadowBlur = 8 * r),
                f.beginPath(),
                f.ellipse(m, c, z, b, 0, 0, t),
                f.stroke(),
                f.restore());
            }
          },
        },
        {
          z: "front",
          draw: (f, h, m) => {
            let c = i.sil(h);
            if (!j && h > 0.22) {
              ((j = !0), i.shake(2.5 * r));
              for (let s = 0; s < 70; s++) {
                let v = i.rnd(),
                  y = v < 0.5 ? a(c.x0, c.x1, i.rnd()) : v < 0.75 ? c.x0 : c.x1,
                  z = -Math.PI / 2 + (i.rnd() - 0.5) * 2,
                  b = (160 + i.rnd() * 420) * r;
                N.push(
                  ct(
                    y,
                    c.y1 - i.rnd() * S * 0.3,
                    Math.cos(z) * b * 0.8 + (y < c.cx ? -1 : 1) * 40 * r,
                    Math.sin(z) * b,
                    1.2 + i.rnd() * 0.5,
                    (1.5 + i.rnd() * 4.2) * r,
                  ),
                );
              }
              for (let s = 0; s < 16; s++)
                R.push(
                  ct(
                    a(c.x0, c.x1, i.rnd()),
                    c.y1 + i.rnd() * 30 * r,
                    (i.rnd() - 0.5) * 10 * r,
                    -(40 + i.rnd() * 70) * r,
                    1.2 + i.rnd() * 0.8,
                    (3 + i.rnd() * 7) * r,
                    { k: i.rnd() * 6 },
                  ),
                );
            }
            (h > 0.2 &&
              h < 0.9 &&
              i.rnd() < 0.6 &&
              G.push(
                ct(
                  a(c.x0, c.x1, i.rnd()),
                  c.y1 - i.rnd() * S * 0.2,
                  (i.rnd() - 0.5) * 30 * r,
                  -20 * r,
                  1.2,
                  (18 + i.rnd() * 22) * r,
                  { r: i.rnd() * 6 },
                ),
              ),
              at(G, m, 0, 0.5));
            for (let s of G)
              M(
                f,
                x([210, 235, 255], 3),
                s.x,
                s.y,
                s.s * (1 + s.age),
                Math.sin((s.age / s.life) * Math.PI) * 0.22,
                s.r,
              );
            at(N, m, 1500 * r);
            for (let s of N) {
              let v = Math.min(1, (1 - s.age / s.life) * 2),
                y = Math.atan2(s.vy, s.vx),
                z = Math.hypot(s.vx, s.vy),
                b = 1 + z * 0.0012;
              (f.save(),
                f.translate(s.x, s.y),
                f.rotate(y),
                f.scale(b, 1 / Math.sqrt(b)));
              let D = f.createRadialGradient(
                -s.s * 0.3,
                -s.s * 0.3,
                0,
                0,
                0,
                s.s,
              );
              (D.addColorStop(0, `rgba(255,255,255,${0.95 * v})`),
                D.addColorStop(0.3, `rgba(200,235,255,${0.42 * v})`),
                D.addColorStop(0.8, `rgba(60,140,230,${0.5 * v})`),
                D.addColorStop(1, `rgba(20,80,180,${0.65 * v})`),
                (f.fillStyle = D),
                f.beginPath(),
                f.arc(0, 0, s.s, 0, t),
                f.fill(),
                f.restore());
            }
            at(R, m, -30 * r);
            for (let s of R) {
              let v = Math.sin((s.age / s.life) * Math.PI),
                y = s.x + Math.sin(s.age * 6 + s.k) * 4 * r;
              (f.save(),
                (f.globalAlpha = v),
                (f.strokeStyle = "rgba(210,240,255,.85)"),
                (f.lineWidth = 1.2 * r));
              let z = f.createRadialGradient(
                y - s.s * 0.3,
                s.y - s.s * 0.3,
                0,
                y,
                s.y,
                s.s,
              );
              (z.addColorStop(0, "rgba(255,255,255,.55)"),
                z.addColorStop(0.5, "rgba(170,220,255,.08)"),
                z.addColorStop(1, "rgba(120,190,255,.22)"),
                (f.fillStyle = z),
                f.beginPath(),
                f.arc(y, s.y, s.s, 0, t),
                f.fill(),
                f.stroke(),
                (f.fillStyle = "#fff"),
                f.beginPath(),
                f.arc(y - s.s * 0.35, s.y - s.s * 0.38, s.s * 0.2, 0, t),
                f.fill(),
                f.restore());
            }
          },
        },
        {
          z: "face",
          draw: (f, h) => {
            let m = ot(h),
              c = (s) =>
                m +
                5 * r * Math.sin((s * 0.035) / r + h * 5.5) +
                2.6 * r * Math.sin((s * 0.09) / r - h * 8.3) +
                1.2 * r * Math.sin((s * 0.21) / r + h * 11);
            if (m < S + 28 * r) {
              (f.save(), f.beginPath(), f.moveTo(0, S + 40));
              for (let b = 0; b <= g + 3; b += 3) f.lineTo(b, c(b));
              (f.lineTo(g, S + 40), f.closePath(), f.clip());
              let s = f.createLinearGradient(0, m, 0, m + S * 0.8);
              (s.addColorStop(0, "rgba(120,200,255,.42)"),
                s.addColorStop(0.15, "rgba(50,140,235,.4)"),
                s.addColorStop(1, "rgba(10,70,190,.5)"),
                (f.fillStyle = s),
                f.fillRect(0, m - 20, g, S + 80));
              let v = Ud(),
                y = r * 1.05;
              ((f.globalCompositeOperation = "lighter"), (f.globalAlpha = 0.5));
              for (let b = 0; b < 2; b++)
                (f.save(),
                  f.translate(
                    h * 26 * (b ? -1 : 1) * r,
                    h * 18 * r * (b ? 1 : -0.7),
                  ),
                  f.scale(y * (b ? 1.4 : 1), y * (b ? 1.4 : 1)),
                  (f.fillStyle = f.createPattern(v, "repeat")),
                  f.fillRect(-300, -300, g * 2, S * 2),
                  f.restore());
              ((f.globalAlpha = 1),
                (f.globalCompositeOperation = "source-over"));
              let z = f.createLinearGradient(0, 0, g, 0);
              (z.addColorStop(0, "rgba(255,255,255,0)"),
                z.addColorStop(
                  0.3 + 0.2 * Math.sin(h * 3),
                  "rgba(255,255,255,.28)",
                ),
                z.addColorStop(1, "rgba(255,255,255,0)"),
                (f.fillStyle = z),
                f.fillRect(0, m, g, S),
                f.restore(),
                f.save(),
                f.beginPath());
              for (let b = 0; b <= g + 3; b += 3)
                b ? f.lineTo(b, c(b)) : f.moveTo(b, c(b));
              ((f.lineWidth = 3.2 * r),
                (f.strokeStyle = "rgba(255,255,255,.9)"),
                (f.shadowColor = "rgba(180,230,255,.9)"),
                (f.shadowBlur = 6 * r),
                f.stroke(),
                (f.lineWidth = 1.2 * r),
                (f.strokeStyle = "rgba(60,150,240,.6)"),
                f.translate(0, 3.4 * r),
                (f.shadowBlur = 0),
                f.stroke(),
                f.restore(),
                (f.fillStyle = "rgba(255,255,255,.75)"));
              for (let b = 0; b < 26; b++) {
                let D = (b * 53.7 + h * 40) % g,
                  Q = c(D) + (Math.sin(b * 7.3 + h * 9) * 2.4 - 0.5) * r;
                (f.beginPath(),
                  f.arc(D, Q, (0.8 + (b % 4) * 0.5) * r, 0, t),
                  f.fill());
              }
              if (h > 0.7)
                for (let b of tt) {
                  let D = b.l * l((h - 0.7) / 0.4),
                    Q = c(b.x),
                    V = f.createLinearGradient(0, Q, 0, Q - D);
                  (V.addColorStop(0, "rgba(150,210,255,.55)"),
                    V.addColorStop(1, "rgba(150,210,255,0)"),
                    (f.strokeStyle = V),
                    (f.lineWidth = 1.6 * r),
                    f.beginPath(),
                    f.moveTo(b.x, Q),
                    f.lineTo(b.x, Q - D),
                    f.stroke());
                }
            }
            if (h > 0.8) {
              let s = 1 - e(1.15, 1.6, h);
              for (let v of Z) {
                if (v.y < c(v.x) - 4) continue;
                let y = f.createRadialGradient(
                  v.x - v.r * 0.3,
                  v.y - v.r * 0.35,
                  0,
                  v.x,
                  v.y,
                  v.r,
                );
                (y.addColorStop(0, `rgba(255,255,255,${0.9 * s})`),
                  y.addColorStop(0.35, `rgba(190,230,255,${0.28 * s})`),
                  y.addColorStop(0.85, `rgba(40,110,200,${0.35 * s})`),
                  y.addColorStop(1, `rgba(20,60,140,${0.45 * s})`),
                  (f.fillStyle = y),
                  f.beginPath(),
                  f.arc(v.x, v.y, v.r, 0, t),
                  f.fill());
              }
            }
          },
        },
      ];
    },
    kd = (i) => {
      // Décharges jaunes façon Super Saiyan : arcs électriques qui crépitent autour du corps (sans aura)
      let { OX: O, OY: T, CW: g, CH: S, u: r } = i,
        sparks = [],
        bolts = [],
        edge = [],
        inward = [],
        frame = -1,
        hit = [false, false];
      const env = (f) => e(0.04, 0.2, f) * (1 - e(1.2, 1.62, f));
      const arc = (x0, y0, x1, y1, jit, seg) => nt(x0, y0, x1, y1, jit, seg, [[x0, y0]], i.rnd);
      // nouveau tirage d'arcs toutes les ~45 ms : c'est ce qui donne le crépitement
      const regen = (f) => {
        const idx = (f / 0.045) | 0;
        if (idx === frame) return;
        frame = idx;
        const c = i.sil(f),
          cx = (c.x0 + c.x1) / 2,
          cy = (c.y0 + c.y1) / 2,
          rx = (c.x1 - c.x0) / 2,
          ry = (c.y1 - c.y0) / 2;
        bolts = [];
        const count = 13 + ((i.rnd() * 5) | 0);
        for (let q = 0; q < count; q++) {
          const ang = i.rnd() * t,
            sx = cx + Math.cos(ang) * rx * (0.92 + i.rnd() * 0.14),
            sy = cy + Math.sin(ang) * ry * (0.92 + i.rnd() * 0.14);
          let ex, ey;
          if (i.rnd() < 0.5) {
            // décharge qui s'écarte du corps
            const dist = (0.04 + i.rnd() * 0.15) * S;
            ex = sx + Math.cos(ang) * dist + (i.rnd() - 0.5) * dist * 0.9;
            ey = sy + Math.sin(ang) * dist + (i.rnd() - 0.5) * dist * 0.9;
          } else {
            // décharge qui longe le contour
            const a2 = ang + (0.1 + i.rnd() * 0.32) * (i.rnd() < 0.5 ? -1 : 1);
            ex = cx + Math.cos(a2) * rx * (1.0 + i.rnd() * 0.07);
            ey = cy + Math.sin(a2) * ry * (1.0 + i.rnd() * 0.07);
          }
          const pts = arc(sx, sy, ex, ey, 0.5, 5 * r),
            branches = [];
          for (let v = 2; v < pts.length - 1; v++)
            if (i.rnd() < 0.2) {
              const pt = pts[v],
                dir = Math.atan2(ey - sy, ex - sx) + (i.rnd() < 0.5 ? -1 : 1) * (0.5 + i.rnd() * 0.8),
                len = S * (0.025 + i.rnd() * 0.07);
              branches.push(arc(pt[0], pt[1], pt[0] + Math.cos(dir) * len, pt[1] + Math.sin(dir) * len, 0.55, 4 * r));
            }
          bolts.push({ pts, br: branches, on: i.rnd() < 0.9, k: 0.7 + i.rnd() * 0.3 });
          if (i.rnd() < 0.5)
            for (let s2 = 0; s2 < 2; s2++)
              sparks.push(ct(ex, ey, (i.rnd() - 0.5) * 520 * r, (i.rnd() - 0.5) * 520 * r, 0.14 + i.rnd() * 0.2, 1.4 + i.rnd() * 1.2));
        }
        // arcs qui rampent sur la surface de la carte
        edge = [];
        inward = [];
        for (let v = 0; v < 6; v++) {
          const start = i.rnd(),
            span = 0.03 + i.rnd() * 0.07,
            steps = 10 + ((i.rnd() * 6) | 0),
            line = [];
          for (let q = 0; q <= steps; q++) {
            const u2 = q / steps,
              pe = et(start + span * u2, g, S),
              jit = (i.rnd() - 0.5) * 12 * r * Math.sin(u2 * Math.PI);
            line.push([pe[0] + pe[2] * jit, pe[1] + pe[3] * jit]);
          }
          edge.push(line);
        }
        for (let v = 0; v < 4; v++) {
          const pe = et(i.rnd(), g, S),
            dist = (0.1 + i.rnd() * 0.2) * S,
            side = (i.rnd() - 0.5) * dist * 0.8;
          inward.push(arc(pe[0], pe[1], pe[0] - pe[2] * dist - pe[3] * side, pe[1] - pe[3] * dist + pe[2] * side, 0.5, 5 * r));
        }
      };
      // halo propre à chaque arc (pas d'aura globale), cœur blanc-jaune
      const strike = (m, list, k, parity) => {
        list.forEach((b, idx) => {
          if (!b.on || idx % 2 !== parity) return;
          const z = k * b.k,
            w2 = r * (0.8 + z * 0.5);
          rt(m, b.pts, w2 * 3.2, `rgba(255,180,20,${0.55 * z})`, 9 * r, "#ffb000");
          for (const br of b.br) rt(m, br, w2 * 1.8, `rgba(255,190,40,${0.5 * z})`, 6 * r, "#ffb000");
          rt(m, b.pts, w2 * 1.7, `rgba(255,232,110,${0.95 * z})`);
          for (const br of b.br) rt(m, br, w2 * 0.9, `rgba(255,240,150,${0.9 * z})`);
          rt(m, b.pts, w2 * 0.6, `rgba(255,255,255,${z})`);
        });
      };
      return [
        {
          z: "back",
          draw: (m, f) => {
            const k = env(f);
            if (k <= 0.01) return;
            regen(f);
            strike(m, bolts, k, 1);
          },
        },
        {
          z: "front",
          draw: (m, f, dt) => {
            const k = env(f);
            if (k <= 0.01) return;
            regen(f);
            strike(m, bolts, k, 0);
            at(sparks, dt, 300 * r, 2.5);
            tn(m, sparks, [255, 215, 70], r);
            if (!hit[0] && f > 0.06) ((hit[0] = true), i.shake(2.4 * r));
            if (!hit[1] && f > 0.5) ((hit[1] = true), i.shake(1.6 * r));
          },
        },
        {
          z: "face",
          draw: (m, f) => {
            const k = env(f);
            if (k <= 0.01) return;
            const fl = 0.7 + 0.3 * Math.sin(f * 90);
            for (const D of edge) {
              rt(m, D, 3.4 * r, `rgba(255,190,30,${0.6 * k * fl})`, 9 * r, "#ffb000");
              rt(m, D, 1.2 * r, `rgba(255,252,200,${k})`);
            }
            for (const D of inward) {
              rt(m, D, 3 * r, `rgba(255,190,30,${0.55 * k})`, 8 * r, "#ffb000");
              rt(m, D, 1.1 * r, `rgba(255,250,190,${k})`);
            }
          },
        },
      ];
    };
  function fe(i, C, w, O, T, g = [255, 255, 255], S = 0) {
    (i.save(),
      i.translate(C, w),
      i.rotate(S),
      (i.globalCompositeOperation = "lighter"),
      (i.globalAlpha = T),
      M(i, it(g), 0, 0, O * 1.4, 1),
      (i.fillStyle = "#fff"),
      i.beginPath());
    for (let r = 0; r < 8; r++) {
      let N = r % 2 ? O * 0.12 : O,
        R = (r / 8) * t;
      i.lineTo(Math.cos(R) * N, Math.sin(R) * N);
    }
    (i.closePath(), i.fill(), i.restore());
  }
  function Uo(i, C, w, O, T, g, S, r = 1, N = 1) {
    (i.save(),
      i.translate(C, w),
      i.rotate(O),
      i.scale(1, N),
      (i.globalAlpha = r),
      (i.shadowColor = "rgba(0,0,0,.3)"),
      (i.shadowBlur = T * 0.15),
      (i.shadowOffsetY = T * 0.06));
    let R = i.createLinearGradient(0, 0, T, 0);
    (R.addColorStop(0, g),
      R.addColorStop(1, S),
      (i.fillStyle = R),
      i.beginPath(),
      i.moveTo(0, 0),
      i.bezierCurveTo(T * 0.18, -T * 0.42, T * 0.7, -T * 0.38, T, 0),
      i.bezierCurveTo(T * 0.7, T * 0.38, T * 0.18, T * 0.42, 0, 0),
      i.fill(),
      (i.shadowColor = "transparent"),
      (i.strokeStyle = "rgba(20,70,25,.7)"),
      (i.lineWidth = Math.max(0.6, T * 0.03)),
      i.stroke(),
      (i.strokeStyle = "rgba(225,255,170,.65)"),
      (i.lineWidth = Math.max(0.6, T * 0.035)),
      i.beginPath(),
      i.moveTo(0, 0),
      i.lineTo(T * 0.96, 0),
      i.stroke(),
      (i.lineWidth = Math.max(0.4, T * 0.018)),
      (i.strokeStyle = "rgba(225,255,170,.4)"));
    for (let G = 1; G <= 3; G++) {
      let j = T * (0.2 + G * 0.2);
      (i.beginPath(),
        i.moveTo(j, 0),
        i.lineTo(j + T * 0.13, -T * 0.2),
        i.moveTo(j, 0),
        i.lineTo(j + T * 0.13, T * 0.2),
        i.stroke());
    }
    i.restore();
  }
  let Gd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = [],
        R = [],
        G = 0,
        j = [
          ["#1c5a22", "#6fc94a"],
          ["#256b27", "#8fdc55"],
          ["#2f7a2a", "#b6e65c"],
          ["#3b6e1e", "#d4d85a"],
        ],
        Z = [0, 1].map((h) => ({
          side: h,
          ph: i.rnd() * 6,
          flowers: [0.34, 0.62, 0.86].map((m) => ({
            f: m + i.rnd() * 0.04,
            col: ["#ffffff", "#ffb6d5", "#fff0a0"][(i.rnd() * 3) | 0],
          })),
          leaves: Array.from({ length: 30 }, (m, c) => ({
            f: 0.04 + c * 0.03 + i.rnd() * 0.01,
            k: (i.rnd() * 4) | 0,
            sz: 0.8 + i.rnd() * 0.6,
          })),
        })),
        tt = (h, m, c) => {
          let s = h.side ? 1 : -1,
            v = h.side ? c.x1 : c.x0,
            y = m < 0.82 ? m / 0.82 : 1,
            z =
              v +
              s * (8 * r + 12 * r * Math.sin(m * 11 + h.ph)) -
              s * (m > 0.82 ? e(0.82, 1, m) * c.cos * g * 0.55 : 0),
            b =
              c.y1 +
              6 * r -
              y * (S + 14 * r) +
              (m > 0.82
                ? Math.sin((m - 0.82) * 28 + h.ph) * 10 * r * 0 +
                  (m - 0.82) * 40 * r
                : 0) +
              Math.sin(m * 17 + h.ph) * 3 * r;
          return [z, b];
        },
        ot = (h) => n((h - 0.04) / 0.78),
        U = (h) => 1 - e(1.2, 1.6, h);
      return [
        {
          z: "back",
          draw: (h, m) => {
            let c = F(m, 0, 0.3, 1, 1.6),
              s = h.createRadialGradient(
                O + g / 2,
                T + S / 2,
                g * 0.2,
                O + g / 2,
                T + S / 2,
                g * 1.15,
              );
            (s.addColorStop(0, `rgba(150,235,90,${0.4 * c})`),
              s.addColorStop(1, "rgba(60,160,40,0)"),
              (h.fillStyle = s),
              h.fillRect(0, 0, C, w));
          },
        },
        {
          z: "front",
          draw: (h, m, c) => {
            let s = i.sil(m),
              v = ot(m),
              y = U(m);
            for (let z of Z) {
              let D = Math.floor(90 * v),
                Q = [];
              for (let V = 0; V <= D; V++) Q.push(tt(z, V / 90, s));
              if (Q.length > 2) {
                let V = (K) => a(7.5 * r, 2 * r, K / 90),
                  lt = [],
                  J = [];
                for (let K = 0; K < Q.length; K++) {
                  let I = Q[Math.max(0, K - 1)],
                    ht = Q[Math.min(Q.length - 1, K + 1)],
                    Ut = ht[0] - I[0],
                    Bl = ht[1] - I[1],
                    wl = Math.hypot(Ut, Bl) || 1,
                    Ml = -Bl / wl,
                    Bo = Ut / wl,
                    ru = V(K);
                  (lt.push([Q[K][0] + Ml * ru, Q[K][1] + Bo * ru]),
                    J.push([Q[K][0] - Ml * ru, Q[K][1] - Bo * ru]));
                }
                (h.save(),
                  (h.globalAlpha = y),
                  (h.shadowColor = "rgba(0,20,0,.5)"),
                  (h.shadowBlur = 6 * r),
                  (h.shadowOffsetY = 2 * r),
                  (h.fillStyle = "#2f5a1b"),
                  h.beginPath(),
                  lt.forEach((K, I) =>
                    I ? h.lineTo(K[0], K[1]) : h.moveTo(K[0], K[1]),
                  ));
                for (let K = J.length - 1; K >= 0; K--)
                  h.lineTo(J[K][0], J[K][1]);
                (h.closePath(),
                  h.fill(),
                  (h.shadowColor = "transparent"),
                  (h.strokeStyle = "rgba(150,210,90,.7)"),
                  (h.lineWidth = 1.6 * r),
                  h.beginPath(),
                  lt.forEach((K, I) =>
                    I
                      ? h.lineTo(
                          K[0] * 0.7 + Q[I][0] * 0.3,
                          K[1] * 0.7 + Q[I][1] * 0.3,
                        )
                      : h.moveTo(K[0], K[1]),
                  ),
                  h.stroke(),
                  h.restore());
              }
              for (let V of z.leaves) {
                if (V.f * 90 > D) continue;
                let J = (v - V.f) * 2.2 + 0.001,
                  K = n(J * 1.4),
                  I = tt(z, V.f, s),
                  ht = tt(z, V.f + 0.01, s),
                  Ut = Math.atan2(ht[1] - I[1], ht[0] - I[0]),
                  Bl = Math.floor(V.f / 0.03) % 2 ? 1 : -1,
                  wl = Math.sin(m * 3 + V.f * 30) * 0.12,
                  Ml = j[V.k];
                Uo(
                  h,
                  I[0],
                  I[1],
                  Ut + Bl * (0.9 + wl),
                  (17 + 12 * V.sz) * r * K,
                  Ml[0],
                  Ml[1],
                  y,
                );
              }
              for (let V of z.flowers) {
                if (V.f * 90 > D) continue;
                let lt = tt(z, V.f, s),
                  J = n((v - V.f) * 3);
                (h.save(),
                  (h.globalAlpha = y),
                  h.translate(lt[0], lt[1] - 3 * r),
                  h.scale(J, J));
                for (let K = 0; K < 6; K++) {
                  (h.save(), h.rotate((K / 6) * t + 0.3));
                  let I = h.createLinearGradient(0, 0, 0, -11 * r);
                  (I.addColorStop(0, "#f2d84a"),
                    I.addColorStop(0.3, V.col),
                    I.addColorStop(1, V.col),
                    (h.fillStyle = I),
                    (h.strokeStyle = "rgba(0,0,0,.18)"),
                    (h.lineWidth = 0.6 * r),
                    h.beginPath(),
                    h.ellipse(0, -7 * r, 3.8 * r, 6.4 * r, 0, 0, t),
                    h.fill(),
                    h.stroke(),
                    h.restore());
                }
                ((h.fillStyle = "#f4c21c"),
                  h.beginPath(),
                  h.arc(0, 0, 3.4 * r, 0, t),
                  h.fill(),
                  (h.fillStyle = "rgba(120,60,0,.5)"),
                  h.beginPath(),
                  h.arc(0.8 * r, 0.8 * r, 1.4 * r, 0, t),
                  h.fill(),
                  h.restore());
              }
            }
            (m > 0.1 &&
              m < 0.85 &&
              G < 26 &&
              i.rnd() < 0.5 &&
              (G++,
              N.push(
                ct(
                  O + g * (-0.15 + i.rnd() * 1.3),
                  T - S * (0.1 + i.rnd() * 0.25),
                  (i.rnd() - 0.5) * 30 * r,
                  (55 + i.rnd() * 60) * r,
                  2 + i.rnd() * 0.8,
                  (11 + i.rnd() * 10) * r,
                  {
                    r: i.rnd() * t,
                    vr: (i.rnd() - 0.5) * 3,
                    k: (i.rnd() * 4) | 0,
                    w: i.rnd() * 6,
                  },
                ),
              )),
              at(N, c));
            for (let z of N) {
              z.x += Math.sin(z.age * 2.4 + z.w) * 40 * r * c;
              let b = j[z.k];
              Uo(
                h,
                z.x,
                z.y,
                z.r,
                z.s,
                b[0],
                b[1],
                Math.min(1, (1 - z.age / z.life) * 3) * y,
                Math.cos(z.age * 4 + z.w),
              );
            }
            (i.rnd() < 0.8 &&
              m < 1.2 &&
              R.push(
                ct(
                  a(s.x0, s.x1, i.rnd()) + (i.rnd() - 0.5) * 80 * r,
                  s.y0 + i.rnd() * S,
                  (i.rnd() - 0.5) * 20 * r,
                  -(10 + i.rnd() * 25) * r,
                  1.6 + i.rnd(),
                  (2 + i.rnd() * 3) * r,
                ),
              ),
              at(R, c),
              h.save(),
              (h.globalCompositeOperation = "lighter"));
            for (let z of R)
              M(
                h,
                it([210, 255, 120]),
                z.x,
                z.y,
                z.s * 4,
                Math.sin((z.age / z.life) * Math.PI) *
                  (0.6 + 0.4 * Math.sin(z.age * 12)),
              );
            h.restore();
          },
        },
        {
          z: "face",
          draw: (h, m) => {
            let c = F(m, 0.05, 0.4, 1, 1.55);
            for (let v = 0; v < 9; v++) {
              let y =
                  (((v * 0.37 + m * 0.12 + Math.sin(m * 1.3 + v) * 0.05) %
                    1.2) -
                    0.1) *
                  g,
                z = (0.1 + ((v * 0.61) % 0.8)) * S,
                b = g * (0.16 + (v % 3) * 0.05),
                D = h.createRadialGradient(y, z, 0, y, z, b);
              (D.addColorStop(0, `rgba(235,255,150,${0.34 * c})`),
                D.addColorStop(1, "rgba(235,255,150,0)"),
                (h.fillStyle = D),
                h.fillRect(0, 0, g, S));
            }
            let s = h.createLinearGradient(0, 0, g, S);
            (s.addColorStop(0, `rgba(110,210,80,${0.16 * c})`),
              s.addColorStop(1, `rgba(40,120,40,${0.28 * c})`),
              (h.fillStyle = s),
              h.fillRect(0, 0, g, S));
          },
        },
      ];
    },
    Yd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = [],
        R = [],
        G = [],
        j = !1,
        Z = Math.ceil(g / 3),
        tt = Math.ceil(S / 3),
        ot = new Float32Array(Z * tt),
        U = new Float32Array(Z * tt),
        L = new Float32Array(Z * tt);
      for (let b = 0; b < tt; b++)
        for (let D = 0; D < Z; D++) {
          let Q = Math.min(D, Z - 1 - D, b, tt - 1 - b) / (Math.min(Z, tt) / 2),
            V = b * Z + D;
          ((ot[V] = Q),
            (U[V] = E(D * 0.09, b * 0.09, 4)),
            (L[V] = H(D * 0.7, b * 0.7)));
        }
      let k = ut(Z, tt),
        f = k.getContext("2d"),
        h = f.createImageData(Z, tt),
        m = [],
        c = (b, D, Q, V, lt, J) => {
          let K = b + Math.cos(Q) * V,
            I = D + Math.sin(Q) * V;
          if (
            (m.push({
              x0: b,
              y0: D,
              x1: K,
              y1: I,
              a: J,
              b: J + (V / (g * 0.5)) * 0.5,
            }),
            lt < 3 && V > 8 * r)
          )
            for (let ht = 1; ht <= 3; ht++) {
              let Ut = ht / 3.4,
                Bl = a(b, K, Ut),
                wl = a(D, I, Ut);
              [-1, 1].forEach((Ml) =>
                c(
                  Bl,
                  wl,
                  Q + Ml * (Math.PI / 3 + (i.rnd() - 0.5) * 0.3),
                  V * (0.42 - ht * 0.05),
                  lt + 1,
                  J + (V / (g * 0.5)) * 0.5 * Ut,
                ),
              );
            }
        };
      for (let b = 0; b < 26; b++) {
        let D = et(i.rnd(), g, S);
        c(
          D[0],
          D[1],
          Math.atan2(-D[3], -D[2]) + (i.rnd() - 0.5) * 0.6,
          g * (0.14 + i.rnd() * 0.16),
          0,
          i.rnd() * 0.12,
        );
      }
      let s = (b) => n((b - 0.05) / 0.7) * 0.7;
      return [
        {
          z: "back",
          draw: (b, D) => {
            let Q = F(D, 0, 0.3, 1.1, 1.6),
              V = b.createRadialGradient(
                O + g / 2,
                T + S / 2,
                g * 0.2,
                O + g / 2,
                T + S / 2,
                g * 1.2,
              );
            (V.addColorStop(0, `rgba(170,235,255,${0.45 * Q})`),
              V.addColorStop(1, "rgba(90,180,255,0)"),
              (b.fillStyle = V),
              b.fillRect(0, 0, C, w));
          },
        },
        {
          z: "front",
          draw: (b, D, Q) => {
            let V = i.sil(D);
            if (!j && D > 0.24) {
              ((j = !0), i.shake(2 * r));
              for (let lt = 0; lt < 28; lt++) {
                let J = et(i.rnd(), g, S),
                  K = Math.atan2(J[3], J[2]) + (i.rnd() - 0.5) * 0.9,
                  I = (150 + i.rnd() * 330) * r;
                N.push(
                  ct(
                    V.x0 + (J[0] / g) * (V.x1 - V.x0),
                    T + J[1],
                    Math.cos(K) * I,
                    Math.sin(K) * I - 60 * r,
                    1.3 + i.rnd() * 0.4,
                    (8 + i.rnd() * 20) * r,
                    { r: i.rnd() * t, vr: (i.rnd() - 0.5) * 8, k: i.rnd() },
                  ),
                );
              }
            }
            (D > 0.1 &&
              D < 1 &&
              i.rnd() < 0.7 &&
              R.push(
                ct(
                  a(V.x0 - 30 * r, V.x1 + 30 * r, i.rnd()),
                  V.y0 - 8 * r,
                  (i.rnd() - 0.5) * 20 * r,
                  22 * r,
                  1.8,
                  (24 + i.rnd() * 30) * r,
                  { r: i.rnd() * 6 },
                ),
              ),
              at(R, Q, 14 * r, 0.4));
            for (let lt of R)
              M(
                b,
                x([205, 235, 255], 4),
                lt.x,
                lt.y,
                lt.s * (1 + lt.age * 0.8),
                Math.sin((lt.age / lt.life) * Math.PI) * 0.27,
                lt.r,
              );
            at(N, Q, 520 * r, 0.5);
            for (let lt of N) {
              let J = Math.min(1, (1 - lt.age / lt.life) * 2.2),
                K = lt.s,
                I = lt.s * 0.32;
              (b.save(),
                b.translate(lt.x, lt.y),
                b.rotate(lt.r),
                (b.globalAlpha = J),
                (b.shadowColor = "rgba(150,220,255,.8)"),
                (b.shadowBlur = 8 * r));
              let ht = b.createLinearGradient(-K / 2, -I, K / 2, I);
              (ht.addColorStop(0, "rgba(255,255,255,.85)"),
                ht.addColorStop(0.45, "rgba(150,215,250,.5)"),
                ht.addColorStop(1, "rgba(70,150,230,.62)"),
                (b.fillStyle = ht),
                b.beginPath(),
                b.moveTo(-K / 2, 0),
                b.lineTo(-K * 0.1, -I),
                b.lineTo(K / 2, 0),
                b.lineTo(-K * 0.1, I),
                b.closePath(),
                b.fill(),
                (b.shadowColor = "transparent"),
                (b.strokeStyle = "rgba(255,255,255,.9)"),
                (b.lineWidth = 1 * r),
                b.stroke(),
                (b.fillStyle = "rgba(255,255,255,.55)"),
                b.beginPath(),
                b.moveTo(-K / 2, 0),
                b.lineTo(-K * 0.1, -I),
                b.lineTo(K * 0.12, 0),
                b.closePath(),
                b.fill(),
                b.restore());
            }
            (D > 0.2 &&
              D < 1.2 &&
              i.rnd() < 0.9 &&
              G.push(
                ct(
                  a(V.x0 - 60 * r, V.x1 + 60 * r, i.rnd()),
                  V.y0 - 30 * r + i.rnd() * S * 0.6,
                  (i.rnd() - 0.5) * 20 * r,
                  (20 + i.rnd() * 40) * r,
                  1.6,
                  (1.4 + i.rnd() * 2.4) * r,
                  { w: i.rnd() * 6 },
                ),
              ),
              at(G, Q),
              b.save(),
              (b.globalCompositeOperation = "lighter"));
            for (let lt of G)
              M(
                b,
                it([190, 235, 255]),
                lt.x + Math.sin(lt.age * 3 + lt.w) * 6 * r,
                lt.y,
                lt.s * 5,
                Math.sin((lt.age / lt.life) * Math.PI) *
                  (0.5 + 0.5 * Math.sin(lt.age * 20 + lt.w)),
              );
            b.restore();
          },
        },
        {
          z: "face",
          draw: (b, D) => {
            let Q = s(D),
              V = 1 - e(1.2, 1.62, D);
            if (Q <= 0) return;
            let lt = h.data;
            for (let J = 0; J < Z * tt; J++) {
              let I =
                  l((Q - (ot[J] + (U[J] - 0.5) * 0.5)) / 0.09) *
                  (0.9 - 0.4 * l(ot[J] * 1.2)) *
                  V,
                ht = J * 4,
                Ut = 0.8 + 0.2 * L[J];
              ((lt[ht] = 196 + 59 * Ut * 0.8),
                (lt[ht + 1] = 232 + 23 * Ut),
                (lt[ht + 2] = 255),
                (lt[ht + 3] = I * 255));
            }
            (f.putImageData(h, 0, 0),
              (b.imageSmoothingEnabled = !0),
              b.drawImage(k, 0, 0, g, S),
              b.save(),
              (b.lineCap = "round"));
            for (let J of m) {
              let K = l(
                  (((Q / 0.7) * 1 - J.a) / (J.b - J.a + 0.001)) *
                    (D > 0.05 ? 1 : 0),
                ),
                I = l(((D - 0.05) / 0.7 - J.a) / (J.b - J.a + 0.02));
              if (I <= 0) continue;
              let ht = a(J.x0, J.x1, I),
                Ut = a(J.y0, J.y1, I);
              ((b.strokeStyle = `rgba(235,250,255,${0.85 * V})`),
                (b.shadowColor = "rgba(150,220,255,.9)"),
                (b.shadowBlur = 4 * r),
                (b.lineWidth = 1.3 * r),
                b.beginPath(),
                b.moveTo(J.x0, J.y0),
                b.lineTo(ht, Ut),
                b.stroke());
            }
            b.restore();
            for (let J = 0; J < 7; J++) {
              let K = (D * 1.6 + J * 0.37) % 1;
              if (K > 0.35) continue;
              let I = Math.sin((K / 0.35) * Math.PI),
                ht = et(J * 0.137 + 0.03, g, S);
              fe(
                b,
                a(ht[0], g / 2, 0.12 + (J % 3) * 0.05),
                a(ht[1], S / 2, 0.1 + (J % 4) * 0.04),
                12 * r * I,
                I * V,
                [200, 240, 255],
                0.2,
              );
            }
          },
        },
      ];
    },
    Xd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = Array.from({ length: 11 }, (f, h) => ({
          a: (h / 11) * t + i.rnd(),
          rx: g * (0.62 + i.rnd() * 0.3),
          ry: S * (0.14 + i.rnd() * 0.12),
          tilt: (i.rnd() - 0.5) * 1.4,
          sp: 2.2 + i.rnd() * 1.6,
          sz: (12 + i.rnd() * 20) * r,
          rot: i.rnd() * t,
          hue: i.rnd(),
        })),
        j = (f) => F(f, 0.04, 0.4, 1.1, 1.62),
        Z = (f, h, m) => {
          let c = f.a + h * f.sp,
            s = Math.cos(c) * f.rx,
            v = Math.sin(c) * f.ry,
            y = Math.cos(f.tilt),
            z = Math.sin(f.tilt);
          return { x: N + s * y - v * z, y: R + s * z + v * y, z: Math.sin(c) };
        },
        tt = (f, h, m) => {
          let c = j(h) * n(h / 0.3);
          for (let s of G) {
            let v = Z(s, h, m);
            if (v.z < 0 !== m) continue;
            let y = 0.75 + 0.3 * v.z;
            for (let Q = 3; Q >= 1; Q--) {
              let V = Z(s, h - Q * 0.018, m);
              (f.save(),
                (f.globalCompositeOperation = "lighter"),
                M(
                  f,
                  it([255, 110, 220]),
                  V.x,
                  V.y,
                  s.sz * y * 1.4,
                  0.16 * c * (4 - Q),
                ),
                f.restore());
            }
            (f.save(),
              f.translate(v.x, v.y),
              f.rotate(s.rot + h * 2),
              f.scale(y, y),
              (f.globalAlpha = c),
              (f.shadowColor = "rgba(255,100,230,.9)"),
              (f.shadowBlur = 14 * r));
            let z = s.sz,
              b = z * 0.34,
              D = f.createLinearGradient(-b, -z, b, z);
            (D.addColorStop(0, "#ffe6fb"),
              D.addColorStop(0.4, "#ff8fe0"),
              D.addColorStop(1, "#7a3dff"),
              (f.fillStyle = D),
              f.beginPath(),
              f.moveTo(0, -z),
              f.lineTo(b, -z * 0.25),
              f.lineTo(b * 0.8, z * 0.55),
              f.lineTo(0, z),
              f.lineTo(-b * 0.8, z * 0.55),
              f.lineTo(-b, -z * 0.25),
              f.closePath(),
              f.fill(),
              (f.shadowColor = "transparent"),
              (f.fillStyle = "rgba(255,255,255,.5)"),
              f.beginPath(),
              f.moveTo(0, -z),
              f.lineTo(b, -z * 0.25),
              f.lineTo(0, 0),
              f.closePath(),
              f.fill(),
              (f.fillStyle = "rgba(60,0,130,.35)"),
              f.beginPath(),
              f.moveTo(0, 0),
              f.lineTo(b * 0.8, z * 0.55),
              f.lineTo(0, z),
              f.closePath(),
              f.fill(),
              (f.strokeStyle = "rgba(255,255,255,.85)"),
              (f.lineWidth = 0.9 * r),
              f.beginPath(),
              f.moveTo(0, -z),
              f.lineTo(b, -z * 0.25),
              f.lineTo(b * 0.8, z * 0.55),
              f.stroke(),
              f.restore());
          }
        },
        ot = (f, h) => {
          for (let m = 0; m < 3; m++) {
            let c = (h - 0.16 - m * 0.2) / 0.85;
            if (c < 0 || c > 1) continue;
            let s = g * (0.25 + c * 1.1),
              v = (1 - c) * 0.8;
            for (let [y, z] of [
              [-3 * r, "255,60,200"],
              [3 * r, "60,220,255"],
              [0, "255,255,255"],
            ])
              (f.save(),
                (f.globalCompositeOperation = "lighter"),
                (f.lineWidth = (4 - c * 3) * r),
                (f.strokeStyle = `rgba(${z},${v * (y ? 0.65 : 0.9)})`),
                (f.shadowColor = "rgba(200,90,255,.9)"),
                (f.shadowBlur = 14 * r),
                f.beginPath(),
                f.ellipse(N + y, R, s, s * 0.92, 0, 0, t),
                f.stroke(),
                f.restore());
          }
        };
      return [
        {
          z: "back",
          draw: (f, h) => {
            let m = j(h);
            (f.save(), (f.globalCompositeOperation = "lighter"));
            for (let c = 0; c < 8; c++) {
              let s = (c / 8) * t + h * (1.1 + (c % 3) * 0.25),
                v = g * (0.42 + 0.2 * Math.sin(h * 2 + c));
              M(
                f,
                it(
                  c % 3 === 0
                    ? [255, 70, 190]
                    : c % 3 === 1
                      ? [140, 80, 255]
                      : [70, 200, 255],
                ),
                N + Math.cos(s) * v,
                R + Math.sin(s) * v * 1.25,
                g * (0.7 + 0.15 * Math.sin(h * 3 + c)),
                0.38 * m,
              );
            }
            (M(f, it([255, 130, 230]), N, R, g * 1.6, 0.35 * m),
              f.restore(),
              ot(f, h),
              tt(f, h, !0));
          },
        },
        {
          z: "front",
          draw: (f, h) => {
            tt(f, h, !1);
            let m = j(h);
            for (let c = 0; c < 12; c++) {
              let s = (h * 1.5 + c * 0.29) % 1,
                v = c * 2.4 + h * 0.7,
                y = g * (0.55 + 0.3 * ((c * 0.37) % 1));
              fe(
                f,
                N + Math.cos(v) * y,
                R + Math.sin(v) * y * 1.25,
                11 * r * Math.sin(s * Math.PI),
                0.9 * m,
                c % 2 ? [255, 160, 240] : [170, 210, 255],
                h,
              );
            }
          },
        },
        {
          z: "face",
          draw: (f, h) => {
            let m = j(h),
              c = a(-g * 0.6, g * 1.6, ((h * 0.9) % 1.4) / 1.4),
              s = f.createLinearGradient(c - g * 0.5, 0, c + g * 0.5, S * 0.6);
            ([
              "#ff4fd0",
              "#8f5bff",
              "#3de0ff",
              "#7dffb0",
              "#ffe66b",
              "#ff4fd0",
            ].forEach((v, y, z) => s.addColorStop(y / (z.length - 1), v)),
              (f.globalAlpha = 0.34 * m),
              (f.fillStyle = s),
              f.fillRect(0, 0, g, S),
              (f.globalAlpha = 1));
            for (let v = 0; v < 3; v++) {
              let y = (h - 0.16 - v * 0.2) / 0.85;
              y < 0 ||
                y > 1 ||
                ((f.strokeStyle = `rgba(255,170,255,${(1 - y) * 0.75 * m})`),
                (f.lineWidth = 3 * r),
                (f.shadowColor = "#d070ff"),
                (f.shadowBlur = 10 * r),
                f.beginPath(),
                f.arc(g / 2, S / 2, g * (0.2 + y * 0.9), 0, t),
                f.stroke());
            }
          },
        },
      ];
    };
  function Zi(i, C, w, O, T, g, S, r, N = 0) {
    let R = [],
      G = (j, Z, tt, ot, U, L) => {
        let k = j,
          f = Z,
          h = L,
          m = Math.max(3, (ot / (16 * r)) | 0);
        for (let c = 0; c < m; c++) {
          tt += (i() - 0.5) * 1.1;
          let s = (ot / m) * (0.7 + i() * 0.6),
            v = k + Math.cos(tt) * s,
            y = f + Math.sin(tt) * s;
          (R.push({
            x0: k,
            y0: f,
            x1: v,
            y1: y,
            a: h,
            b: h + 0.05,
            w: Math.max(0.7, 3.4 - U * 1.3) * r,
          }),
            U < 2 &&
              i() < 0.2 &&
              G(
                v,
                y,
                tt + (i() < 0.5 ? -1 : 1) * (0.5 + i() * 0.6),
                ot * 0.5,
                U + 1,
                h + 0.05,
              ),
            (k = v),
            (f = y),
            (h += 0.05));
        }
      };
    for (let j = 0; j < O; j++)
      G(
        C,
        w,
        g + (j / O - 0.5) * S + (i() - 0.5) * 0.3,
        T * (0.6 + i() * 0.5),
        N,
        0,
      );
    return R;
  }
  function Vi(i, C, w, O, T = "rgba(15,8,4,.92)", g = "rgba(255,255,255,.35)") {
    (i.save(), (i.lineCap = "round"));
    for (let S of [0, 1])
      for (let r of C) {
        let N = l((w - r.a) / (r.b - r.a));
        if (N <= 0) continue;
        let R = a(r.x0, r.x1, N),
          G = a(r.y0, r.y1, N);
        ((i.strokeStyle = S ? T : g),
          (i.globalAlpha = O),
          (i.lineWidth = S ? r.w : r.w * 1.8),
          i.beginPath(),
          i.moveTo(r.x0 + (S ? 0 : 0.8), r.y0 + (S ? 0 : 0.8)),
          i.lineTo(R + (S ? 0 : 0.8), G + (S ? 0 : 0.8)),
          i.stroke());
      }
    i.restore();
  }
  function ln(i, C, w, O, T = 1) {
    (i.beginPath(),
      C.forEach((g, S) => (S ? i.lineTo(g[0], g[1]) : i.moveTo(g[0], g[1]))),
      i.closePath(),
      (i.fillStyle = w),
      i.fill(),
      O && ((i.strokeStyle = O), (i.lineWidth = T), i.stroke()));
  }
  function Ki(i, C, w, O, T, g, S, r, N) {
    let G = [];
    for (let j = 0; j < 7; j++) {
      let Z = (j / 7) * t + Math.sin(g * 9 + j * 2.3) * 0.25,
        tt = O * (0.72 + 0.28 * Math.abs(Math.sin(g * 5 + j * 1.7)));
      G.push([Math.cos(Z) * tt, Math.sin(Z) * tt]);
    }
    (i.save(),
      i.translate(C, w),
      i.rotate(T),
      (i.globalAlpha = S),
      (i.shadowColor = "rgba(0,0,0,.4)"),
      (i.shadowBlur = 5 * N),
      (i.shadowOffsetY = 2 * N),
      ln(i, G, an(r[1])),
      (i.shadowColor = "transparent"),
      ln(i, [[0, 0], G[0], G[1], G[2]], an(r[0])),
      ln(i, [[0, 0], G[2], G[3], G[4]], an(r[1])),
      ln(i, [[0, 0], G[4], G[5], G[6]], an(r[2])),
      ln(i, [[0, 0], G[6], G[0]], an(r[1]), void 0),
      (i.strokeStyle = "rgba(0,0,0,.4)"),
      (i.lineWidth = 1 * N),
      i.beginPath(),
      G.forEach((j, Z) => (Z ? i.lineTo(j[0], j[1]) : i.moveTo(j[0], j[1]))),
      i.closePath(),
      i.stroke(),
      i.restore());
  }
  let an = (i) => `rgb(${i[0] | 0},${i[1] | 0},${i[2] | 0})`,
    Ld = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = Array.from({ length: 12 }, () => ({
          u: i.rnd(),
          d: i.rnd() * 0.5,
          t0: 0.12 + i.rnd() * 0.75,
          s: 14 + i.rnd() * 22,
          g: i.rnd() < 0.4,
        })),
        j = [];
      return [
        {
          z: "back",
          draw: (U, L) => {
            let k = F(L, 0, 0.3, 0.9, 1.5);
            (U.save(),
              (U.globalCompositeOperation = "lighter"),
              M(U, it([255, 235, 170]), N, R, g * 2.3, 0.55 * k),
              U.translate(N, R),
              U.rotate(L * 0.6));
            for (let f = 0; f < 14; f++) {
              U.rotate(t / 14);
              let h = U.createLinearGradient(0, 0, g * 1.15, 0);
              (h.addColorStop(0, `rgba(255,240,190,${0.32 * k})`),
                h.addColorStop(1, "rgba(255,240,190,0)"),
                (U.fillStyle = h),
                U.beginPath(),
                U.moveTo(0, 0),
                U.lineTo(g * 1.15, -g * 0.055),
                U.lineTo(g * 1.15, g * 0.055),
                U.closePath(),
                U.fill());
            }
            U.restore();
          },
        },
        {
          z: "front",
          draw: (U, L, k) => {
            let f = i.sil(L),
              h = (L - 0.3) / 0.8;
            h > 0 &&
              h < 1 &&
              (U.save(),
              (U.globalCompositeOperation = "lighter"),
              (U.lineWidth = (5 - h * 4) * r),
              (U.strokeStyle = `rgba(255,248,215,${(1 - h) * 0.95})`),
              (U.shadowColor = "#ffe9a0"),
              (U.shadowBlur = 16 * r),
              U.beginPath(),
              U.ellipse(N, R, g * (0.4 + h * 1), S * (0.4 + h * 0.9), 0, 0, t),
              U.stroke(),
              U.restore());
            for (let m of G) {
              let c = (L - m.t0) / 0.5;
              if (c < 0 || c > 1) continue;
              let s = et(m.u, g, S),
                v = a(f.x0 + (s[0] / g) * (f.x1 - f.x0), f.cx, m.d * 0.5),
                y = T + a(s[1], S / 2, m.d * 0.5),
                z = Math.sin(c * Math.PI);
              (fe(
                U,
                v,
                y,
                m.s * r * z * (m.g ? 1.5 : 1),
                z,
                m.g ? [255, 225, 140] : [255, 255, 255],
                0.2,
              ),
                U.save(),
                (U.globalCompositeOperation = "lighter"),
                (U.strokeStyle = `rgba(255,255,255,${0.7 * z})`),
                (U.lineWidth = 1 * r),
                U.beginPath(),
                U.moveTo(v - m.s * r * 1.6 * z, y),
                U.lineTo(v + m.s * r * 1.6 * z, y),
                U.stroke(),
                U.restore());
            }
            (L > 0.2 &&
              L < 1.1 &&
              i.rnd() < 0.9 &&
              j.push(
                ct(
                  a(f.x0, f.x1, i.rnd()),
                  T + i.rnd() * S,
                  (i.rnd() - 0.5) * 25 * r,
                  -(10 + i.rnd() * 30) * r,
                  1.3,
                  (1.5 + i.rnd() * 2.5) * r,
                ),
              ),
              at(j, k),
              U.save(),
              (U.globalCompositeOperation = "lighter"));
            for (let m of j)
              M(
                U,
                it([255, 232, 160]),
                m.x,
                m.y,
                m.s * 5,
                Math.sin((m.age / m.life) * Math.PI) * 0.9,
              );
            U.restore();
          },
        },
        {
          z: "face",
          draw: (U, L) => {
            let k = F(L, 0.02, 0.15, 0.95, 1.5),
              f = a(-g * 0.7, g * 1.7, l((L - 0.08) / 0.8)),
              h = (m, c, s) => {
                let v = U.createLinearGradient(
                  f + m - g * 0.16,
                  0,
                  f + m + g * 0.16,
                  S * 0.35,
                );
                (v.addColorStop(0, "rgba(255,255,255,0)"),
                  v.addColorStop(0.5, c),
                  v.addColorStop(1, "rgba(255,255,255,0)"),
                  (U.globalAlpha = s * k),
                  (U.fillStyle = v),
                  U.fillRect(0, 0, g, S));
              };
            (h(-g * 0.06, "rgba(255,60,90,.55)", 1),
              h(0, "rgba(90,255,150,.5)", 1),
              h(g * 0.06, "rgba(80,140,255,.6)", 1),
              h(0, "rgba(255,255,255,.85)", 1),
              (U.globalAlpha = 1));
          },
        },
      ];
    },
    Qd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S * 0.5,
        G = 0.3,
        j = !1,
        Z = [],
        tt = [],
        ot = Zi(i.rnd, g / 2, S * 0.5, 7, g * 0.62, 0.3, t, r),
        U = Array.from({ length: 34 }, () => ({
          a: i.rnd() * t,
          r0: g * (0.1 + i.rnd() * 0.25),
          l: g * (0.4 + i.rnd() * 0.7),
          w: (0.8 + i.rnd() * 2) * r,
        })),
        L = (m, c, s, v, y) => {
          m.beginPath();
          for (let b = 0; b < 26; b++) {
            let D = (b / 26) * t + 0.1,
              Q =
                b % 2
                  ? c * 0.45
                  : c * (0.85 + 0.3 * Math.abs(Math.sin(b * 7.3)));
            m.lineTo(N + Math.cos(D) * Q, R + Math.sin(D) * Q);
          }
          (m.closePath(),
            (m.globalAlpha = s),
            (m.fillStyle = v),
            (m.shadowColor = v),
            (m.shadowBlur = 20 * r),
            m.fill(),
            (m.shadowColor = "transparent"),
            (m.fillStyle = y),
            m.save(),
            m.translate(N, R),
            m.scale(0.55, 0.55),
            m.translate(-N, -R),
            m.beginPath());
          for (let b = 0; b < 26; b++) {
            let D = (b / 26) * t + 0.1,
              Q =
                b % 2
                  ? c * 0.45
                  : c * (0.85 + 0.3 * Math.abs(Math.sin(b * 7.3)));
            m.lineTo(N + Math.cos(D) * Q, R + Math.sin(D) * Q);
          }
          (m.closePath(), m.fill(), m.restore(), (m.globalAlpha = 1));
        };
      return [
        {
          z: "back",
          draw: (m, c) => {
            let s = c - G,
              v = s < 0 ? 0 : 1 - e(0, 0.6, s);
            (m.save(),
              (m.globalCompositeOperation = "lighter"),
              M(m, it([255, 90, 40]), N, R, g * 2.4, 0.85 * v),
              m.restore());
          },
        },
        {
          z: "front",
          draw: (m, c, s) => {
            let v = c - G;
            if (!j && v > 0) {
              ((j = !0), i.shake(9 * r));
              for (let y = 0; y < 34; y++) {
                let z = i.rnd() * t,
                  b = (140 + i.rnd() * 520) * r;
                Z.push(
                  ct(
                    N,
                    R,
                    Math.cos(z) * b,
                    Math.sin(z) * b - 120 * r,
                    0.9 + i.rnd() * 0.5,
                    (3 + i.rnd() * 7) * r,
                    { r: i.rnd() * t, vr: (i.rnd() - 0.5) * 18, k: i.rnd() },
                  ),
                );
              }
              for (let y = 0; y < 14; y++) {
                let z = i.rnd() * t;
                tt.push(
                  ct(
                    N + Math.cos(z) * g * 0.18,
                    R + Math.sin(z) * g * 0.18,
                    Math.cos(z) * 190 * r,
                    Math.sin(z) * 190 * r,
                    0.9,
                    (22 + i.rnd() * 24) * r,
                    { r: i.rnd() * 6 },
                  ),
                );
              }
            }
            if (v > 0 && v < 0.55) {
              let y = n(v / 0.12),
                z = 1 - e(0.12, 0.55, v);
              (m.save(),
                L(m, g * (0.18 + 0.5 * y), z, "#ff5a1f", "#fff3b0"),
                m.restore());
              for (let b of U) {
                let D = z * 0.85,
                  Q = b.r0 + n(v / 0.3) * g * 0.45;
                ((m.strokeStyle = `rgba(255,235,200,${D})`),
                  (m.lineWidth = b.w),
                  m.beginPath(),
                  m.moveTo(N + Math.cos(b.a) * Q, R + Math.sin(b.a) * Q),
                  m.lineTo(
                    N + Math.cos(b.a) * (Q + b.l * (1 - v)),
                    R + Math.sin(b.a) * (Q + b.l * (1 - v)),
                  ),
                  m.stroke());
              }
              for (let b = 0; b < 2; b++) {
                let D = g * (0.15 + n((v - b * 0.05) / 0.5) * 1);
                ((m.strokeStyle = `rgba(255,210,170,${z * 0.8})`),
                  (m.lineWidth = (12 - b * 6) * r * (1 - v)),
                  (m.shadowColor = "#ff7a3a"),
                  (m.shadowBlur = 14 * r),
                  m.beginPath(),
                  m.arc(N, R, D, 0, t),
                  m.stroke(),
                  (m.shadowColor = "transparent"));
              }
            }
            at(tt, s, 0, 3);
            for (let y of tt)
              M(
                m,
                x([205, 175, 140], 2),
                y.x,
                y.y,
                y.s * (1 + y.age * 3),
                (1 - y.age / y.life) * 0.45,
                y.r,
              );
            at(Z, s, 1300 * r, 0.2);
            for (let y of Z)
              Ki(
                m,
                y.x,
                y.y,
                y.s,
                y.r,
                y.k * 9,
                Math.min(1, (1 - y.age / y.life) * 2),
                [
                  [160, 130, 100],
                  [120, 95, 72],
                  [80, 62, 48],
                ],
                r,
              );
          },
        },
        {
          z: "face",
          draw: (m, c) => {
            let s = c - G;
            if (s < 0) return;
            Vi(m, ot, s * 3.2, 1 - e(1, 1.55, c));
            let v = 1 - e(0, 0.18, s);
            v > 0 &&
              ((m.fillStyle = `rgba(255,250,235,${v * 0.85})`),
              m.fillRect(0, 0, g, S));
            let y = m.createRadialGradient(
              g / 2,
              S / 2,
              g * 0.2,
              g / 2,
              S / 2,
              g * 0.9,
            );
            (y.addColorStop(0, "rgba(255,60,20,0)"),
              y.addColorStop(1, `rgba(255,60,20,${0.35 * (1 - e(0, 0.7, s))})`),
              (m.fillStyle = y),
              m.fillRect(0, 0, g, S));
          },
        },
      ];
    },
    jd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = [],
        G = [],
        j = [],
        Z = [],
        tt = Array.from({ length: 9 }, (f, h) => ({
          x: (0.08 + h * 0.105 + i.rnd() * 0.04) * g,
          t0: 0.2 + i.rnd() * 0.5,
          v: 0,
          y: 0,
          len: 0,
          m: 0,
        })),
        ot = (f) =>
          f < 0.75
            ? a(S + 20 * r, S * 0.42, n((f - 0.05) / 0.7))
            : a(S * 0.42, S + 40 * r, Math.pow(l((f - 0.75) / 0.7), 1.5));
      return [
        {
          z: "back",
          draw: (f, h, m) => {
            let c = F(h, 0, 0.35, 1, 1.6);
            (h < 1.2 &&
              i.rnd() < 0.75 &&
              R.push(
                ct(
                  O + g * (-0.2 + i.rnd() * 1.4),
                  T + S * (0.3 + i.rnd() * 0.9),
                  (i.rnd() - 0.5) * 20 * r,
                  -(8 + i.rnd() * 22) * r,
                  2.2,
                  (50 + i.rnd() * 70) * r,
                  {
                    r: i.rnd() * 6,
                    vr: (i.rnd() - 0.5) * 0.4,
                    k: (i.rnd() * 3) | 0,
                  },
                ),
              ),
              at(R, m, 0, 0.3));
            for (let s of R)
              M(
                f,
                x(
                  s.k === 0
                    ? [150, 60, 210]
                    : s.k === 1
                      ? [110, 200, 70]
                      : [90, 30, 150],
                  6 + s.k,
                ),
                s.x,
                s.y,
                s.s * (1 + s.age * 0.5),
                Math.sin((s.age / s.life) * Math.PI) * 0.5 * c,
                s.r,
              );
            (f.save(),
              (f.globalCompositeOperation = "lighter"),
              M(f, it([150, 255, 80]), N, T + S * 0.6, g * 1.8, 0.2 * c),
              f.restore());
          },
        },
        {
          z: "front",
          draw: (f, h, m) => {
            let c = i.sil(h);
            (h > 0.1 &&
              h < 1.1 &&
              i.rnd() < 0.8 &&
              G.push(
                ct(
                  a(c.x0, c.x1, i.rnd()),
                  c.y1 + i.rnd() * 14 * r,
                  (i.rnd() - 0.5) * 8 * r,
                  -(45 + i.rnd() * 70) * r,
                  0.9 + i.rnd() * 0.9,
                  (3.5 + i.rnd() * 9) * r,
                  { k: i.rnd() * 6 },
                ),
              ),
              at(G, m, -12 * r));
            for (let s = G.length - 1; s >= 0; s--) {
              let v = G[s];
              if (v.age > v.life * 0.9) {
                for (let y = 0; y < 5; y++)
                  j.push(
                    ct(
                      v.x,
                      v.y,
                      (i.rnd() - 0.5) * 140 * r,
                      -i.rnd() * 110 * r,
                      0.5,
                      1.4 * r,
                    ),
                  );
                (Z.push(
                  ct(v.x, v.y, 0, -10 * r, 1, v.s * 3, { r: i.rnd() * 6 }),
                ),
                  G.splice(s, 1));
              }
            }
            at(Z, m, 0, 1);
            for (let s of Z)
              M(
                f,
                x([150, 90, 200], 5),
                s.x,
                s.y,
                s.s * (1 + s.age * 2),
                (1 - s.age / s.life) * 0.3,
                s.r,
              );
            for (let s of G) {
              let v = s.x + Math.sin(s.age * 5 + s.k) * 3 * r;
              f.save();
              let y = f.createRadialGradient(
                v - s.s * 0.3,
                s.y - s.s * 0.35,
                0,
                v,
                s.y,
                s.s,
              );
              (y.addColorStop(0, "rgba(255,255,255,.7)"),
                y.addColorStop(0.25, "rgba(210,140,255,.3)"),
                y.addColorStop(0.8, "rgba(130,50,200,.5)"),
                y.addColorStop(1, "rgba(150,255,90,.75)"),
                (f.fillStyle = y),
                (f.strokeStyle = "rgba(190,255,110,.8)"),
                (f.lineWidth = 1.3 * r),
                f.beginPath(),
                f.arc(v, s.y, s.s, 0, t),
                f.fill(),
                f.stroke(),
                (f.fillStyle = "#fff"),
                f.beginPath(),
                f.ellipse(
                  v - s.s * 0.38,
                  s.y - s.s * 0.4,
                  s.s * 0.22,
                  s.s * 0.12,
                  -0.6,
                  0,
                  t,
                ),
                f.fill(),
                f.restore());
            }
            (at(j, m, 600 * r), (f.fillStyle = "rgba(180,255,110,.9)"));
            for (let s of j)
              ((f.globalAlpha = 1 - s.age / s.life),
                f.beginPath(),
                f.arc(s.x, s.y, s.s, 0, t),
                f.fill());
            f.globalAlpha = 1;
            for (let s of tt) {
              if (h < s.t0 || h > 1.5) continue;
              let v = T + (c.y0 - T);
              ((s.v += 160 * r * m * (h - s.t0 > 0.4 ? 3 : 0.5)),
                (s.len = Math.min(s.len + s.v * m * 0.6, S * 0.7)));
              let y = a(c.x0, c.x1, s.x / g),
                z = c.y0 + s.len;
              (f.save(), (f.globalAlpha = 1 - e(1.2, 1.55, h)));
              let b = f.createLinearGradient(0, c.y0, 0, z);
              (b.addColorStop(0, "rgba(140,60,210,.95)"),
                b.addColorStop(1, "rgba(170,255,90,.95)"),
                (f.strokeStyle = b),
                (f.lineCap = "round"),
                (f.lineWidth = 4.2 * r),
                (f.shadowColor = "rgba(160,255,90,.7)"),
                (f.shadowBlur = 6 * r),
                f.beginPath(),
                f.moveTo(y, c.y0),
                f.lineTo(y, z),
                f.stroke(),
                (f.shadowColor = "transparent"),
                (f.fillStyle = "rgba(170,255,90,.95)"),
                f.beginPath(),
                f.ellipse(y, z + 2 * r, 5.8 * r, 7.4 * r, 0, 0, t),
                f.fill(),
                (f.fillStyle = "rgba(255,255,255,.7)"),
                f.beginPath(),
                f.ellipse(y - 1.8 * r, z, 1.4 * r, 2.2 * r, 0, 0, t),
                f.fill(),
                f.restore());
            }
          },
        },
        {
          z: "face",
          draw: (f, h) => {
            let m = ot(h);
            if (m > S + 30 * r) return;
            let c = (v) =>
              m +
              4 * r * Math.sin((v * 0.04) / r + h * 3) +
              2 * r * Math.sin((v * 0.11) / r - h * 5);
            (f.save(), f.beginPath(), f.moveTo(0, S + 30));
            for (let v = 0; v <= g + 3; v += 3) f.lineTo(v, c(v));
            (f.lineTo(g, S + 30), f.closePath(), f.clip());
            let s = f.createLinearGradient(0, m, 0, S);
            (s.addColorStop(0, "rgba(160,255,80,.62)"),
              s.addColorStop(0.25, "rgba(110,60,190,.62)"),
              s.addColorStop(1, "rgba(60,15,110,.78)"),
              (f.fillStyle = s),
              f.fillRect(0, m - 10, g, S));
            for (let v = 0; v < 20; v++) {
              let y = (v * 71.3) % g,
                z = m + 12 * r + ((v * 37.1 + h * 28 * r) % (S - m + 10)),
                b = (2 + (v % 4) * 1.6) * r,
                D = f.createRadialGradient(
                  y - b * 0.3,
                  z - b * 0.3,
                  0,
                  y,
                  z,
                  b,
                );
              (D.addColorStop(0, "rgba(255,255,255,.55)"),
                D.addColorStop(1, "rgba(170,255,110,.25)"),
                (f.fillStyle = D),
                f.beginPath(),
                f.arc(y, z, b, 0, t),
                f.fill());
            }
            (f.restore(), f.save(), f.beginPath());
            for (let v = 0; v <= g + 3; v += 3)
              v ? f.lineTo(v, c(v)) : f.moveTo(v, c(v));
            ((f.lineWidth = 3.4 * r),
              (f.strokeStyle = "rgba(200,255,120,.95)"),
              (f.shadowColor = "#b6ff55"),
              (f.shadowBlur = 8 * r),
              f.stroke(),
              f.restore());
            for (let v = 0; v < 6; v++) {
              let y = (h * 1.4 + v * 0.31) % 1,
                z = (v * 0.19 + 0.1) * g,
                b = c(z);
              ((f.strokeStyle = `rgba(230,255,170,${1 - y})`),
                (f.lineWidth = 1.4 * r),
                f.beginPath(),
                f.arc(z, b - 2 * r, (3 + y * 9) * r, 0, t),
                f.stroke());
            }
          },
        },
      ];
    },
    Zd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S + S * 0.06,
        G = [],
        j = [],
        Z = !1,
        tt = Array.from({ length: 7 }, (f, h) => ({
          x: O + g * (0.02 + h * 0.16 + i.rnd() * 0.04),
          h: S * (0.2 + i.rnd() * 0.22),
          w: g * (0.06 + i.rnd() * 0.035),
          t0: 0.12 + i.rnd() * 0.18,
          sd: i.rnd() * 9,
        })),
        ot = Zi(i.rnd, g / 2, S * 1.02, 6, S * 0.7, -Math.PI / 2, 2.2, r);
      return [
        {
          z: "back",
          draw: (f, h, m) => {
            let c = F(h, 0.05, 0.3, 1, 1.6);
            (h > 0.1 &&
              h < 1.2 &&
              i.rnd() < 0.9 &&
              j.push(
                ct(
                  O + g * (-0.1 + i.rnd() * 1.2),
                  R - 4 * r,
                  (i.rnd() - 0.5) * 120 * r,
                  -(10 + i.rnd() * 40) * r,
                  2.2,
                  (36 + i.rnd() * 50) * r,
                  { r: i.rnd() * 6, vr: (i.rnd() - 0.5) * 0.3 },
                ),
              ),
              at(j, m, 0, 0.5));
            for (let s of j)
              M(
                f,
                x([185, 150, 105], 8),
                s.x,
                s.y,
                s.s * (1 + s.age * 0.8),
                Math.sin((s.age / s.life) * Math.PI) * 0.5 * c,
                s.r,
              );
          },
        },
        {
          z: "front",
          draw: (f, h, m) => {
            let c = i.sil(h);
            if (!Z && h > 0.2) {
              ((Z = !0), i.shake(7 * r));
              for (let s = 0; s < 26; s++) {
                let v = -Math.PI / 2 + (i.rnd() - 0.5) * 1.8,
                  y = (260 + i.rnd() * 560) * r;
                G.push(
                  ct(
                    a(c.x0, c.x1, i.rnd()),
                    R,
                    Math.cos(v) * y * 0.7,
                    Math.sin(v) * y,
                    3,
                    (3 + i.rnd() * 11) * r,
                    { r: i.rnd() * t, vr: (i.rnd() - 0.5) * 12, k: i.rnd() },
                  ),
                );
              }
            }
            for (let s of tt) {
              let v = (h - s.t0) / 0.9;
              if (v < 0 || v > 1) continue;
              let y = Math.sin(l(v * 1.1) * Math.PI) ** 0.6,
                z =
                  a(O, c.x0 - O + O, 0) +
                  (s.x - O) * c.cos +
                  (O + g / 2) * (1 - c.cos),
                b = s.h * y,
                D = s.w;
              (f.save(), f.translate(z, R));
              let Q = f.createLinearGradient(-D, 0, D, 0);
              (Q.addColorStop(0, "#6b4a2a"),
                Q.addColorStop(0.5, "#b08a58"),
                Q.addColorStop(1, "#4d341d"),
                (f.fillStyle = Q),
                f.beginPath(),
                f.moveTo(-D, 0),
                f.lineTo(-D * 0.35, -b * 0.55),
                f.lineTo(-D * 0.12, -b * 0.78),
                f.lineTo(0, -b),
                f.lineTo(D * 0.2, -b * 0.6),
                f.lineTo(D * 0.5, -b * 0.4),
                f.lineTo(D, 0),
                f.closePath(),
                f.fill(),
                (f.strokeStyle = "rgba(30,15,5,.6)"),
                (f.lineWidth = 1.2 * r),
                f.stroke(),
                (f.fillStyle = "rgba(255,230,170,.2)"),
                f.beginPath(),
                f.moveTo(-D * 0.2, 0),
                f.lineTo(0, -b),
                f.lineTo(D * 0.1, 0),
                f.closePath(),
                f.fill(),
                f.restore());
            }
            at(G, m, 1900 * r, 0.1);
            for (let s of G)
              (s.y > R &&
                s.vy > 0 &&
                ((s.y = R),
                (s.vy *= -0.36),
                (s.vx *= 0.7),
                (s.vr *= 0.6),
                Math.abs(s.vy) > 60 * r &&
                  j.push(
                    ct(s.x, R, 0, -20 * r, 1, s.s * 3, { r: i.rnd() * 6 }),
                  )),
                Ki(
                  f,
                  s.x,
                  s.y,
                  s.s,
                  s.r,
                  s.k * 11,
                  Math.min(1, (3 - s.age) * 2),
                  [
                    [170, 130, 85],
                    [125, 92, 58],
                    [78, 55, 34],
                  ],
                  r,
                ));
          },
        },
        {
          z: "face",
          draw: (f, h) => {
            let m = h - 0.2;
            if (m < 0) return;
            Vi(
              f,
              ot,
              m * 2.6,
              1 - e(1.1, 1.6, h),
              "rgba(35,20,8,.95)",
              "rgba(240,210,150,.35)",
            );
            let c = f.createLinearGradient(0, S, 0, S * 0.45),
              s = F(h, 0.2, 0.4, 1, 1.6);
            (c.addColorStop(0, `rgba(170,130,80,${0.65 * s})`),
              c.addColorStop(1, "rgba(170,130,80,0)"),
              (f.fillStyle = c),
              f.fillRect(0, S * 0.4, g, S));
          },
        },
      ];
    },
    Vd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = T + S + S * 0.05,
        R = [],
        G = [],
        j = [
          [158, 160, 172],
          [110, 112, 126],
          [66, 68, 82],
        ],
        Z = Array.from({ length: 9 }, (f, h) => ({
          x: O + g * (-0.05 + (1.1 * (h + i.rnd() * 0.7)) / 9),
          y: T - S * (0.3 + i.rnd() * 0.5),
          vx: (i.rnd() - 0.5) * 70 * r,
          vy: 0,
          r: (18 + i.rnd() * 24) * r,
          rot: i.rnd() * t,
          vr: (i.rnd() - 0.5) * 6,
          t0: 0.04 + h * 0.075,
          seed: i.rnd() * 9,
          rest: !1,
        })),
        tt = Zi(i.rnd, g * 0.5, 0, 4, S * 0.55, Math.PI / 2, 1.6, r),
        ot = 0;
      return [
        {
          z: "back",
          draw: (f, h) => {
            let m = F(h, 0.05, 0.4, 1.1, 1.6),
              c = f.createRadialGradient(
                O + g / 2,
                N,
                0,
                O + g / 2,
                N,
                g * 1.1,
              );
            (c.addColorStop(0, `rgba(150,150,165,${0.45 * m})`),
              c.addColorStop(1, "rgba(120,120,140,0)"),
              (f.fillStyle = c),
              f.fillRect(0, 0, C, w));
          },
        },
        {
          z: "front",
          draw: (f, h, m) => {
            for (let c of Z)
              if (!(h < c.t0)) {
                if (
                  !c.rest &&
                  ((c.vy += 1900 * r * m),
                  (c.x += c.vx * m),
                  (c.y += c.vy * m),
                  (c.rot += c.vr * m),
                  c.y > N - c.r * 0.55 && c.vy > 0)
                )
                  if (((c.y = N - c.r * 0.55), c.vy > 140 * r)) {
                    (ot++, i.shake(3 * r));
                    for (let s = 0; s < 12; s++) {
                      let v = -Math.PI * i.rnd(),
                        y = (120 + i.rnd() * 380) * r;
                      R.push(
                        ct(
                          c.x,
                          N - 4 * r,
                          Math.cos(v) * y,
                          Math.sin(v) * y,
                          0.45 + i.rnd() * 0.4,
                          1.6 + i.rnd(),
                        ),
                      );
                    }
                    for (let s = 0; s < 3; s++)
                      G.push(
                        ct(
                          c.x + (i.rnd() - 0.5) * c.r * 2,
                          N - 3 * r,
                          (i.rnd() - 0.5) * 90 * r,
                          -(10 + i.rnd() * 30) * r,
                          1.2,
                          (26 + i.rnd() * 30) * r,
                          { r: i.rnd() * 6 },
                        ),
                      );
                    ((c.vy *= -0.34), (c.vx *= 0.7), (c.vr *= 0.5));
                  } else
                    ((c.vy = 0),
                      (c.vx *= 0.9),
                      (c.vr *= 0.8),
                      Math.abs(c.vx) < 8 * r && (c.rest = !0));
                Ki(f, c.x, c.y, c.r, c.rot, c.seed, 1 - e(1.25, 1.6, h), j, r);
              }
            at(G, m, 0, 1.2);
            for (let c of G)
              M(
                f,
                x([175, 172, 168], 9),
                c.x,
                c.y,
                c.s * (1 + c.age * 1.4),
                (1 - c.age / c.life) * 0.5,
                c.r,
              );
            (at(R, m, 1500 * r, 0.4), tn(f, R, [255, 190, 90], r));
          },
        },
        {
          z: "face",
          draw: (f, h) => {
            let m = F(h, 0.1, 0.35, 1.1, 1.6);
            if (m <= 0) return;
            Vi(
              f,
              tt,
              (h - 0.12) * 2.4,
              m,
              "rgba(20,20,30,.9)",
              "rgba(255,255,255,.3)",
            );
            for (let s = 0; s < 90; s++) {
              let v = ((s * 97.3) % 1) * g,
                y = ((s * 61.7) % 1) * S,
                z = (Math.sin(s * 12.9) * 0.5 + 0.5) * g,
                b = (Math.sin(s * 78.2) * 0.5 + 0.5) * S;
              ((f.fillStyle = `rgba(${s % 2 ? "70,72,84" : "190,192,205"},${0.3 * m})`),
                f.beginPath(),
                f.arc(z, b, (0.6 + (s % 3) * 0.5) * r, 0, t),
                f.fill());
            }
            let c = f.createLinearGradient(0, 0, 0, S * 0.5);
            (c.addColorStop(0, `rgba(130,132,148,${0.5 * m})`),
              c.addColorStop(1, "rgba(130,132,148,0)"),
              (f.fillStyle = c),
              f.fillRect(0, 0, g, S));
          },
        },
      ];
    },
    Kd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = [],
        R = Array.from({ length: 16 }, () => ({
          y: T + S * (-0.1 + i.rnd() * 1.2),
          sp: (1e3 + i.rnd() * 900) * r,
          ph: i.rnd() * 6,
          amp: (10 + i.rnd() * 34) * r,
          w: (3 + i.rnd() * 5) * r,
          len: 0.18 + i.rnd() * 0.3,
          t0: 0.04 + i.rnd() * 0.55,
          dir: i.rnd() < 0.5 ? 1 : -1,
          fr: 0.008 + i.rnd() * 0.01,
        })),
        G = Array.from({ length: 13 }, () => ({
          x: O + g * (-0.1 + i.rnd() * 1.2),
          y: T + S * (-0.1 + i.rnd() * 1.1),
          vx: (80 + i.rnd() * 160) * r,
          ph: i.rnd() * 6,
          sz: (26 + i.rnd() * 20) * r,
          t0: 0.1 + i.rnd() * 0.5,
          dir: i.rnd() < 0.5 ? 1 : -1,
        })),
        j = (U, L, k, f, h, m, c) => {
          (U.save(),
            U.translate(L, k),
            U.rotate(f),
            U.scale(1, c),
            (U.globalAlpha = m),
            (U.shadowColor = "rgba(40,70,120,.35)"),
            (U.shadowBlur = h * 0.2));
          let s = U.createLinearGradient(0, 0, h, 0);
          (s.addColorStop(0, "#d6e6ff"),
            s.addColorStop(0.5, "#ffffff"),
            s.addColorStop(1, "#cfe2ff"),
            (U.fillStyle = s),
            U.beginPath(),
            U.moveTo(-h * 0.12, 0),
            U.bezierCurveTo(h * 0.1, -h * 0.3, h * 0.7, -h * 0.28, h, 0),
            U.bezierCurveTo(h * 0.7, h * 0.2, h * 0.1, h * 0.26, -h * 0.12, 0),
            U.fill(),
            (U.shadowColor = "transparent"),
            (U.strokeStyle = "rgba(120,150,200,.55)"),
            (U.lineWidth = Math.max(0.6, h * 0.02)),
            U.beginPath(),
            U.moveTo(-h * 0.18, 0),
            U.lineTo(h * 0.98, 0),
            U.stroke(),
            (U.lineWidth = Math.max(0.4, h * 0.012)));
          for (let v = 1; v < 9; v++) {
            let y = h * v * 0.1;
            (U.beginPath(),
              U.moveTo(y, 0),
              U.lineTo(y + h * 0.12, -h * 0.2 * (1 - v * 0.07)),
              U.moveTo(y, 0),
              U.lineTo(y + h * 0.12, h * 0.16 * (1 - v * 0.07)),
              U.stroke());
          }
          U.restore();
        };
      return [
        {
          z: "back",
          draw: (U, L) => {
            let k = F(L, 0, 0.3, 1, 1.6),
              f = U.createRadialGradient(
                O + g / 2,
                T + S / 2,
                g * 0.2,
                O + g / 2,
                T + S / 2,
                g * 1.2,
              );
            (f.addColorStop(0, `rgba(190,225,255,${0.4 * k})`),
              f.addColorStop(1, "rgba(150,200,255,0)"),
              (U.fillStyle = f),
              U.fillRect(0, 0, C, w));
          },
        },
        {
          z: "front",
          draw: (U, L, k) => {
            for (let f of R) {
              let h = L - f.t0;
              if (h < 0) continue;
              let m = f.dir > 0 ? -C * 0.2 + f.sp * h : C * 1.2 - f.sp * h,
                c = f.len * C,
                s = 26,
                v = 1 - e(1.2, 1.6, L),
                y = (z) =>
                  f.y +
                  f.amp * Math.sin((z * f.fr) / r + f.ph) +
                  f.amp * 0.5 * Math.sin((z * f.fr * 2.3) / r + f.ph * 2);
              for (let z = 0; z < s; z++) {
                let b = m - f.dir * z * (c / s),
                  D = m - f.dir * (z + 1) * (c / s),
                  Q = Math.pow(1 - z / s, 1.4) * 0.8 * v * Math.min(1, h * 6);
                ((U.strokeStyle = `rgba(235,246,255,${Q})`),
                  (U.lineCap = "round"),
                  (U.lineWidth = f.w * (1 - z / s)),
                  (U.shadowColor = "rgba(150,200,255,.7)"),
                  (U.shadowBlur = 5 * r),
                  U.beginPath(),
                  U.moveTo(b, y(b)),
                  U.lineTo(D, y(D)),
                  U.stroke());
              }
            }
            if (L > 0.05 && L < 0.5 && i.rnd() < 0.22) {
              let f = i.rnd() < 0.5 ? 1 : -1;
              N.push(
                ct(
                  f > 0 ? -60 * r : C + 60 * r,
                  T + S * i.rnd() * 1.1,
                  f * (700 + i.rnd() * 500) * r,
                  0,
                  1.2,
                  (34 + i.rnd() * 44) * r,
                  { r: i.rnd() * 6 },
                ),
              );
            }
            at(N, k, 0, 1.2);
            for (let f of N)
              M(
                U,
                x([245, 250, 255], 11),
                f.x,
                f.y,
                f.s * (1 + f.age * 0.7),
                Math.sin((f.age / f.life) * Math.PI) * 0.3,
                f.r,
              );
            for (let f of G) {
              let h = L - f.t0;
              if (h < 0 || h > 1.3) continue;
              let m =
                  f.x +
                  f.dir * f.vx * h * (1 - 0.3 * h) +
                  Math.sin(h * 4 + f.ph) * 22 * r,
                c = f.y + h * 50 * r + Math.sin(h * 3 + f.ph) * 26 * r;
              j(
                U,
                m,
                c,
                Math.sin(h * 3 + f.ph) * 0.7 +
                  (f.dir > 0 ? 0.3 : Math.PI - 0.3),
                f.sz,
                Math.min(1, (1.3 - h) * 2.5, h * 6),
                Math.cos(h * 5 + f.ph),
              );
            }
          },
        },
        {
          z: "face",
          draw: (U, L) => {
            let k = F(L, 0.03, 0.2, 0.95, 1.5);
            (U.save(), (U.lineCap = "round"));
            for (let h = 0; h < 22; h++) {
              let m = ((h * 0.6180339) % 1) * S,
                c = 700 + (h % 5) * 260,
                s = ((L * c * r + h * 97) % (g * 2.2)) - g * 0.5,
                v = (60 + (h % 4) * 50) * r,
                y = U.createLinearGradient(s - v, m, s, m);
              (y.addColorStop(0, "rgba(255,255,255,0)"),
                y.addColorStop(1, `rgba(255,255,255,${0.7 * k})`),
                (U.strokeStyle = y),
                (U.lineWidth = (1 + (h % 3)) * r),
                U.beginPath(),
                U.moveTo(s - v, m),
                U.lineTo(s, m),
                U.stroke());
            }
            U.restore();
            let f = U.createLinearGradient(0, 0, 0, S);
            (f.addColorStop(0, `rgba(170,215,255,${0.36 * k})`),
              f.addColorStop(1, "rgba(255,255,255,0)"),
              (U.fillStyle = f),
              U.fillRect(0, 0, g, S));
          },
        },
      ];
    },
    Jd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = [],
        j = Array.from({ length: 38 }, (f, h) => {
          let m = i.rnd() * t;
          return {
            x: N + Math.cos(m) * g * 1.1,
            y: R + Math.sin(m) * S * 0.8,
            vx: 0,
            vy: 0,
            ph: i.rnd() * 6,
            sz: (3.6 + i.rnd() * 3) * r,
            off: [i.rnd() - 0.5, i.rnd() - 0.5],
            tr: [],
            c: i.rnd() < 0.7 ? 0 : 1,
          };
        }),
        Z = 15 * r,
        tt = Z * 1.5,
        ot = Z * 1.732;
      return [
        {
          z: "back",
          draw: (f, h) => {
            let m = F(h, 0, 0.3, 1.1, 1.6),
              c = f.createRadialGradient(N, R, g * 0.2, N, R, g * 1.2);
            (c.addColorStop(0, `rgba(190,255,80,${0.36 * m})`),
              c.addColorStop(0.6, `rgba(255,190,60,${0.12 * m})`),
              c.addColorStop(1, "rgba(150,230,50,0)"),
              (f.fillStyle = c),
              f.fillRect(0, 0, C, w));
          },
        },
        {
          z: "front",
          draw: (f, h, m) => {
            let c = F(h, 0.03, 0.2, 1.15, 1.6),
              s = N + g * 0.75 * Math.sin(h * 2.4),
              v = R + S * 0.42 * Math.sin(h * 1.7 + 1);
            for (let y of j) {
              let z = s + y.off[0] * g * 0.7,
                b = v + y.off[1] * S * 0.5,
                D = z - y.x,
                Q = b - y.y,
                V = Math.hypot(D, Q) + 0.001,
                lt = (210 + 120 * Math.sin(y.ph + h * 3)) * r;
              ((y.vx +=
                ((D / V) * lt - y.vx) * Math.min(1, m * 2.4) +
                (E(y.x * 0.01, y.y * 0.01 + h) - 0.5) * 900 * m * r),
                (y.vy +=
                  ((Q / V) * lt - y.vy) * Math.min(1, m * 2.4) +
                  (E(y.x * 0.01 + 9, y.y * 0.01 - h) - 0.5) * 900 * m * r),
                (y.x += y.vx * m),
                (y.y += y.vy * m),
                y.tr.push([y.x, y.y]),
                y.tr.length > 9 && y.tr.shift());
              let J = Math.atan2(y.vy, y.vx);
              (f.save(),
                (f.globalAlpha = c),
                f.beginPath(),
                y.tr.forEach((I, ht) =>
                  ht ? f.lineTo(I[0], I[1]) : f.moveTo(I[0], I[1]),
                ),
                (f.strokeStyle = y.c
                  ? "rgba(255,190,60,.35)"
                  : "rgba(190,255,90,.35)"),
                (f.lineWidth = y.sz * 0.6),
                f.stroke(),
                (f.globalCompositeOperation = "lighter"),
                M(
                  f,
                  it(y.c ? [255, 180, 50] : [180, 255, 70]),
                  y.x,
                  y.y,
                  y.sz * 9,
                  0.8,
                ),
                (f.globalCompositeOperation = "source-over"),
                f.translate(y.x, y.y),
                f.rotate(J));
              let K = Math.abs(Math.sin(h * 65 + y.ph));
              ((f.fillStyle = "rgba(235,255,230,.55)"),
                (f.strokeStyle = "rgba(255,255,255,.7)"),
                (f.lineWidth = 0.5 * r));
              for (let I of [-1, 1])
                (f.beginPath(),
                  f.ellipse(
                    -y.sz * 0.2,
                    I * y.sz * 0.7 * (0.3 + K),
                    y.sz * 1.7,
                    y.sz * (0.35 + 0.55 * K),
                    I * -0.5,
                    0,
                    t,
                  ),
                  f.fill(),
                  f.stroke());
              ((f.fillStyle = y.c ? "#4a2a05" : "#1d3a08"),
                f.beginPath(),
                f.ellipse(0, 0, y.sz * 1.15, y.sz * 0.6, 0, 0, t),
                f.fill(),
                (f.fillStyle = y.c ? "#ffc03a" : "#c8ff50"),
                f.beginPath(),
                f.arc(y.sz * 0.7, 0, y.sz * 0.45, 0, t),
                f.fill(),
                f.restore());
            }
            (i.rnd() < 0.9 &&
              h < 1.3 &&
              G.push(
                ct(
                  O + g * (-0.2 + i.rnd() * 1.4),
                  T + S * i.rnd(),
                  (i.rnd() - 0.5) * 20 * r,
                  -(8 + i.rnd() * 20) * r,
                  2,
                  (1.5 + i.rnd() * 2) * r,
                ),
              ),
              at(G, m),
              f.save(),
              (f.globalCompositeOperation = "lighter"));
            for (let y of G)
              M(
                f,
                it([230, 255, 120]),
                y.x,
                y.y,
                y.s * 5,
                Math.sin((y.age / y.life) * Math.PI) *
                  0.6 *
                  (0.6 + 0.4 * Math.sin(y.age * 9)),
              );
            f.restore();
          },
        },
        {
          z: "face",
          draw: (f, h) => {
            let m = (h - 0.12) * g * 1.5,
              c = g * 0.35,
              s = S * 0.45;
            if (m < 0) return;
            let v = 1 - e(1.2, 1.6, h);
            f.lineWidth = 1.4 * r;
            for (let y = -1; y < S / ot + 2; y++)
              for (let z = -1; z < g / tt + 2; z++) {
                let b = z * tt * 1,
                  D = y * ot + (z % 2 ? ot / 2 : 0),
                  Q = Math.hypot(b - c, D - s),
                  V = m - Q;
                if (V < 0) continue;
                let lt =
                    (V < 90 * r
                      ? 1
                      : Math.max(0, 1 - (V - 90 * r) / (g * 0.5))) * v,
                  J = V < 90 * r ? 0.35 : 0.08;
                f.beginPath();
                for (let K = 0; K < 6; K++) {
                  let I = (K / 6) * t;
                  f.lineTo(
                    b + Math.cos(I) * Z * 0.93,
                    D + Math.sin(I) * Z * 0.93,
                  );
                }
                (f.closePath(),
                  (f.fillStyle = `rgba(255,190,40,${J * lt})`),
                  f.fill(),
                  (f.strokeStyle = `rgba(215,255,90,${0.8 * lt})`),
                  f.stroke());
              }
          },
        },
      ];
    },
    Wd = _([
      [0, [0, 0, 0, 0]],
      [0.1, [70, 30, 150, 70]],
      [0.3, [120, 70, 230, 150]],
      [0.55, [160, 140, 255, 205]],
      [0.8, [215, 205, 255, 238]],
      [1, [255, 255, 255, 255]],
    ]),
    $d = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = Math.max(3, Math.round(3.5 * r)),
        R = new Y(C, w, N, (0.3 * S) / N, Wd, 0.5, 0),
        G = 0,
        j = [],
        Z = Array.from({ length: 8 }, (L, k) => ({
          t0: 0.08 + k * 0.1,
          x: O + g * (0.05 + i.rnd() * 0.9),
          v: (110 + i.rnd() * 90) * r,
          ph: i.rnd() * 6,
          sz: (k % 3 === 0 ? 30 : 16) * r,
          face: k % 3 === 0,
          tr: [],
        }));
      return [
        {
          z: "back",
          draw: (L, k) => {
            let f = F(k, 0, 0.3, 1.05, 1.6),
              h = L.createRadialGradient(
                O + g / 2,
                T + S / 2,
                g * 0.2,
                O + g / 2,
                T + S / 2,
                g * 1.2,
              );
            (h.addColorStop(0, `rgba(120,80,230,${0.45 * f})`),
              h.addColorStop(1, "rgba(40,20,110,0)"),
              (L.fillStyle = h),
              L.fillRect(0, 0, C, w));
          },
        },
        {
          z: "front",
          draw: (L, k, f) => {
            let h = i.sil(k),
              m = F(k, 0.03, 0.3, 1, 1.55);
            for (G += f; G > 1 / 30;) {
              G -= 1 / 30;
              for (let c = h.x0; c <= h.x1; c += N)
                R.add(c, h.y1 - 2, m * (0.5 + i.rnd() * 0.4));
              for (let c = h.y0 + S * 0.4; c <= h.y1; c += N)
                (R.add(h.x0 + 1, c, m * 0.55 * i.rnd()),
                  R.add(h.x1 - 1, c, m * 0.55 * i.rnd()));
              (R.step(k, i.rnd),
                R.clear(h.x0 + N * 5, h.y0, h.x1 - N * 5, h.y1 - N * 2));
            }
            (L.save(),
              (L.globalCompositeOperation = "lighter"),
              R.draw(L, 0.45, 6 * r),
              L.restore(),
              R.draw(L, 0.9),
              k > 0.1 &&
                k < 1.2 &&
                i.rnd() < 0.6 &&
                j.push(
                  ct(
                    a(h.x0 - 40 * r, h.x1 + 40 * r, i.rnd()),
                    h.y1 + 6 * r,
                    (i.rnd() - 0.5) * 50 * r,
                    -(6 + i.rnd() * 16) * r,
                    2.2,
                    (40 + i.rnd() * 40) * r,
                    { r: i.rnd() * 6 },
                  ),
                ),
              at(j, f, 0, 0.4));
            for (let c of j)
              M(
                L,
                x([170, 160, 230], 12),
                c.x,
                c.y,
                c.s * (1 + c.age * 0.6),
                Math.sin((c.age / c.life) * Math.PI) * 0.4 * m,
                c.r,
              );
            for (let c of Z) {
              let s = k - c.t0;
              if (s < 0 || s > 1.3) continue;
              let v = c.x + Math.sin(s * 3 + c.ph) * 34 * r,
                y = T + S * 1.1 - c.v * s;
              (c.tr.push([v, y]), c.tr.length > 26 && c.tr.shift());
              let z = Math.min(1, s * 5, (1.3 - s) * 3) * m;
              (L.save(), (L.lineCap = "round"));
              for (let b = 1; b < c.tr.length; b++) {
                let D = b / c.tr.length;
                ((L.strokeStyle = `rgba(175,160,255,${D * 0.55 * z})`),
                  (L.lineWidth = c.sz * D * 1.4),
                  (L.shadowColor = "#8a6bff"),
                  (L.shadowBlur = 10 * r),
                  L.beginPath(),
                  L.moveTo(c.tr[b - 1][0], c.tr[b - 1][1]),
                  L.lineTo(c.tr[b][0], c.tr[b][1]),
                  L.stroke());
              }
              (L.restore(),
                L.save(),
                (L.globalCompositeOperation = "lighter"),
                M(L, it([150, 120, 255]), v, y, c.sz * 4.2, 0.9 * z),
                L.restore(),
                L.save(),
                (L.globalAlpha = z),
                (L.fillStyle = "rgba(240,235,255,.92)"),
                L.beginPath(),
                L.ellipse(v, y, c.sz * 0.9, c.sz * 1.1, 0, 0, t),
                L.fill(),
                c.face &&
                  ((L.fillStyle = "rgba(25,5,60,.95)"),
                  L.beginPath(),
                  L.ellipse(
                    v - c.sz * 0.34,
                    y - c.sz * 0.15,
                    c.sz * 0.2,
                    c.sz * 0.3,
                    0,
                    0,
                    t,
                  ),
                  L.ellipse(
                    v + c.sz * 0.34,
                    y - c.sz * 0.15,
                    c.sz * 0.2,
                    c.sz * 0.3,
                    0,
                    0,
                    t,
                  ),
                  L.fill(),
                  L.beginPath(),
                  L.ellipse(
                    v,
                    y + c.sz * 0.45,
                    c.sz * 0.22,
                    c.sz * 0.3 * (0.6 + 0.4 * Math.sin(s * 6)),
                    0,
                    0,
                    t,
                  ),
                  L.fill()),
                L.restore());
            }
          },
        },
        {
          z: "face",
          draw: (L, k) => {
            let f = F(k, 0.05, 0.4, 1, 1.55),
              h = 0.75 + 0.25 * Math.sin(k * 23) * Math.sin(k * 7),
              m = L.createRadialGradient(
                g / 2,
                S / 2,
                g * 0.15,
                g / 2,
                S / 2,
                g * 0.85,
              );
            (m.addColorStop(0, "rgba(40,10,90,0)"),
              m.addColorStop(1, `rgba(30,5,70,${0.78 * f * h})`),
              (L.fillStyle = m),
              L.fillRect(0, 0, g, S),
              (L.fillStyle = `rgba(210,200,255,${0.07 * f})`));
            for (let s = (k * 40 * r) % (4 * r); s < S; s += 4 * r)
              L.fillRect(0, s, g, 1.2 * r);
            (L.save(),
              (L.strokeStyle = `rgba(190,170,255,${0.8 * f * h})`),
              (L.lineWidth = 3 * r),
              (L.shadowColor = "#9a7bff"),
              (L.shadowBlur = 14 * r),
              L.strokeRect(2 * r, 2 * r, g - 4 * r, S - 4 * r),
              L.restore(),
              (Math.sin(k * 40) > 0.96 || !1) &&
                ((L.fillStyle = "rgba(255,255,255,.18)"),
                L.fillRect(0, (k * 977) % S, g, 14 * r)));
          },
        },
      ];
    },
    Fd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = 150,
        j = [],
        Z = !1,
        tt = (c, s) => {
          let v = 0.4 + c * 3.4 - s * 0.092,
            y = g * (0.66 + 0.05 * Math.sin(s * 0.2));
          return {
            x: N + Math.cos(v) * y,
            y: R + S * 0.62 * Math.sin(c * 1.9 + 0.6 - s * 0.036),
            d: Math.sin(v),
            r: r * a(15, 2.6, Math.pow(s / G, 0.75)),
            i: s,
          };
        },
        ot = (c) =>
          c < 0.5
            ? [a(110, 150, c * 2), a(235, 90, c * 2), a(255, 255, c * 2)]
            : [
                a(150, 60, (c - 0.5) * 2),
                a(90, 30, (c - 0.5) * 2),
                a(255, 160, (c - 0.5) * 2),
              ],
        U = (c, s, v, y) => {
          let z = [];
          for (let b = G - 1; b >= 0; b--) z.push(tt(s, b));
          for (let b of z) {
            if (b.d < 0 !== v) continue;
            let D = b.i / G,
              Q = ot(D),
              V = 0.7 + 0.3 * b.d;
            (c.save(),
              (c.globalAlpha = y * (v ? 0.8 : 1)),
              c.save(),
              (c.globalCompositeOperation = "lighter"),
              M(c, it(Q), b.x, b.y, b.r * 3.2, 0.22),
              c.restore());
            let lt = c.createRadialGradient(
              b.x - b.r * 0.35,
              b.y - b.r * 0.4,
              0,
              b.x,
              b.y,
              b.r,
            );
            if (
              (lt.addColorStop(
                0,
                `rgb(${Math.min(255, Q[0] + 90)},${Math.min(255, Q[1] + 90)},255)`,
              ),
              lt.addColorStop(
                0.45,
                `rgb(${(Q[0] * V) | 0},${(Q[1] * V) | 0},${(Q[2] * V) | 0})`,
              ),
              lt.addColorStop(
                1,
                `rgb(${(Q[0] * 0.28) | 0},${(Q[1] * 0.2) | 0},${(Q[2] * 0.5) | 0})`,
              ),
              (c.fillStyle = lt),
              (c.strokeStyle = "rgba(20,0,60,.55)"),
              (c.lineWidth = 0.8 * r),
              c.beginPath(),
              c.arc(b.x, b.y, b.r, 0, t),
              c.fill(),
              c.stroke(),
              (c.strokeStyle = "rgba(255,230,150,.6)"),
              (c.lineWidth = Math.max(0.5, b.r * 0.12)),
              c.beginPath(),
              c.arc(b.x, b.y, b.r * 0.62, Math.PI * 1.1, Math.PI * 1.9),
              c.stroke(),
              b.i === 0)
            ) {
              let J = tt(s, 0),
                K = tt(s, 1),
                I = Math.atan2(J.y - K.y, J.x - K.x);
              (c.translate(J.x, J.y),
                c.rotate(I),
                (c.fillStyle = "#fff0c0"),
                c.beginPath(),
                c.moveTo(-J.r * 0.2, -J.r * 0.7),
                c.lineTo(-J.r * 2.1, -J.r * 1.5),
                c.lineTo(-J.r * 0.9, -J.r * 0.1),
                c.fill(),
                c.beginPath(),
                c.moveTo(-J.r * 0.2, J.r * 0.7),
                c.lineTo(-J.r * 2.1, J.r * 1.5),
                c.lineTo(-J.r * 0.9, J.r * 0.1),
                c.fill(),
                (c.fillStyle = "#ff3a3a"),
                (c.shadowColor = "#ff7a3a"),
                (c.shadowBlur = 8 * r),
                c.beginPath(),
                c.ellipse(
                  J.r * 0.25,
                  -J.r * 0.25,
                  J.r * 0.3,
                  J.r * 0.18,
                  -0.4,
                  0,
                  t,
                ),
                c.fill());
            }
            c.restore();
          }
        },
        L = {
          z: "front",
          draw: (c, s, v) => {
            let y = F(s, 0.03, 0.25, 1.15, 1.6);
            U(c, s, !1, y);
            let z = tt(s, 0);
            if (y > 0.2 && i.rnd() < 0.9)
              for (let D = 0; D < 2; D++)
                j.push(
                  ct(
                    z.x,
                    z.y,
                    (i.rnd() - 0.5) * 120 * r,
                    -(20 + i.rnd() * 90) * r,
                    0.8,
                    (1.5 + i.rnd() * 2) * r,
                  ),
                );
            (at(j, v, -60 * r, 0.5),
              c.save(),
              (c.globalCompositeOperation = "lighter"));
            for (let D of j)
              M(c, it([255, 170, 80]), D.x, D.y, D.s * 5, 1 - D.age / D.life);
            (c.restore(), !Z && s > 0.35 && ((Z = !0), i.shake(4 * r)));
            let b = (s - 0.35) / 0.8;
            b > 0 &&
              b < 1 &&
              (c.save(),
              (c.globalCompositeOperation = "lighter"),
              (c.lineWidth = (7 - b * 6) * r),
              (c.strokeStyle = `rgba(190,130,255,${1 - b})`),
              (c.shadowColor = "#a05bff"),
              (c.shadowBlur = 20 * r),
              c.beginPath(),
              c.ellipse(N, R, g * (0.3 + b * 1.25), S * (0.3 + b * 1), 0, 0, t),
              c.stroke(),
              c.restore());
          },
        },
        k = {
          z: "back",
          draw: (c, s) => {
            let v = F(s, 0.03, 0.25, 1.15, 1.6);
            (c.save(),
              (c.globalCompositeOperation = "lighter"),
              M(c, it([140, 80, 255]), N, R, g * 2.2, 0.5 * v),
              M(c, it([255, 190, 90]), N, R, g * 1.2, 0.22 * v),
              c.restore(),
              U(c, s, !0, v));
          },
        },
        f = null,
        h = null;
      return [
        k,
        L,
        {
          z: "face",
          draw: (c, s) => {
            let v = F(s, 0.05, 0.3, 1.1, 1.6);
            if (v <= 0) return;
            if (!f) {
              let Q = 13 * r;
              f = ut(Math.ceil(g), Math.ceil(S));
              let V = f.getContext("2d");
              ((V.strokeStyle = "#fff"), (V.lineWidth = 1.3 * r));
              for (let lt = 0; lt < S / (Q * 0.6) + 2; lt++)
                for (let J = -1; J < g / (Q * 2) + 2; J++) {
                  let K = J * Q * 2 + (lt % 2 ? Q : 0),
                    I = lt * Q * 0.6;
                  (V.beginPath(),
                    V.arc(K, I, Q, 0.15 * Math.PI, 0.85 * Math.PI),
                    V.stroke());
                }
              h = ut(Math.ceil(g), Math.ceil(S));
            }
            let y = h.getContext("2d");
            (y.clearRect(0, 0, g, S),
              (y.globalCompositeOperation = "source-over"),
              y.drawImage(f, 0, 0),
              (y.globalCompositeOperation = "source-in"));
            let z = a(-g * 0.4, g * 1.4, l((s - 0.1) / 0.9)),
              b = y.createLinearGradient(
                z - g * 0.45,
                S * 0.1,
                z + g * 0.45,
                S * 0.9,
              );
            (b.addColorStop(0, "rgba(255,200,90,0)"),
              b.addColorStop(0.5, "rgba(255,220,130,1)"),
              b.addColorStop(1, "rgba(160,90,255,0)"),
              (y.fillStyle = b),
              y.fillRect(0, 0, g, S),
              (y.globalCompositeOperation = "source-over"),
              (c.globalAlpha = v),
              c.drawImage(h, 0, 0, g, S));
            let D = c.createLinearGradient(
              z - g * 0.3,
              0,
              z + g * 0.3,
              S * 0.6,
            );
            (D.addColorStop(0, "rgba(255,210,120,0)"),
              D.addColorStop(0.5, "rgba(255,225,150,.28)"),
              D.addColorStop(1, "rgba(255,210,120,0)"),
              (c.fillStyle = D),
              c.fillRect(0, 0, g, S),
              (c.globalAlpha = 1));
          },
        },
      ];
    },
    Pd = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = [],
        j = [],
        Z = Array.from({ length: 13 }, (f, h) => {
          let m = et((h + i.rnd() * 0.6) / 13, g, S);
          return {
            bx: O + m[0],
            by: T + m[1],
            nx: m[2],
            ny: m[3],
            t0: 0.04 + i.rnd() * 0.4,
            ph: i.rnd() * 6,
            len: g * (0.5 + i.rnd() * 0.5),
            curl: (i.rnd() - 0.5) * 1.6,
            w: (7 + i.rnd() * 6) * r,
          };
        }),
        tt = (f, h, m, c) => {
          let s = n((m - h.t0) / 0.5) * (1 - e(1.1, 1.55, m));
          if (s <= 0.01) return;
          let v = a(c.x0, c.x1, (h.bx - O) / g),
            y = h.by,
            z = Math.atan2(R - y, N - v),
            b = Math.atan2(h.ny, h.nx),
            D = a(b, z, 0.55) + h.curl,
            Q = [],
            V = 28;
          for (let K = 0; K <= V; K++) {
            let I = (K / V) * s,
              ht = I * h.len,
              Ut =
                D + Math.sin(I * 5 + m * 3 + h.ph) * 0.5 * I + h.curl * I * 1.4;
            Q.push([
              v + Math.cos(Ut) * ht * 0.6 + Math.cos(b) * ht * 0.4,
              y + Math.sin(Ut) * ht * 0.6 + Math.sin(b) * ht * 0.4,
            ]);
          }
          let lt = [],
            J = [];
          for (let K = 0; K < Q.length; K++) {
            let I = Q[Math.max(0, K - 1)],
              ht = Q[Math.min(Q.length - 1, K + 1)],
              Ut = ht[0] - I[0],
              Bl = ht[1] - I[1],
              wl = Math.hypot(Ut, Bl) || 1,
              Ml = h.w * (1 - K / Q.length) ** 0.9 * (0.6 + 0.4 * s);
            (lt.push([Q[K][0] - (Bl / wl) * Ml, Q[K][1] + (Ut / wl) * Ml]),
              J.push([Q[K][0] + (Bl / wl) * Ml, Q[K][1] - (Ut / wl) * Ml]));
          }
          for (let K of [0, 1]) {
            (f.save(),
              K
                ? (f.fillStyle = "rgba(6,0,14,.96)")
                : ((f.shadowColor = "#a040ff"),
                  (f.shadowBlur = 18 * r),
                  (f.fillStyle = "rgba(120,40,200,.8)")),
              f.beginPath(),
              lt.forEach((I, ht) =>
                ht ? f.lineTo(I[0], I[1]) : f.moveTo(I[0], I[1]),
              ));
            for (let I = J.length - 1; I >= 0; I--) f.lineTo(J[I][0], J[I][1]);
            (f.closePath(), K && f.translate(0, 0), f.fill(), f.restore());
          }
        },
        ot = {
          z: "front",
          draw: (f, h, m) => {
            let c = i.sil(h),
              s = F(h, 0.03, 0.3, 1.1, 1.6);
            (h < 1.1 &&
              i.rnd() < 0.9 &&
              G.push(
                ct(
                  N + (i.rnd() - 0.5) * g * 1.4,
                  R + (i.rnd() - 0.5) * S * 1.2,
                  (i.rnd() - 0.5) * 20 * r,
                  -(10 + i.rnd() * 20) * r,
                  1.8,
                  (40 + i.rnd() * 60) * r,
                  { r: i.rnd() * 6 },
                ),
              ),
              at(G, m, 0, 0.3));
            for (let y of G)
              M(
                f,
                x([20, 4, 40], 13),
                y.x,
                y.y,
                y.s * (1 + y.age * 0.6),
                Math.sin((y.age / y.life) * Math.PI) * 0.42 * s,
                y.r,
              );
            for (let y of Z) tt(f, y, h, c);
            if (h < 1 && i.rnd() < 1.2) {
              let y = i.rnd() * t,
                z = g * 1;
              j.push(
                ct(
                  N + Math.cos(y) * z,
                  R + Math.sin(y) * z * 1.1,
                  0,
                  0,
                  0.9,
                  (2 + i.rnd() * 2.5) * r,
                  { r: y },
                ),
              );
            }
            for (let y of j) {
              let z = N - y.x,
                b = R - y.y,
                D = Math.hypot(z, b) + 1;
              ((y.vx += (z / D) * 900 * r * m),
                (y.vy += (b / D) * 900 * r * m));
            }
            (at(j, m, 0, 1.4),
              f.save(),
              (f.globalCompositeOperation = "lighter"));
            for (let y of j)
              M(f, it([190, 80, 255]), y.x, y.y, y.s * 5, 1 - y.age / y.life);
            f.restore();
            let v = F(h, 0.42, 0.55, 0.95, 1.1);
            if (v > 0) {
              let y = Math.sin(h * 9) > 0.93 ? 0.15 : 1;
              for (let z of [-1, 1]) {
                let b = N + z * g * 0.16,
                  D = T - S * 0.07;
                (f.save(),
                  (f.globalCompositeOperation = "lighter"),
                  M(f, it([255, 30, 90]), b, D, g * 0.2, 0.8 * v),
                  f.restore(),
                  f.save(),
                  f.translate(b, D),
                  f.rotate(z * -0.35),
                  f.scale(1, y),
                  (f.fillStyle = `rgba(255,70,120,${v})`),
                  (f.shadowColor = "#ff2060"),
                  (f.shadowBlur = 16 * r),
                  f.beginPath(),
                  f.moveTo(-14 * r, 0),
                  f.quadraticCurveTo(0, -9 * r, 14 * r, 0),
                  f.quadraticCurveTo(0, 5 * r, -14 * r, 0),
                  f.fill(),
                  (f.fillStyle = "#210010"),
                  f.beginPath(),
                  f.ellipse(1 * r, 0, 2 * r, 4 * r, 0, 0, t),
                  f.fill(),
                  f.restore());
              }
            }
          },
        },
        U = {
          z: "back",
          draw: (f, h) => {
            let m = F(h, 0, 0.3, 1.1, 1.6),
              c = f.createRadialGradient(N, R, g * 0.2, N, R, g * 1.25);
            (c.addColorStop(0, `rgba(10,0,25,${0.75 * m})`),
              c.addColorStop(0.6, `rgba(60,10,110,${0.3 * m})`),
              c.addColorStop(1, "rgba(60,10,110,0)"),
              (f.fillStyle = c),
              f.fillRect(0, 0, C, w));
          },
        },
        L = Array.from({ length: 46 }, (f, h) => ({
          u: h / 46,
          r: (0.17 + i.rnd() * 0.17) * g,
          o: i.rnd() * 6,
        }));
      return [
        U,
        ot,
        {
          z: "face",
          draw: (f, h) => {
            let m = F(h, 0.06, 0.45, 1, 1.55);
            for (let c of L) {
              let s = et(c.u, g, S),
                v = 0.25 + 0.25 * Math.sin(h * 2 + c.o),
                y = a(s[0], g / 2, v * m),
                z = a(s[1], S / 2, v * m),
                b = c.r * (0.7 + 0.5 * m),
                D = f.createRadialGradient(y, z, 0, y, z, b);
              (D.addColorStop(0, `rgba(4,0,10,${0.8 * m})`),
                D.addColorStop(0.55, `rgba(14,0,30,${0.5 * m})`),
                D.addColorStop(1, "rgba(14,0,30,0)"),
                (f.fillStyle = D),
                f.fillRect(y - b, z - b, b * 2, b * 2));
            }
            (f.save(),
              (f.strokeStyle = `rgba(190,70,255,${0.55 * m})`),
              (f.lineWidth = 2 * r),
              (f.shadowColor = "#b040ff"),
              (f.shadowBlur = 10 * r),
              f.strokeRect(1 * r, 1 * r, g - 2 * r, S - 2 * r),
              f.restore());
          },
        },
      ];
    },
    Id = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = T + S + S * 0.04,
        j = [],
        Z = !1,
        tt = (f, h, m, c, s, v, y) => {
          (f.save(),
            f.translate(h, m),
            f.rotate(v),
            (f.globalAlpha = y),
            f.beginPath());
          for (let b = 0; b < s * 4; b++) {
            let D = (b / (s * 4)) * t,
              Q = b % 4 < 2 ? c : c * 0.84;
            f.lineTo(Math.cos(D) * Q, Math.sin(D) * Q);
          }
          (f.closePath(), f.moveTo(c * 0.3, 0), f.arc(0, 0, c * 0.3, 0, t, !0));
          let z = f.createLinearGradient(-c, -c, c, c);
          (z.addColorStop(0, "#f4f7fb"),
            z.addColorStop(0.35, "#8e98a6"),
            z.addColorStop(0.6, "#e0e6ee"),
            z.addColorStop(1, "#4d5662"),
            (f.fillStyle = z),
            (f.shadowColor = "rgba(0,0,0,.5)"),
            (f.shadowBlur = 8 * r),
            f.fill("evenodd"),
            (f.shadowColor = "transparent"),
            (f.strokeStyle = "rgba(255,255,255,.8)"),
            (f.lineWidth = 1.4 * r),
            f.stroke(),
            (f.strokeStyle = "rgba(40,48,60,.7)"),
            (f.lineWidth = 2 * r),
            f.beginPath(),
            f.arc(0, 0, c * 0.62, 0, t),
            f.stroke(),
            f.restore());
        },
        ot = {
          z: "back",
          draw: (f, h) => {
            let m = F(h, 0.02, 0.22, 1.1, 1.6);
            (tt(f, O - g * 0.05, T + S * 0.82, g * 0.38, 12, h * 1.1, m),
              tt(
                f,
                O + g * 1.06,
                T + S * 0.12,
                g * 0.3,
                10,
                -h * 1.32 + 0.2,
                m,
              ),
              f.save(),
              (f.globalCompositeOperation = "lighter"),
              M(f, it([170, 200, 255]), N, R, g * 1.9, 0.28 * m),
              f.restore());
          },
        },
        U = {
          z: "front",
          draw: (f, h, m) => {
            let c = i.sil(h);
            if (h > 0.2 && h < 1)
              for (let v = 0; v < 5; v++) {
                let y = i.rnd(),
                  z = y < 0.35 ? c.x0 : y < 0.7 ? c.x1 : a(c.x0, c.x1, i.rnd()),
                  b = y < 0.7 ? a(c.y0 + S * 0.5, c.y1, i.rnd()) : c.y1,
                  D = z <= c.cx ? -1 : 1,
                  Q = -Math.PI * (0.15 + i.rnd() * 0.55),
                  V = (180 + i.rnd() * 520) * r;
                j.push(
                  ct(
                    z,
                    b,
                    Math.cos(Q) * V * (y >= 0.7 ? (i.rnd() < 0.5 ? -1 : 1) : D),
                    Math.sin(Q) * V,
                    0.7 + i.rnd() * 0.7,
                    1.4 + i.rnd() * 1.6,
                    { k: 0 },
                  ),
                );
              }
            at(j, m, 1500 * r, 0.25);
            for (let v of j)
              v.y > G &&
                v.vy > 0 &&
                ((v.y = G), (v.vy *= -0.42), (v.vx *= 0.8));
            (tn(f, j, [255, 175, 70], r, 0.05),
              !Z && h > 0.3 && ((Z = !0), i.shake(4 * r)));
            let s = (h - 0.3) / 0.6;
            if (s > 0 && s < 1)
              for (let [v, y] of [
                [0, 1],
                [0.12, 0.5],
              ])
                (f.save(),
                  (f.lineWidth = (5 - s * 4) * r),
                  (f.strokeStyle = `rgba(225,235,250,${(1 - s) * y})`),
                  (f.shadowColor = "#bcd4ff"),
                  (f.shadowBlur = 14 * r),
                  f.beginPath(),
                  f.ellipse(
                    N,
                    R,
                    g * (0.4 + (s - v) * 1.1),
                    S * (0.4 + (s - v) * 0.95),
                    0,
                    0,
                    t,
                  ),
                  f.stroke(),
                  f.restore());
            for (let v = 0; v < 6; v++) {
              let y = (h * 2 + v * 0.4) % 1;
              if (y > 0.3 || h < 0.2 || h > 1.2) continue;
              let z = et(v * 0.17 + 0.05, g, S);
              fe(
                f,
                c.x0 + (z[0] / g) * (c.x1 - c.x0),
                T + z[1],
                16 * r * Math.sin((y / 0.3) * Math.PI),
                1,
                [230, 240, 255],
                0.6,
              );
            }
          },
        },
        L = Array.from({ length: 90 }, () => ({
          y: i.rnd(),
          a: 0.04 + i.rnd() * 0.12,
          w: i.rnd() < 0.5 ? 1 : 0,
          l: 0.3 + i.rnd() * 0.7,
          x: i.rnd() * 0.4,
        }));
      return [
        ot,
        U,
        {
          z: "face",
          draw: (f, h) => {
            let m = F(h, 0.04, 0.25, 1.1, 1.6);
            for (let c of L)
              ((f.fillStyle = c.w
                ? `rgba(255,255,255,${c.a * m * 1.6})`
                : `rgba(10,14,22,${c.a * m})`),
                f.fillRect(c.x * g, c.y * S, c.l * g, 1 * r));
            for (let [c, s, v] of [
              [0.95, 0.07, 0.95],
              [0.65, 0.16, 0.5],
            ]) {
              let y = a(-g * 0.5, g * 1.6, l((h * c - 0.02) / 0.85)),
                z = f.createLinearGradient(y - g * s, 0, y + g * s, S * 0.4);
              (z.addColorStop(0, "rgba(255,255,255,0)"),
                z.addColorStop(0.46, "rgba(255,255,255,0)"),
                z.addColorStop(0.5, `rgba(255,255,255,${v})`),
                z.addColorStop(0.54, "rgba(190,210,235,.3)"),
                z.addColorStop(1, "rgba(255,255,255,0)"),
                (f.globalAlpha = m),
                (f.fillStyle = z),
                f.fillRect(0, 0, g, S),
                (f.globalAlpha = 1));
            }
            (f.save(),
              (f.strokeStyle = `rgba(240,245,255,${0.7 * m})`),
              (f.lineWidth = 2.4 * r),
              f.strokeRect(1.5 * r, 1.5 * r, g - 3 * r, S - 3 * r),
              f.restore());
          },
        },
      ];
    },
    t2 = (i) => {
      let { W: C, H: w, OX: O, OY: T, CW: g, CH: S, u: r } = i,
        N = O + g / 2,
        R = T + S / 2,
        G = [],
        j = [
          [255, 150, 215],
          [140, 225, 255],
          [200, 160, 255],
          [255, 235, 150],
          [170, 255, 215],
        ],
        Z = (k, f, h, m, c, s, v, y) => {
          (k.save(),
            k.translate(f, h),
            k.scale(m * c * s, c),
            k.rotate(y ? 0.5 : -0.35),
            (k.globalAlpha = v));
          let z = S * (y ? 0.34 : 0.5);
          (k.beginPath(),
            k.moveTo(0, 0),
            k.bezierCurveTo(
              z * 0.5,
              -z * 0.7,
              z * 1.25,
              -z * 0.6,
              z * 1.1,
              -z * 0.1,
            ),
            k.bezierCurveTo(z * 1, z * 0.35, z * 0.4, z * 0.35, 0, 0));
          let b = k.createLinearGradient(0, 0, z * 1.1, -z * 0.3);
          (b.addColorStop(0, "rgba(255,170,225,.75)"),
            b.addColorStop(0.4, "rgba(190,170,255,.55)"),
            b.addColorStop(0.75, "rgba(150,230,255,.5)"),
            b.addColorStop(1, "rgba(255,255,255,.35)"),
            (k.fillStyle = b),
            (k.shadowColor = "rgba(255,170,240,.9)"),
            (k.shadowBlur = 18 * r),
            k.fill(),
            (k.shadowColor = "transparent"),
            (k.strokeStyle = "rgba(255,255,255,.85)"),
            (k.lineWidth = 1.6 * r),
            k.stroke(),
            (k.lineWidth = 0.9 * r),
            (k.strokeStyle = "rgba(255,255,255,.5)"));
          for (let D = 0; D < 6; D++)
            (k.beginPath(),
              k.moveTo(0, 0),
              k.quadraticCurveTo(
                z * 0.5,
                -z * (0.55 - D * 0.12),
                z * (1.05 - D * 0.04),
                -z * (0.3 - D * 0.07),
              ),
              k.stroke());
          k.restore();
        },
        tt = {
          z: "back",
          draw: (k, f) => {
            let h = i.sil(f),
              m = F(f, 0.04, 0.3, 1.15, 1.6),
              c =
                0.28 +
                0.72 * Math.abs(Math.sin(f * 7.5)) * (1 - 0.5 * e(0.9, 1.5, f));
            (k.save(),
              (k.globalCompositeOperation = "lighter"),
              M(k, it([255, 150, 220]), N - g * 0.35, R, g * 1.6, 0.35 * m),
              M(
                k,
                it([140, 220, 255]),
                N + g * 0.35,
                R + S * 0.1,
                g * 1.6,
                0.3 * m,
              ),
              k.restore());
            for (let s of [-1, 1]) {
              let v = s < 0 ? h.x0 + 6 * r : h.x1 - 6 * r;
              (Z(k, v, R - S * 0.12, s, 1, c, 0.9 * m, !1),
                Z(k, v, R + S * 0.12, s, 1, c * 0.95, 0.85 * m, !0));
            }
          },
        },
        ot = {
          z: "front",
          draw: (k, f, h) => {
            let m = i.sil(f),
              c = F(f, 0.03, 0.2, 1.2, 1.6);
            if (f < 1.2)
              for (let s = 0; s < 4; s++) {
                let v = i.rnd() < 0.5 ? m.x0 : m.x1,
                  y = -Math.PI / 2 + (i.rnd() - 0.5) * 1.6,
                  z = (90 + i.rnd() * 260) * r;
                G.push(
                  ct(
                    i.rnd() < 0.6 ? v : a(m.x0, m.x1, i.rnd()),
                    i.rnd() < 0.6 ? T + i.rnd() * S * 0.5 : T,
                    Math.cos(y) * z,
                    Math.sin(y) * z,
                    1 + i.rnd() * 0.9,
                    (4 + i.rnd() * 8) * r,
                    { k: (i.rnd() * 5) | 0, w: i.rnd() * 6 },
                  ),
                );
                for (let b = 0; b < 2; b++) {
                  let D = f * 4.2 + b * Math.PI,
                    Q = (f * 0.9) % 1;
                  G.push(
                    ct(
                      N + Math.cos(D) * g * (0.7 - 0.2 * Q),
                      R + Math.sin(D * 0.8) * S * 0.5,
                      0,
                      12 * r,
                      0.7,
                      (3 + i.rnd() * 4) * r,
                      { k: (i.rnd() * 5) | 0, w: i.rnd() * 6 },
                    ),
                  );
                }
              }
            at(G, h, 90 * r, 0.9);
            for (let s of G) {
              let v = Math.sin((s.age / s.life) * Math.PI) * c,
                y = 0.5 + 0.5 * Math.sin(s.age * 18 + s.w);
              (k.save(),
                (k.globalCompositeOperation = "lighter"),
                M(k, it(j[s.k]), s.x, s.y, s.s * 3.4, v * 0.6),
                k.restore(),
                fe(
                  k,
                  s.x,
                  s.y,
                  s.s * (0.6 + 0.6 * y),
                  v * y,
                  j[s.k],
                  s.age * 2,
                ));
            }
          },
        },
        U = Array.from({ length: 70 }, () => ({
          x: i.rnd() * g,
          y: i.rnd() * S,
          ph: i.rnd() * 6,
          s: (3 + i.rnd() * 6) * r,
          k: (i.rnd() * 5) | 0,
        }));
      return [
        tt,
        ot,
        {
          z: "face",
          draw: (k, f) => {
            let h = F(f, 0.04, 0.3, 1.1, 1.6),
              m = k.createLinearGradient(0, 0, g, S);
            (m.addColorStop(0, `rgba(255,170,225,${0.3 * h})`),
              m.addColorStop(0.5, `rgba(190,170,255,${0.18 * h})`),
              m.addColorStop(1, `rgba(140,230,255,${0.3 * h})`),
              (k.fillStyle = m),
              k.fillRect(0, 0, g, S));
            for (let c of U) {
              let s = Math.pow(Math.max(0, Math.sin(f * 6 + c.ph)), 6);
              s > 0.05 && fe(k, c.x, c.y, c.s * s * 1.5, s * h, j[c.k], c.ph);
            }
          },
        },
      ];
    },
    l2 = (i) => {
      let C = (i * 88) / 63,
        w = 0.36 * i,
        O = 0.42 * C,
        T = 0.3 * C;
      return { CW: i, CH: C, OX: w, OY: O, W: i + 2 * w, H: C + O + T };
    };
  function a2(i, C, w) {
    let O = (T) => {
      let g = l(T / e2);
      return g * g * (3 - 2 * g);
    };
    return {
      ...i,
      rnd: o(C),
      u: i.CW / 320,
      shake: w,
      sil: (T) => {
        let g = O(T),
          S = Math.max(0.035, Math.abs(Math.cos(Math.PI * g))),
          r = (i.CW / 2) * S,
          N = i.OX + i.CW / 2;
        return {
          x0: N - r,
          x1: N + r,
          y0: i.OY,
          y1: i.OY + i.CH,
          cx: N,
          cy: i.OY + i.CH / 2,
          cos: S,
          p: g,
        };
      },
    };
  }
  let e2 = 0.7,
    n2 = 1.65;
  function u2(i, C, w, O) {
    let { dpr: T } = O,
      g = 0,
      S = a2(
        w,
        O.seed ?? (Math.random() * 1e9) | 0,
        (h) => (g = Math.max(g, h)),
      ),
      r = i(S),
      N = (h, m, c) => {
        ((h.width = Math.ceil(m * T)),
          (h.height = Math.ceil(c * T)),
          (h.style.width = m + "px"),
          (h.style.height = c + "px"));
        let s = h.getContext("2d");
        return (s.setTransform(T, 0, 0, T, 0, 0), s);
      };
    ((C.back.style.left = C.front.style.left = -w.OX + "px"),
      (C.back.style.top = C.front.style.top = -w.OY + "px"));
    let R = N(C.back, w.W, w.H),
      G = N(C.front, w.W, w.H);
    C.faces.forEach((h) => N(h, w.CW, w.CH));
    let j = document.createElement("canvas");
    ((j.width = Math.ceil(w.CW * T)), (j.height = Math.ceil(w.CH * T)));
    let Z = j.getContext("2d");
    Z.setTransform(T, 0, 0, T, 0, 0);
    let tt = 0,
      ot = 0,
      U = 0,
      L = !1,
      k = (h) => {
        if (L) return;
        let m = Math.min(0.04, ot ? (h - ot) / 1e3 : 1 / 60);
        ((ot = h),
          (tt += m),
          (g *= Math.exp(-m * 9)),
          R.clearRect(0, 0, w.W, w.H),
          G.clearRect(0, 0, w.W, w.H),
          Z.clearRect(0, 0, w.CW, w.CH));
        for (let c of r) {
          let s = c.z === "back" ? R : c.z === "front" ? G : Z;
          (s.save(), c.draw(s, tt, m), s.restore());
        }
        if (
          (C.faces.forEach((c) => {
            let s = c.getContext("2d");
            (s.setTransform(1, 0, 0, 1, 0, 0),
              s.clearRect(0, 0, c.width, c.height),
              s.drawImage(j, 0, 0));
          }),
          C.scene &&
            (C.scene.style.translate =
              g > 0.05
                ? `${((Math.random() - 0.5) * g).toFixed(2)}px ${((Math.random() - 0.5) * g).toFixed(2)}px`
                : ""),
          tt >= n2)
        ) {
          (f(), O.onDone?.());
          return;
        }
        U = requestAnimationFrame(k);
      },
      f = () => {
        ((L = !0),
          cancelAnimationFrame(U),
          C.scene && (C.scene.style.translate = ""));
      };
    return ((U = requestAnimationFrame(k)), f);
  }
  return {
    runFlipFx: u2,
    geoFor: l2,
    FLIP_FX: {
      fire: Rd,
      water: Bd,
      electric: kd,
      grass: Gd,
      ice: Yd,
      psychic: Xd,
      normal: Ld,
      fighting: Qd,
      poison: jd,
      ground: Zd,
      rock: Vd,
      flying: Kd,
      bug: Jd,
      ghost: $d,
      dragon: Fd,
      dark: Pd,
      steel: Id,
      fairy: t2,
    },
  };
})();

export const runFlipFx = engine.runFlipFx;
export const geoFor = engine.geoFor;
export const FLIP_FX = engine.FLIP_FX;
