import type { SceneFlower as BedFlower } from "@/components/GardenScene";

/**
 * Static build only: a shared garden travels inside its own link, since
 * there is no server to look a token up. Compact JSON, base64url-encoded.
 */
type Packed = { n: string; f: [string, number, number][] };

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string) {
  const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

export function packGarden(ownerName: string, flowers: BedFlower[]) {
  const packed: Packed = {
    n: ownerName,
    f: flowers.map(f => [f.courseName, f.flowerType, new Date(f.bloomedAt).getTime()]),
  };
  return toBase64Url(JSON.stringify(packed));
}

export function unpackGarden(code: string): { ownerName: string; flowers: BedFlower[] } | null {
  try {
    const p = JSON.parse(fromBase64Url(code)) as Packed;
    if (typeof p.n !== "string" || !Array.isArray(p.f)) return null;
    return {
      ownerName: p.n.slice(0, 60),
      flowers: p.f.slice(0, 200).map(([courseName, flowerType, at], i) => ({
        id: i + 1,
        courseName: String(courseName).slice(0, 255),
        flowerType: Number(flowerType) || 1,
        bloomedAt: new Date(Number(at)),
      })),
    };
  } catch {
    return null;
  }
}
