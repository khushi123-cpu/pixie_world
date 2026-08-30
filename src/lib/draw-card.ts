import { PERSONAS, type PersonaKey } from "./pixie-config";

export const CARD_W = 1080;
export const CARD_H = 1920;

const imageCache = new Map<string, HTMLImageElement>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached?.complete) return Promise.resolve(cached);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });
}

function coverDraw(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grain(ctx: CanvasRenderingContext2D, amount = 16) {
  const data = ctx.getImageData(0, 0, CARD_W, CARD_H);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    px[i] = Math.min(255, Math.max(0, px[i]! + n));
    px[i + 1] = Math.min(255, Math.max(0, px[i + 1]! + n));
    px[i + 2] = Math.min(255, Math.max(0, px[i + 2]! + n));
  }
  ctx.putImageData(data, 0, 0);
}

export type DrawOptions = {
  persona: PersonaKey;
  name: string;
  variant: number;
  /** AI-written copy from the quiz answers; falls back to the persona defaults. */
  tagline?: string | undefined;
  lines?: string[] | undefined;
  sticker?: string | undefined;
};

export async function drawCard(ctx: CanvasRenderingContext2D, opts: DrawOptions) {
  const p = PERSONAS[opts.persona];
  const name = opts.name.trim().toUpperCase().slice(0, 14);
  const tagline = (opts.tagline?.trim() || p.taglines[opts.variant % p.taglines.length]!)
    .toUpperCase()
    .slice(0, 32);
  const stickerText = (opts.sticker?.trim() || "PIXIE").toUpperCase().slice(0, 12);
  const blurb = (opts.lines ?? []).map((l) => l.trim()).filter(Boolean).slice(0, 2);


  ctx.clearRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = "#F7F1E6";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Background texture layer
  try {
    const bg = await loadImage(p.cardBg);
    ctx.globalAlpha = 0.95;
    coverDraw(ctx, bg, 0, 0, CARD_W, CARD_H);
    ctx.globalAlpha = 1;
  } catch {
    ctx.fillStyle = p.hex;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  }

  // Warm paper wash
  ctx.fillStyle = "rgba(247,241,230,0.30)";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Polaroid frame
  const fx = 70;
  const fy = 150;
  const fw = CARD_W - fx * 2;
  const fh = CARD_H - fy - 250;
  ctx.save();
  ctx.shadowColor = "rgba(28,26,23,0.28)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = "#FBF7EF";
  roundRect(ctx, fx, fy, fw, fh, 26);
  ctx.fill();
  ctx.restore();

  // Photo window
  const px = fx + 46;
  const py = fy + 46;
  const pw = fw - 92;
  const ph = Math.round(pw * 1.18);
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 12);
  ctx.clip();
  ctx.fillStyle = p.hex;
  ctx.fillRect(px, py, pw, ph);
  try {
    const portrait = await loadImage(p.portrait);
    coverDraw(ctx, portrait, px, py, pw, ph);
  } catch {
    /* solid persona color fallback */
  }
  ctx.fillStyle = `${p.hex}26`;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();

  // Sticker badge — placement randomized by variant
  const spots = [
    { x: px + pw - 120, y: py + 120, rot: -0.22 },
    { x: px + 130, y: py + ph - 130, rot: 0.18 },
    { x: px + pw - 140, y: py + ph - 120, rot: 0.3 },
  ];
  const spot = spots[opts.variant % spots.length]!;
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.rot);
  ctx.font = "700 40px Outfit, system-ui, sans-serif";
  const badgeW = Math.max(220, ctx.measureText(stickerText).width + 90);
  ctx.fillStyle = p.hex;
  roundRect(ctx, -badgeW / 2, -46, badgeW, 92, 46);
  ctx.fill();
  ctx.fillStyle = "#FBF7EF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(stickerText, 0, 2);
  ctx.restore();


  // Caption strip
  const cy = py + ph + 60;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#1C1A17";
  ctx.font = "700 44px Outfit, system-ui, sans-serif";
  ctx.fillText(name ? `${name} IS A` : "I AM A", px, cy);

  ctx.fillStyle = p.hex;
  let nameSize = 110;
  const maxNameW = pw - 210;
  do {
    ctx.font = `900 ${nameSize}px Fraunces, Georgia, serif`;
    nameSize -= 4;
  } while (ctx.measureText(p.name.toUpperCase()).width > maxNameW && nameSize > 40);
  ctx.fillText(p.name.toUpperCase(), px, cy + 116);

  ctx.fillStyle = "#1C1A17";
  ctx.font = "600 40px Outfit, system-ui, sans-serif";
  ctx.globalAlpha = 0.72;
  ctx.fillText(tagline, px, cy + 178);
  ctx.globalAlpha = 1;

  // AI blurb, written from the actual quiz answers
  if (blurb.length) {
    const by = cy + 268;
    ctx.fillStyle = p.hex;
    roundRect(ctx, px, by - 46, 8, 46 + (blurb.length - 1) * 62, 4);
    ctx.fill();
    ctx.fillStyle = "#1C1A17";
    ctx.globalAlpha = 0.86;
    blurb.forEach((line, i) => {
      let size = 44;
      do {
        ctx.font = `500 ${size}px Outfit, system-ui, sans-serif`;
        size -= 2;
      } while (ctx.measureText(line).width > pw - 60 && size > 24);
      ctx.fillText(line, px + 34, by + i * 62);
    });
    ctx.globalAlpha = 1;
  }



  // Watch chip
  try {
    const watch = await loadImage(p.watch);
    const wSize = 190;
    const wx = px + pw - wSize;
    const wy = cy + 30;
    ctx.save();
    roundRect(ctx, wx, wy, wSize, wSize, 24);
    ctx.clip();
    ctx.fillStyle = "#F2ECDF";
    ctx.fillRect(wx, wy, wSize, wSize);
    coverDraw(ctx, watch, wx, wy, wSize, wSize);
    ctx.restore();
  } catch {
    /* ignore */
  }

  // Footer
  const date = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  ctx.fillStyle = "#1C1A17";
  ctx.globalAlpha = 0.6;
  ctx.font = "600 38px Outfit, system-ui, sans-serif";
  ctx.fillText("PIXIE.CO", fx, CARD_H - 130);
  ctx.textAlign = "right";
  ctx.fillText(date.toUpperCase(), CARD_W - fx, CARD_H - 130);
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";

  ctx.fillStyle = p.hex;
  roundRect(ctx, fx, CARD_H - 100, CARD_W - fx * 2, 14, 7);
  ctx.fill();

  grain(ctx);
}
