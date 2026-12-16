import fs from "node:fs";

const files = [
  "data/institutions/blood-donation.json",
  "data/institutions/nursery.json",
];

for (const f of files) {
  const j = JSON.parse(fs.readFileSync(f, "utf8"));
  const before = j.institutions.length;
  j.institutions = j.institutions.filter(x => x.name || x.address);
  j.count = j.institutions.length;
  j.updatedAt = new Date().toISOString();
  fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n", "utf8");
  console.log(`${f}: ${before} → ${j.count} (removed ${before - j.count})`);
}
