import * as THREE from "three";
import type { ModelContext, ModelHandle } from "../types";

/*
 * MSRTC ordinary bus, the "Lal Pari": the red State Transport bus that links
 * Pewe to Chiplun and Guhagar, after the Tata-front bus the office knows.
 * Red, and only red, on the body, the roof, the carrier, the ladder and the
 * hubs. Black rubber round the windows, a black grille and bumpers. Eleven
 * sliding-window bays a side, a passenger door behind the front wheel, an
 * emergency door at the rear right, a tubular roof carrier the length of the
 * roof with its ladder at the back, big mirrors on stalks, a Marathi
 * destination board, and people inside: a driver and the passengers of a
 * half-full run.
 *
 * Local frame: origin at ground level under the centre of the footprint.
 * The FRONT faces +Z, so the bus's left (kerb side, passenger door) is +X.
 * group.userData.wheels holds the six wheel meshes; the engine spins them
 * about their local X axis. update() adds a slight body sway that follows
 * how fast the wheels are turning.
 */
// ---------------------------------------------------------------------------
// small toolkit
// ---------------------------------------------------------------------------

type Rand = () => number;
type V3 = [number, number, number];

function makeRand(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = Math.max(4, Math.round(w));
  c.height = Math.max(4, Math.round(h));
  const g = c.getContext("2d");
  if (!g) throw new Error("st-bus: 2D canvas unavailable");
  return [c, g];
}

/** Metre UVs projected along the dominant axis of each triangle. */
function boxUV(geo: THREE.BufferGeometry): void {
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i + 2 < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    const n = b.sub(a).cross(c.sub(a));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = i; k < i + 3; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
      let u: number, v: number;
      if (ay >= ax && ay >= az) { u = x; v = n.y > 0 ? -z : z; }
      else if (ax >= az) { u = n.x > 0 ? -z : z; v = y; }
      else { u = n.z > 0 ? x : -x; v = y; }
      uv[k * 2] = u;
      uv[k * 2 + 1] = v;
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/** UVs from a function of the (already transformed) vertex position. */
function mapUV(geo: THREE.BufferGeometry, f: (x: number, y: number, z: number) => [number, number]): void {
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const [u, v] = f(p.getX(i), p.getY(i), p.getZ(i));
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

class Batch {
  private parts = new Map<string, THREE.BufferGeometry[]>();

  add(key: string, geo: THREE.BufferGeometry, m?: THREE.Matrix4 | null, uvMode: "box" | "keep" = "box"): THREE.BufferGeometry {
    let g = geo;
    if (geo.index) {
      g = geo.toNonIndexed();
      geo.dispose();
    }
    if (m) g.applyMatrix4(m);
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    if (uvMode === "box") boxUV(g);
    else if (!g.getAttribute("uv")) {
      g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2));
    }
    const list = this.parts.get(key);
    if (list) list.push(g);
    else this.parts.set(key, [g]);
    return g;
  }

  build(group: THREE.Object3D, mats: Record<string, THREE.Material>, shadows: (key: string) => [boolean, boolean], out: THREE.BufferGeometry[]): void {
    for (const [key, list] of this.parts) {
      const mat = mats[key];
      if (!mat) throw new Error("st-bus: no material " + key);
      let n = 0;
      for (const g of list) n += g.getAttribute("position").count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      let o = 0;
      for (const g of list) {
        const c = g.getAttribute("position").count;
        pos.set((g.getAttribute("position") as THREE.BufferAttribute).array as Float32Array, o * 3);
        nor.set((g.getAttribute("normal") as THREE.BufferAttribute).array as Float32Array, o * 3);
        uv.set((g.getAttribute("uv") as THREE.BufferAttribute).array as Float32Array, o * 2);
        o += c;
        g.dispose();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = "st-bus-" + key;
      const [cast, recv] = shadows(key);
      mesh.castShadow = cast;
      mesh.receiveShadow = recv;
      group.add(mesh);
      out.push(geo);
    }
    this.parts.clear();
  }
}

function boxMM(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}

function rodGeo(a: V3, b: V3, r: number, seg: number): THREE.BufferGeometry {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const g = new THREE.CylinderGeometry(r, r, va.distanceTo(vb), seg, 1, false);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

// ---------------------------------------------------------------------------
// dimensions
// ---------------------------------------------------------------------------

const L = 11, W = 2.5;
const HW = W / 2, ZF = L / 2, ZR = -L / 2;
const Y0 = 0.42; // underside of the body
const YK = 0.58; // top of the dark skirt
const YRUB = 1.0; // rub rail seam
const YW0 = 1.72, YW1 = 2.58; // window band
const YSPLIT = 2.16; // the sliding half of each window starts here
const YS = 2.74; // top of the straight side
const RR = 0.21; // roof edge radius
const YT = YS + RR; // roof crown, 2.95 m
const YRAIL = 3.14; // luggage carrier rail
const FA = 3.3, RA = -2.4; // axle positions (z)
const WR = 0.5, AR = 0.6; // wheel radius, arch radius
const DOOR: [number, number] = [1.92, 2.68]; // passenger door, front-left, behind the front wheel
const EXIT: [number, number] = [-4.95, -4.2]; // emergency door, rear-right
const YFLOOR = 0.96; // cabin floor
const LIVERY_W = 22, LIVERY_H = 3.2; // metres covered by the side livery canvas

// window spans (z0, z1) per side
function windowSpans(): { left: [number, number][]; right: [number, number][] } {
  const pil = 0.12;
  const spanL = (z1: number, z0: number, n: number, out: [number, number][]) => {
    const pitch = (z1 - z0) / n;
    for (let i = 0; i < n; i++) out.push([z0 + i * pitch + pil / 2, z0 + (i + 1) * pitch - pil / 2]);
  };
  // left: the front window, one over the wheel arch, the door, then seven bays to the back
  const left: [number, number][] = [[4.32, 5.3], [2.86, 4.16]];
  spanL(1.8, -5.36, 7, left);
  // right: the driver's window, then nine bays
  const right: [number, number][] = [[4.34, 5.3]];
  spanL(4.22, -5.36, 9, right);
  return { left, right };
}

// ---------------------------------------------------------------------------
// painters: red, and only red, on the body
// ---------------------------------------------------------------------------

const RED = "#c23a2e", RED_DEEP = "#8e2219", RED_FADE = "#cf4a3b";
const RUBBER = "#161616", CREAM = "#f0e6cf";

/** Devanagari for the boards: the site's Marathi face when it is loaded, else what the device has. */
function devanagariFont(): string {
  let fam = "";
  try {
    fam = getComputedStyle(document.documentElement).getPropertyValue("--font-tiro-marathi").trim();
  } catch {
    fam = "";
  }
  return `${fam ? fam + ", " : ""}"Tiro Devanagari Marathi", "Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", sans-serif`;
}

function paintLivery(ppm: number, rand: Rand, spans: { left: [number, number][]; right: [number, number][] }): HTMLCanvasElement {
  const [c, g] = makeCanvas(LIVERY_W * ppm, LIVERY_H * ppm);
  const X = (u: number) => u * ppm;
  const Y = (y: number) => (LIVERY_H - y) * ppm;
  g.fillStyle = RED;
  g.fillRect(0, 0, c.width, c.height);
  // sun-faded panels: the same red, lighter and darker by a hair
  for (let i = 0; i < 48; i++) {
    g.fillStyle = `rgba(${rand() < 0.5 ? "255,200,180" : "60,8,6"},${0.02 + rand() * 0.035})`;
    g.fillRect(X(rand() * LIVERY_W), Y(2.7), X(0.5 + rand() * 1.6), (2.7 - Y0) * ppm);
  }
  for (const side of ["R", "L"] as const) {
    const U = (z: number) => (side === "R" ? z + 5.5 : 16.5 - z);
    const u0 = side === "R" ? 0 : 11;
    const band = (y0: number, y1: number, col: string) => {
      g.fillStyle = col;
      g.fillRect(X(u0), Y(y1), X(11), (y1 - y0) * ppm);
    };
    band(Y0 - 0.1, YK, RED_DEEP); // the skirt, a deeper red
    band(YRUB - 0.03, YRUB + 0.03, RED_DEEP); // the rub rail seam
    band(YRUB + 0.03, YRUB + 0.045, "rgba(255,210,190,0.35)"); // its highlight
    band(YW1 + 0.02, YS, RED_FADE); // the cant rail above the windows catches the sun
    band(2.66, 2.69, "rgba(60,8,6,0.5)"); // the drip rail
    // black rubber surrounds, and the panel seams with their rivets under each pillar
    const spans1 = side === "R" ? spans.right : spans.left;
    for (const [z0, z1] of spans1) {
      const a = Math.min(U(z0), U(z1)), b = Math.max(U(z0), U(z1));
      g.strokeStyle = RUBBER;
      g.lineWidth = Math.max(1, 0.045 * ppm);
      g.strokeRect(X(a) - 0.02 * ppm, Y(YW1 + 0.02), X(b - a) + 0.04 * ppm, (YW1 - YW0 + 0.04) * ppm);
      for (const e of [a - 0.06, b + 0.06]) {
        if (e < u0 + 0.1 || e > u0 + 10.9) continue;
        g.fillStyle = "rgba(70,12,8,0.5)";
        g.fillRect(X(e) - 0.5, Y(YW0), Math.max(1, 0.012 * ppm), (YW0 - YK) * ppm);
        g.fillStyle = "rgba(255,225,210,0.35)";
        for (let y = YK + 0.08; y < YW0 - 0.06; y += 0.1) g.fillRect(X(e + 0.025), Y(y), 1, 1);
      }
    }
    // rubber trims around the wheel arches
    for (const za of [FA, RA]) {
      g.strokeStyle = RUBBER;
      g.lineWidth = 0.07 * ppm;
      g.beginPath();
      g.arc(X(U(za)), Y(WR), (AR + 0.03) * ppm, Math.PI, 0);
      g.stroke();
      g.fillStyle = RUBBER;
      g.fillRect(X(U(za) - AR - 0.065), Y(WR), 0.07 * ppm, (WR - Y0 + 0.1) * ppm);
      g.fillRect(X(U(za) + AR - 0.005), Y(WR), 0.07 * ppm, (WR - Y0 + 0.1) * ppm);
    }
    // amber side reflectors, small
    for (const z of [4.6, 0.6, -2.0, -5.0]) {
      g.fillStyle = "#d8921f";
      g.fillRect(X(U(z)) - 0.045 * ppm, Y(0.74), 0.09 * ppm, 0.045 * ppm);
    }
    // the ST roundel beside the door, and the Corporation's name along the side, small
    const roundel = (u: number, y: number, r: number) => {
      g.fillStyle = CREAM;
      g.beginPath();
      g.arc(X(u), Y(y), r * ppm, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = RED_DEEP;
      g.beginPath();
      g.arc(X(u), Y(y), r * 0.62 * ppm, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = CREAM;
      g.beginPath();
      g.arc(X(u), Y(y), r * 0.22 * ppm, 0, Math.PI * 2);
      g.fill();
    };
    if (side === "L") {
      roundel(U(1.45), 1.36, 0.14);
      g.strokeStyle = RUBBER;
      g.lineWidth = Math.max(1, 0.03 * ppm);
      g.strokeRect(X(U(DOOR[1])) - 0.015 * ppm, Y(YW1 + 0.015), X(DOOR[1] - DOOR[0]) + 0.03 * ppm, (YW1 - Y0 + 0.1) * ppm);
    } else {
      roundel(U(-1.1), 1.36, 0.14);
      // the emergency door's outline and handle
      g.strokeStyle = "rgba(40,6,4,0.75)";
      g.lineWidth = Math.max(1, 0.014 * ppm);
      g.strokeRect(X(U(EXIT[0])), Y(YW1 + 0.03), X(EXIT[1] - EXIT[0]), (YW1 + 0.03 - 0.64) * ppm);
      g.fillStyle = RUBBER;
      g.fillRect(X(U(EXIT[0]) + 0.1), Y(1.32), 0.14 * ppm, 0.03 * ppm);
      // the driver's door outline and the fuel filler
      g.strokeRect(X(U(4.32)), Y(YW1 + 0.04), X(0.98), (YW1 + 0.04 - 0.64) * ppm);
      g.fillStyle = "#3b3b3b";
      g.beginPath();
      g.arc(X(U(-0.2)), Y(0.8), 0.07 * ppm, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "rgba(240,230,207,0.85)";
    g.font = `500 ${Math.max(6, 0.13 * ppm)}px ${devanagariFont()}`;
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.fillText("महाराष्ट्र राज्य मार्ग परिवहन महामंडळ", X(u0 + 5.5), Y(1.24));
    // road dust: laterite-red at the foot, fading upward
    const grad = g.createLinearGradient(0, Y(Y0), 0, Y(1.15));
    grad.addColorStop(0, "rgba(128,82,52,0.6)");
    grad.addColorStop(1, "rgba(128,82,52,0)");
    g.fillStyle = grad;
    g.fillRect(X(u0), Y(1.15), X(11), (1.15 - Y0 + 0.1) * ppm);
  }
  return c;
}

/** Front face: the Tata-style grille, lamp bezels, the windscreen rubber, the roundel. */
function paintFront(ppm: number): HTMLCanvasElement {
  const H = YT - Y0;
  const [c, g] = makeCanvas(W * ppm, H * ppm);
  const X = (x: number) => (x + HW) * ppm;
  const Y = (y: number) => (YT - y) * ppm;
  g.fillStyle = RED;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = RED_DEEP;
  g.fillRect(0, Y(YK), c.width, (YK - Y0 + 0.1) * ppm);
  g.fillStyle = RED_FADE;
  g.fillRect(0, Y(YS), c.width, (YS - 2.62) * ppm);
  // the windscreen's rubber surround, with the centre pillar
  g.fillStyle = RUBBER;
  g.fillRect(X(-1.17), Y(2.6), 2.34 * ppm, (2.6 - 1.52) * ppm);
  // the destination box surround
  g.fillRect(X(-0.9), Y(2.93), 1.8 * ppm, 0.32 * ppm);
  // the grille: a black box with grey slats, the badge in the middle
  g.fillStyle = "#121212";
  g.fillRect(X(-0.66), Y(1.1), 1.32 * ppm, 0.5 * ppm);
  g.fillStyle = "#7b7f82";
  for (let y = 0.64; y < 1.08; y += 0.07) g.fillRect(X(-0.62), Y(y), 1.24 * ppm, Math.max(1, 0.02 * ppm));
  g.fillStyle = "#121212";
  g.fillRect(X(-0.2), Y(0.95), 0.4 * ppm, 0.18 * ppm);
  g.fillStyle = CREAM;
  g.font = `700 ${Math.max(6, 0.1 * ppm)}px "IBM Plex Sans", system-ui, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("TATA", X(0), Y(0.86));
  // the lamp bezels, rectangular
  g.fillStyle = RUBBER;
  g.fillRect(X(0.74), Y(1.3), 0.46 * ppm, 0.3 * ppm);
  g.fillRect(X(-1.2), Y(1.3), 0.46 * ppm, 0.3 * ppm);
  // the roundel under the screen
  g.fillStyle = CREAM;
  g.beginPath();
  g.arc(X(0), Y(1.38), 0.12 * ppm, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = RED_DEEP;
  g.beginPath();
  g.arc(X(0), Y(1.38), 0.075 * ppm, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = CREAM;
  g.beginPath();
  g.arc(X(0), Y(1.38), 0.027 * ppm, 0, Math.PI * 2);
  g.fill();
  const grad = g.createLinearGradient(0, Y(Y0), 0, Y(1.0));
  grad.addColorStop(0, "rgba(128,82,52,0.5)");
  grad.addColorStop(1, "rgba(128,82,52,0)");
  g.fillStyle = grad;
  g.fillRect(0, Y(1.0), c.width, (1.0 - Y0) * ppm);
  return c;
}

/** Rear face: the rear window's rubber, lamp housings, the depot's number panel. */
function paintRear(ppm: number): HTMLCanvasElement {
  const H = YT - Y0;
  const [c, g] = makeCanvas(W * ppm, H * ppm);
  const X = (x: number) => (x + HW) * ppm; // x measured from the viewer's left
  const Y = (y: number) => (YT - y) * ppm;
  g.fillStyle = RED;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = RED_DEEP;
  g.fillRect(0, Y(YK), c.width, (YK - Y0 + 0.1) * ppm);
  g.fillStyle = RED_FADE;
  g.fillRect(0, Y(YS), c.width, (YS - 2.62) * ppm);
  g.fillStyle = RUBBER;
  g.fillRect(X(-0.98), Y(2.6), 1.96 * ppm, (2.6 - 1.84) * ppm);
  g.fillRect(X(-1.22), Y(1.2), 0.3 * ppm, 0.6 * ppm);
  g.fillRect(X(0.92), Y(1.2), 0.3 * ppm, 0.6 * ppm);
  // the depot paints the bus number on a cream panel
  g.fillStyle = CREAM;
  g.fillRect(X(-0.34), Y(1.3), 0.68 * ppm, 0.18 * ppm);
  g.fillStyle = RED_DEEP;
  g.font = `600 ${Math.max(6, 0.11 * ppm)}px "IBM Plex Mono", monospace`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("MH 08", X(0), Y(1.21));
  const grad = g.createLinearGradient(0, Y(Y0), 0, Y(1.35));
  grad.addColorStop(0, "rgba(118,76,48,0.7)");
  grad.addColorStop(1, "rgba(118,76,48,0)");
  g.fillStyle = grad;
  g.fillRect(0, Y(1.35), c.width, (1.35 - Y0) * ppm);
  return c;
}

/** The roof: the same red, faded by the sun, dirt along the gutters. */
function paintRoof(ppm: number, rand: Rand): HTMLCanvasElement {
  const [c, g] = makeCanvas(3 * ppm, 1 * ppm);
  g.fillStyle = RED_FADE;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${rand() < 0.5 ? "70,20,14" : "255,215,200"},0.06)`;
    g.fillRect(rand() * c.width, rand() * c.height, 4 + rand() * 12, 2 + rand() * 6);
  }
  const grad = g.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, "rgba(70,40,30,0.4)");
  grad.addColorStop(0.1, "rgba(70,40,30,0)");
  grad.addColorStop(0.9, "rgba(70,40,30,0)");
  grad.addColorStop(1, "rgba(70,40,30,0.4)");
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

/** The destination board: black, with the route in Marathi. */
function paintBoard(ppm: number): HTMLCanvasElement {
  const [c, g] = makeCanvas(1.6 * ppm, 0.24 * ppm);
  g.fillStyle = "#101010";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = CREAM;
  g.font = `500 ${Math.max(8, 0.15 * ppm)}px ${devanagariFont()}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("पेवे – गुहागर", c.width / 2, c.height * 0.54);
  return c;
}

/** Glass: sky reflection at the top fading to the dark cabin (v = height in metres / 4). */
function paintGlass(): HTMLCanvasElement {
  const [c, g] = makeCanvas(4, 128);
  const Y = (y: number) => ((4 - y) / 4) * 128;
  const grad = g.createLinearGradient(0, Y(2.65), 0, Y(1.55));
  grad.addColorStop(0, "#7d8e95");
  grad.addColorStop(0.35, "#434f55");
  grad.addColorStop(1, "#1a1f21");
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 128);
  return c;
}

/** Interior light seen through the glass: brighter under the roof lamps. */
function paintCabinGlow(): HTMLCanvasElement {
  const [c, g] = makeCanvas(4, 128);
  const Y = (y: number) => ((4 - y) / 4) * 128;
  const grad = g.createLinearGradient(0, Y(2.65), 0, Y(1.55));
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(1, "#5a5a5a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 128);
  return c;
}

/** The wheel hub: red, as the depot paints them, rust at the nuts. */
function paintHub(): HTMLCanvasElement {
  const [c, g] = makeCanvas(64, 64);
  const disc = (r: number, col: string, x = 32, y = 32) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  g.fillStyle = "#1c1c1c";
  g.fillRect(0, 0, 64, 64);
  disc(31, "#7a2a20");
  disc(28, RED);
  disc(25, "#b4382b");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    disc(3.4, "#3a1a14", 32 + Math.cos(a) * 17.5, 32 + Math.sin(a) * 17.5);
  }
  disc(11, "#8e2a1f");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    disc(1.6, "#6a4a3a", 32 + Math.cos(a) * 7.5, 32 + Math.sin(a) * 7.5);
  }
  disc(3.5, "#2a1410");
  g.fillStyle = "#e6d9b8";
  g.fillRect(30, 6, 4, 4);
  return c;
}

// ---------------------------------------------------------------------------
// the model
// ---------------------------------------------------------------------------

export function buildStBus(ctx: ModelContext): ModelHandle {
  const low = ctx.lowPower;
  const ppm = low ? 20 : 40;
  const rand = makeRand(0x1a1fa21);

  const group = new THREE.Group();
  group.name = "st-bus";
  const body = new THREE.Group();
  body.name = "st-bus-body";
  group.add(body);

  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const tex = (canvas: HTMLCanvasElement, srgb: boolean, ru = 1, rv = 1, wrap = false): THREE.CanvasTexture => {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = ctx.anisotropy;
    if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(ru, rv);
    t.needsUpdate = true;
    textures.push(t);
    return t;
  };
  const std = (p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial(p);
    materials.push(m);
    return m;
  };

  const spans = windowSpans();
  const liveryMap = tex(paintLivery(ppm * 1.6, rand, spans), true);
  const frontMap = tex(paintFront(ppm * 2), true);
  const rearMap = tex(paintRear(ppm * 2), true);
  const roofMap = tex(paintRoof(ppm, rand), true, 1 / 3, 1, true);
  const boardMap = tex(paintBoard(ppm * 3), true);
  const glassMap = tex(paintGlass(), true, 1, 1 / 4, true);
  const cabinMap = tex(paintCabinGlow(), true, 1, 1 / 4, true);
  const hubMap = tex(paintHub(), true);

  const glass = std({ map: glassMap, roughness: 0.14, metalness: 0.2, emissive: "#ffd7a0", emissiveMap: cabinMap, emissiveIntensity: 0, transparent: true, opacity: 0.86 });
  const head = std({ color: "#ece9df", roughness: 0.18, metalness: 0.4, emissive: "#fff1d6", emissiveIntensity: 0 });
  const tail = std({ color: "#8f1c14", roughness: 0.3, emissive: "#ff0c04", emissiveIntensity: 0 });
  const board = std({ map: boardMap, roughness: 0.6, emissive: "#fff0d0", emissiveMap: boardMap, emissiveIntensity: 0 });
  const rubber = std({ color: "#1d1d1d", roughness: 0.92 });
  const hubMat = std({ map: hubMap, roughness: 0.55, metalness: 0.3 });
  const M: Record<string, THREE.Material> = {
    livery: std({ map: liveryMap, roughness: 0.48 }),
    front: std({ map: frontMap, roughness: 0.48 }),
    rear: std({ map: rearMap, roughness: 0.48 }),
    roof: std({ map: roofMap, roughness: 0.72 }),
    red: std({ color: RED, roughness: 0.5 }),
    redDeep: std({ color: RED_DEEP, roughness: 0.55, metalness: 0.15 }),
    black: std({ color: "#1a1a1a", roughness: 0.7 }),
    under: std({ color: "#141414", roughness: 0.9, side: THREE.DoubleSide }),
    grey: std({ color: "#6f7376", roughness: 0.5, metalness: 0.5 }),
    amber: std({ color: "#d58a1e", roughness: 0.35 }),
    plate: std({ color: "#ece8dc", roughness: 0.6 }),
    cabin: std({ color: "#3a3330", roughness: 0.9, side: THREE.DoubleSide }),
    seat: std({ color: "#4a403a", roughness: 0.85 }),
    glass,
    head,
    tail,
    board,
  };
  // the people inside: skin, cloth, a few white caps
  const SKIN = ["#8d5a3b", "#a9704b", "#6e4631", "#9c6a4a"];
  const CLOTH = ["#ece9e2", "#e6dcc3", "#6f6a4a", "#5a2a2a", "#4b5868", "#7a2e52", "#dedbd2", "#3f4a3e"];
  const skinMats = SKIN.map((c) => std({ color: c, roughness: 0.8 }));
  const clothMats = CLOTH.map((c) => std({ color: c, roughness: 0.9 }));
  const capMat = std({ color: "#f2efe6", roughness: 0.9 });

  const B = new Batch();

  // ---- side panels: silhouette with wheel arches, window holes, the door notch ----
  for (const left of [true, false]) {
    const sOf = (z: number) => (left ? -z : z);
    const shape = new THREE.Shape();
    type Feat = { s0: number; s1: number; arch: boolean };
    const feats: Feat[] = [FA, RA].map((z) => ({ s0: sOf(z) - AR, s1: sOf(z) + AR, arch: true }));
    if (left) feats.push({ s0: Math.min(sOf(DOOR[0]), sOf(DOOR[1])), s1: Math.max(sOf(DOOR[0]), sOf(DOOR[1])), arch: false });
    feats.sort((a, b) => a.s0 - b.s0);
    shape.moveTo(-ZF, Y0);
    for (const f of feats) {
      shape.lineTo(f.s0, Y0);
      if (f.arch) {
        shape.lineTo(f.s0, WR);
        shape.absarc((f.s0 + f.s1) / 2, WR, AR, Math.PI, 0, true);
        shape.lineTo(f.s1, Y0);
      } else {
        shape.lineTo(f.s0, YW1);
        shape.lineTo(f.s1, YW1);
        shape.lineTo(f.s1, Y0);
      }
    }
    shape.lineTo(ZF, Y0);
    shape.lineTo(ZF, YS);
    shape.lineTo(-ZF, YS);
    for (const [z0, z1] of left ? spans.left : spans.right) {
      const a = Math.min(sOf(z0), sOf(z1)), b = Math.max(sOf(z0), sOf(z1));
      const h = new THREE.Path();
      h.moveTo(a, YW0);
      h.lineTo(a, YW1);
      h.lineTo(b, YW1);
      h.lineTo(b, YW0);
      shape.holes.push(h);
    }
    const g = new THREE.ShapeGeometry(shape, low ? 6 : 10);
    const m = new THREE.Matrix4().makeRotationY(left ? Math.PI / 2 : -Math.PI / 2).setPosition(left ? HW : -HW, 0, 0);
    const added = B.add("livery", g, m, "keep");
    mapUV(added, (_x, y, z) => [(left ? 16.5 - z : z + 5.5) / LIVERY_W, y / LIVERY_H]);
  }

  // ---- front and rear faces ----
  const faceShape = () => {
    const s = new THREE.Shape();
    s.moveTo(-HW, Y0);
    s.lineTo(HW, Y0);
    s.lineTo(HW, YS);
    s.absarc(HW - RR, YS, RR, 0, Math.PI / 2, false);
    s.lineTo(-HW + RR, YT);
    s.absarc(-HW + RR, YS, RR, Math.PI / 2, Math.PI, false);
    return s;
  };
  {
    const g = new THREE.ShapeGeometry(faceShape(), 6);
    g.translate(0, 0, ZF);
    const added = B.add("front", g, null, "keep");
    mapUV(added, (x, y) => [(x + HW) / W, (y - Y0) / (YT - Y0)]);
  }
  {
    const g = new THREE.ShapeGeometry(faceShape(), 6);
    const added = B.add("rear", g, new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, ZR), "keep");
    mapUV(added, (x, y) => [(HW - x) / W, (y - Y0) / (YT - Y0)]);
  }

  // ---- roof: rounded-edge sweep ----
  {
    const prof: [number, number][] = [];
    const segs = low ? 3 : 5;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * (Math.PI / 2);
      prof.push([HW - RR + Math.cos(a) * RR, YS + Math.sin(a) * RR]);
    }
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI / 2 + (i / segs) * (Math.PI / 2);
      prof.push([-HW + RR + Math.cos(a) * RR, YS + Math.sin(a) * RR]);
    }
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    let arc = 0;
    for (let i = 0; i < prof.length; i++) {
      if (i > 0) arc += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]);
      pos.push(prof[i][0], prof[i][1], ZR, prof[i][0], prof[i][1], ZF);
      uv.push(arc, ZR, arc, ZF);
      if (i > 0) {
        const a = (i - 1) * 2, b = i * 2, c2 = i * 2 + 1, d = (i - 1) * 2 + 1;
        idx.push(a, b, c2, a, c2, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    B.add("roof", g, null, "keep");
  }

  // ---- the cabin behind the glass: floor, a dark ceiling, seats ----
  {
    B.add("cabin", boxMM(-HW + 0.06, YFLOOR - 0.02, ZR + 0.06, HW - 0.06, YFLOOR, ZF - 0.06));
    B.add("cabin", boxMM(-HW + 0.06, YS - 0.03, ZR + 0.06, HW - 0.06, YS - 0.01, ZF - 0.06));
    // a dark inner skin below the windows and the pillars' inner faces: nothing bright shows through
    B.add("cabin", boxMM(-HW + 0.08, YFLOOR, ZR + 0.06, -HW + 0.09, YW0, ZF - 0.06));
    B.add("cabin", boxMM(HW - 0.09, YFLOOR, ZR + 0.06, HW - 0.08, YW0, ZF - 0.06));
  }
  const seatRows: number[] = [];
  for (let z = 1.45; z > ZR + 0.7; z -= 0.78) seatRows.push(z);
  const seatX = [-1.0, -0.55, 0.55, 1.0];
  for (const z of seatRows) {
    for (const x of seatX) {
      B.add("seat", boxMM(x - 0.21, YFLOOR + 0.38, z - 0.22, x + 0.21, YFLOOR + 0.46, z + 0.2)); // cushion
      B.add("seat", boxMM(x - 0.21, YFLOOR + 0.46, z - 0.24, x + 0.21, YFLOOR + 0.98, z - 0.17)); // back
    }
  }
  // the driver's seat and the wheel, front right
  B.add("seat", boxMM(-1.0, YFLOOR + 0.38, 4.25, -0.58, YFLOOR + 0.46, 4.65));
  B.add("seat", boxMM(-1.0, YFLOOR + 0.46, 4.22, -0.58, YFLOOR + 1.0, 4.3));
  {
    const wheel = new THREE.TorusGeometry(0.2, 0.02, 6, low ? 12 : 18);
    wheel.rotateX(Math.PI / 2 - 0.5);
    wheel.translate(-0.79, YFLOOR + 0.98, 4.98);
    B.add("black", wheel);
  }

  B.build(
    body,
    M,
    (key) => {
      if (key === "head" || key === "tail" || key === "amber" || key === "plate" || key === "board") return [false, true];
      if (key === "cabin" || key === "seat") return [false, false];
      return [true, true];
    },
    geometries,
  );

  // ---- the people: a driver, and passengers in some of the seats ----
  {
    const headGeo = new THREE.SphereGeometry(0.12, low ? 8 : 12, low ? 6 : 9);
    const torsoGeo = new THREE.BoxGeometry(0.36, 0.5, 0.26);
    const capGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.09, low ? 8 : 12);
    geometries.push(headGeo, torsoGeo, capGeo);
    const person = (x: number, z: number, facing: number, i: number, cap: boolean) => {
      const p = new THREE.Group();
      const torso = new THREE.Mesh(torsoGeo, clothMats[i % clothMats.length]);
      torso.position.set(0, YFLOOR + 0.46 + 0.25, 0);
      const hd = new THREE.Mesh(headGeo, skinMats[(i * 7) % skinMats.length]);
      hd.position.set(0, YFLOOR + 0.46 + 0.5 + 0.13, 0.02);
      p.add(torso, hd);
      if (cap) {
        const c = new THREE.Mesh(capGeo, capMat);
        c.position.set(0, YFLOOR + 0.46 + 0.5 + 0.22, 0.02);
        p.add(c);
      }
      p.position.set(x, 0, z);
      p.rotation.y = facing;
      p.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          (o as THREE.Mesh).castShadow = false;
          (o as THREE.Mesh).receiveShadow = false;
        }
      });
      body.add(p);
    };
    person(-0.79, 4.45, 0, 0, true); // the driver
    const seats: [number, number][] = [];
    for (const z of seatRows) for (const x of seatX) seats.push([x, z]);
    // about a third of the seats taken, the window seats first, as on a real run
    let i = 1;
    for (const [x, z] of seats) {
      const window = Math.abs(x) > 0.8;
      const take = rand() < (window ? 0.5 : 0.22);
      if (!take) continue;
      person(x, z + 0.02, 0, i, rand() < 0.35);
      i++;
    }
  }

  const C = new Batch();

  // ---- glass: window band, the sliding split bar, windscreen, rear window ----
  {
    const gh = YW1 - YW0 + 0.04, gy = (YW0 + YW1) / 2;
    const pane = (left: boolean, z0: number, z1: number) => {
      const p = new THREE.PlaneGeometry(z1 - z0, gh);
      p.rotateY(left ? Math.PI / 2 : -Math.PI / 2);
      p.translate(left ? HW - 0.04 : -HW + 0.04, gy, (z0 + z1) / 2);
      C.add("glass", p);
    };
    pane(false, ZR + 0.08, ZF - 0.1);
    pane(true, ZR + 0.08, DOOR[0] - 0.02);
    pane(true, DOOR[1] + 0.02, ZF - 0.1);
    // the aluminium channel where the sliding half meets the fixed half, dark in the shade
    C.add("black", boxMM(-HW + 0.025, YSPLIT - 0.014, ZR + 0.1, -HW + 0.05, YSPLIT + 0.014, ZF - 0.12));
    C.add("black", boxMM(HW - 0.05, YSPLIT - 0.014, ZR + 0.1, HW - 0.025, YSPLIT + 0.014, ZF - 0.12));
    const ws = new THREE.PlaneGeometry(2.24, 1.02);
    ws.translate(0, 2.06, ZF + 0.012);
    C.add("glass", ws);
    C.add("black", boxMM(-0.03, 1.54, ZF, 0.03, 2.6, ZF + 0.03)); // the centre pillar
    for (const sx of [-1, 1]) {
      const wg = new THREE.BoxGeometry(0.8, 0.022, 0.02);
      wg.rotateZ(sx * 0.12);
      wg.translate(sx * 0.54, 1.66, ZF + 0.035);
      C.add("black", wg);
    }
    const rw = new THREE.PlaneGeometry(1.88, 0.7);
    rw.rotateY(Math.PI);
    rw.translate(0, 2.22, ZR - 0.012);
    C.add("glass", rw);
  }

  // ---- the destination board, lit at night ----
  C.add("board", boxMM(-0.82, 2.65, ZF - 0.02, 0.82, 2.9, ZF + 0.035), null, "keep");
  {
    // the board's text sits on its front face only: the box above gets plain UVs, so give the face its own quad
    const face = new THREE.PlaneGeometry(1.6, 0.24);
    face.translate(0, 2.775, ZF + 0.037);
    C.add("board", face, null, "keep");
  }

  // ---- lamps, bumpers, plates, mirrors ----
  for (const sx of [-1, 1]) {
    C.add("head", boxMM(sx * 0.97 - 0.2, 1.04, ZF + 0.005, sx * 0.97 + 0.2, 1.26, ZF + 0.03));
    C.add("amber", boxMM(sx * 1.16 - 0.05, 0.78, ZF, sx * 1.16 + 0.05, 0.92, ZF + 0.04));
    C.add("tail", boxMM(sx * 1.07 - 0.1, 0.86, ZR - 0.035, sx * 1.07 + 0.1, 1.1, ZR));
    C.add("amber", boxMM(sx * 1.07 - 0.1, 0.7, ZR - 0.035, sx * 1.07 + 0.1, 0.84, ZR));
  }
  C.add("black", boxMM(-HW - 0.03, 0.3, ZF - 0.05, HW + 0.03, 0.6, ZF + 0.17));
  C.add("black", boxMM(-HW - 0.03, 0.3, ZR - 0.16, HW + 0.03, 0.58, ZR + 0.05));
  C.add("plate", boxMM(-0.27, 0.37, ZF + 0.17, 0.27, 0.53, ZF + 0.185));
  C.add("plate", boxMM(-0.27, 0.62, ZR - 0.05, 0.27, 0.78, ZR - 0.035));
  for (const sx of [-1, 1]) {
    const x0 = sx * (HW - 0.06), x1 = sx * (HW + 0.24);
    C.add("black", rodGeo([x0, 2.6, ZF - 0.1], [x1, 2.62, ZF + 0.46], 0.02, 5));
    C.add("black", rodGeo([x1, 2.62, ZF + 0.46], [x1, 1.98, ZF + 0.46], 0.02, 5));
    C.add("black", boxMM(x1 - 0.05, 1.92, ZF + 0.34, x1 + 0.05, 2.36, ZF + 0.58));
    C.add("grey", boxMM(x1 - 0.045, 1.94, ZF + 0.33, x1 + 0.045, 2.34, ZF + 0.34)); // the mirror face
  }

  // ---- the roof carrier: tubular, painted red, the full length of the roof ----
  {
    const z0 = -5.15, z1 = 2.9, rx = HW - 0.24, r = 0.02;
    const seg = low ? 5 : 7;
    for (const sx of [-1, 1]) C.add("redDeep", rodGeo([sx * rx, YRAIL, z0], [sx * rx, YRAIL, z1], r, seg));
    for (const z of [z0, z1]) C.add("redDeep", rodGeo([-rx, YRAIL, z], [rx, YRAIL, z], r, seg));
    const n = 7;
    for (let i = 0; i <= n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      for (const sx of [-1, 1]) C.add("redDeep", rodGeo([sx * rx, YT - 0.03, z], [sx * rx, YRAIL, z], r, seg));
      if (i > 0 && i < n) C.add("redDeep", rodGeo([-rx, YT + 0.02, z], [rx, YT + 0.02, z], r * 0.8, seg));
    }
    for (let i = 1; i < 5; i++) {
      const x = -rx + (i * 2 * rx) / 5;
      C.add("redDeep", rodGeo([x, YT + 0.02, z0], [x, YT + 0.02, z1], r * 0.7, seg));
    }
  }

  // ---- the ladder up to the carrier, rear left ----
  {
    const zl = ZR - 0.08;
    const seg = low ? 5 : 7;
    for (const x of [0.62, 0.96]) C.add("redDeep", rodGeo([x, 0.72, zl], [x, YRAIL + 0.08, zl], 0.018, seg));
    for (let y = 0.92; y < YRAIL; y += 0.3) C.add("redDeep", rodGeo([0.62, y, zl], [0.96, y, zl], 0.014, seg));
    for (const x of [0.62, 0.96]) C.add("black", boxMM(x - 0.03, 0.66, zl - 0.03, x + 0.03, 0.74, zl + 0.03));
  }

  // ---- passenger door (folding, front left), step and jambs ----
  {
    const xd = HW - 0.07, zm = (DOOR[0] + DOOR[1]) / 2, dw = DOOR[1] - DOOR[0];
    const lower = new THREE.PlaneGeometry(dw - 0.04, 1.08);
    lower.rotateY(Math.PI / 2);
    lower.translate(xd, 0.5 + 0.54, zm);
    C.add("red", lower);
    const upper = new THREE.PlaneGeometry(dw - 0.04, 0.92);
    upper.rotateY(Math.PI / 2);
    upper.translate(xd, 1.58 + 0.46, zm);
    C.add("glass", upper);
    C.add("black", boxMM(xd - 0.01, 0.5, zm - 0.015, xd + 0.01, YW1, zm + 0.015));
    C.add("black", boxMM(xd - 0.01, 1.56, DOOR[0], xd + 0.01, 1.6, DOOR[1]));
    C.add("black", boxMM(HW - 0.08, Y0, DOOR[0] - 0.02, HW, YW1, DOOR[0] + 0.01));
    C.add("black", boxMM(HW - 0.08, Y0, DOOR[1] - 0.01, HW, YW1, DOOR[1] + 0.02));
    C.add("black", boxMM(HW - 0.08, YW1 - 0.03, DOOR[0], HW, YW1, DOOR[1]));
    C.add("under", boxMM(HW - 0.42, 0.3, DOOR[0], HW - 0.06, 0.5, DOOR[1]));
  }

  // ---- underbody: wheel wells, chassis, axles, mud flaps ----
  {
    for (const za of [FA, RA]) {
      const well = new THREE.CylinderGeometry(AR - 0.01, AR - 0.01, W - 0.03, low ? 8 : 12, 1, true, 0, Math.PI);
      well.rotateZ(Math.PI / 2);
      well.translate(0, WR, za);
      C.add("under", well);
      C.add("under", rodGeo([-1.0, WR, za], [1.0, WR, za], 0.06, 6));
    }
    C.add("under", boxMM(-HW, Y0 - 0.02, FA + AR, HW, Y0 + 0.02, ZF));
    C.add("under", boxMM(-HW, Y0 - 0.02, RA + AR, HW, Y0 + 0.02, FA - AR));
    C.add("under", boxMM(-HW, Y0 - 0.02, ZR, HW, Y0 + 0.02, RA - AR));
    for (const sx of [-1, 1]) C.add("under", boxMM(sx * 0.45 - 0.07, 0.26, -4.7, sx * 0.45 + 0.07, Y0, 4.9));
    C.add("under", boxMM(-0.2, 0.3, RA - 0.18, 0.2, 0.62, RA + 0.18));
    for (const sx of [-1, 1]) {
      C.add("black", boxMM(sx * 0.62, 0.14, RA - AR - 0.06, sx * 1.2, Y0 + 0.02, RA - AR - 0.04));
      C.add("black", boxMM(sx * 0.86, 0.16, FA - AR - 0.06, sx * 1.2, Y0 + 0.02, FA - AR - 0.04));
    }
  }

  C.build(
    body,
    M,
    (key) => {
      if (key === "head" || key === "tail" || key === "amber" || key === "plate" || key === "board" || key === "glass") return [false, true];
      return [true, true];
    },
    geometries,
  );

  // ---- wheels: lathe-turned tyre + red steel hub, one mesh each ----
  const wheelGeo = (() => {
    const segs = low ? 12 : 16;
    const prof = [
      [0.305, -0.125], [0.4, -0.142], [0.468, -0.132], [0.5, -0.095], [0.5, 0.095], [0.468, 0.132], [0.4, 0.142], [0.305, 0.125],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const tyre = new THREE.LatheGeometry(prof, segs).toNonIndexed();
    tyre.rotateZ(Math.PI / 2);
    const hub = new THREE.CylinderGeometry(0.31, 0.31, 0.2, segs, 1, false).toNonIndexed();
    hub.rotateZ(Math.PI / 2);
    const nT = tyre.getAttribute("position").count, nH = hub.getAttribute("position").count;
    const pos = new Float32Array((nT + nH) * 3), nor = new Float32Array((nT + nH) * 3), uv = new Float32Array((nT + nH) * 2);
    pos.set(tyre.getAttribute("position").array as Float32Array, 0);
    pos.set(hub.getAttribute("position").array as Float32Array, nT * 3);
    nor.set(tyre.getAttribute("normal").array as Float32Array, 0);
    nor.set(hub.getAttribute("normal").array as Float32Array, nT * 3);
    uv.set(tyre.getAttribute("uv").array as Float32Array, 0);
    uv.set(hub.getAttribute("uv").array as Float32Array, nT * 2);
    tyre.dispose();
    hub.dispose();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.addGroup(0, nT, 0);
    g.addGroup(nT, nH, 1);
    g.computeBoundingSphere();
    return g;
  })();
  geometries.push(wheelGeo);
  const wheels: THREE.Mesh[] = [];
  const wheelPos: [number, number][] = [[1.03, FA], [-1.03, FA], [1.06, RA], [0.77, RA], [-1.06, RA], [-0.77, RA]];
  for (const [x, z] of wheelPos) {
    const m = new THREE.Mesh(wheelGeo, [rubber, hubMat]);
    m.name = "st-bus-wheel";
    m.position.set(x, WR, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    wheels.push(m);
  }
  group.userData.wheels = wheels;

  // body sway follows the wheel spin the engine applies
  let lastSpin = 0, sway = 0;
  return {
    group,
    setNight(n: number) {
      const k = Math.min(1, Math.max(0, n));
      head.emissiveIntensity = 3.2 * k;
      tail.emissiveIntensity = 0.9 * k;
      glass.emissiveIntensity = 0.22 * k;
      board.emissiveIntensity = 0.5 * k;
    },
    update(t: number, dt: number) {
      const r = wheels[0].rotation.x;
      const d = r - lastSpin;
      lastSpin = r;
      const spin = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
      const speed = dt > 0 ? (spin * WR) / dt : 0; // m/s
      const target = Math.min(1, speed / 12);
      sway += (target - sway) * Math.min(1, dt * 2.5);
      body.position.y = 0.003 * Math.sin(t * 29) * (0.4 + sway) + 0.012 * sway * Math.sin(t * 2.1);
      body.rotation.z = 0.007 * sway * Math.sin(t * 1.3);
      body.rotation.x = 0.003 * sway * Math.sin(t * 1.9 + 0.7);
    },
    dispose() {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      group.clear();
    },
  };
}
