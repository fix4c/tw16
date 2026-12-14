import fs from "node:fs";
import path from "node:path";
import type { Institution, InstitutionFile } from "./types";

const DATA_DIR = path.join(process.cwd(), "data", "institutions");
const cache = new Map<string, Institution[]>();

export function loadCategory(category: string): Institution[] {
  const hit = cache.get(category);
  if (hit) return hit;
  const file = path.join(DATA_DIR, `${category}.json`);
  if (!fs.existsSync(file)) return [];
  try {
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw) as InstitutionFile;
    const list = Array.isArray(parsed.institutions) ? parsed.institutions : [];
    cache.set(category, list);
    return list;
  } catch {
    return [];
  }
}

export function filterByCity(list: Institution[], city: string): Institution[] {
  return list.filter((i) => i.city === city);
}
