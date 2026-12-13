import fs from "node:fs";
import path from "node:path";
import { CATEGORIES } from "./institutions/categories";
import { loadCategory } from "./institutions/loader";

export function getSiteStats() {
  let clinics = 0;
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "data", "clinics.json"), "utf8");
    clinics = (JSON.parse(raw) as { total?: number }).total ?? 0;
  } catch {
    clinics = 0;
  }
  const categories = CATEGORIES.map((c) => {
    const list = loadCategory(c.slug);
    return {
      slug: c.slug,
      label: c.label,
      icon: c.icon,
      description: c.description,
      source: c.source,
      count: list.length,
      cities: new Set(list.map((i) => i.city)).size,
    };
  });
  return { clinics, categories };
}