import { Fragment } from "react";
import { HoursGrid } from "./HoursGrid";

export type InstitutionLike = {
  name: string;
  address: string;
  phone?: string;
  city?: string;
  district?: string;
  extra?: object;
};

// 這些類別的資料來源可能有營業時間；沒有資料時顯示「請來電洽詢」
const HOURS_CATEGORIES = new Set(["pharmacy", "health-center", "smoking-cessation", "animal-hospital", "blood-donation"]);

type Detail = { label: string; key: string; suffix?: string };
const BED_DETAILS: Detail[] = [
  { label: "開放床數", key: "beds" },
  { label: "評鑑結果", key: "eval" },
  { label: "合格效期", key: "valid" },
];
const DETAILS: Record<string, Detail[]> = {
  "animal-hospital": [
    { label: "負責獸醫", key: "vet" },
    { label: "證號", key: "license" },
    { label: "業務類別", key: "services" },
  ],
  nursery: [
    { label: "核定收托", key: "capacity", suffix: " 人" },
    { label: "實際收托", key: "actual", suffix: " 人" },
    { label: "評鑑結果", key: "eval" },
  ],
  "nursing-home": BED_DETAILS,
  "postpartum-care": BED_DETAILS,
  "long-term-care": [
    { label: "收容對象", key: "target" },
    { label: "核定床位", key: "beds" },
  ],
};

function clean(v: unknown): string {
  if (typeof v !== "string" && typeof v !== "number") return "";
  const s = String(v).trim();
  return s === "-" || s === "無" ? "" : s;
}

function telHref(phone?: string): string | null {
  const digits = (phone || "").replace(/[^\d+]/g, "");
  return digits.length >= 6 ? `tel:${digits}` : null;
}

export function InstitutionCard({ item, category }: { item: InstitutionLike; category: string }) {
  const ex = (item.extra ?? {}) as Record<string, unknown>;
  const type = clean(ex.type);
  const hours = clean(ex.hours);
  const isBits = /^[01]{21}$/.test(hours);
  const tel = telHref(item.phone);

  const lat = clean(ex.lat);
  const lng = clean(ex.lng);
  const mapQuery = lat && lng ? `${lat},${lng}` : `${item.name} ${item.address}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  const tags: string[] = [];
  if (category === "smoking-cessation") {
    if (clean(ex.medication) === "1") tags.push("服務：給藥");
    if (clean(ex.education) === "1") tags.push("服務：衛教");
  }

  const details = (DETAILS[category] ?? [])
    .map((d) => ({ label: d.label, value: clean(ex[d.key]) ? clean(ex[d.key]) + (d.suffix ?? "") : "" }))
    .filter((d) => d.value);

  return (
    <article className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col">
      {(type || tags.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {type && <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">{type}</span>}
          {tags.map((t) => (
            <span key={t} className="inline-block text-xs font-medium px-2 py-1 rounded-md bg-teal-50 text-teal-700">{t}</span>
          ))}
        </div>
      )}
      <h3 className="font-serif text-lg font-bold text-slate-900">{item.name}</h3>
      <p className="text-sm text-slate-600 mt-2">{item.address}</p>
      <p className="text-sm text-slate-500 mt-1">
        電話：
        {tel ? (
          <a href={tel} className="text-teal-600 hover:underline">{item.phone}</a>
        ) : (
          item.phone || "—"
        )}
      </p>

      {details.length > 0 && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          {details.map((d) => (
            <Fragment key={d.label}>
              <dt className="text-slate-400">{d.label}</dt>
              <dd className="text-slate-700">{d.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}

      {HOURS_CATEGORIES.has(category) &&
        (isBits ? (
          <HoursGrid bits={hours} />
        ) : hours ? (
          <p className="text-sm text-slate-600 mt-3">營業時間：{hours}</p>
        ) : (
          <p className="text-xs text-slate-400 mt-3">營業時間請來電洽詢。</p>
        ))}

      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
        {tel && (
          <a href={tel} className="text-xs font-medium px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 hover:bg-teal-100 transition-colors">
            撥打電話
          </a>
        )}
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200 hover:border-teal-400 hover:text-teal-700 transition-colors"
        >
          在地圖上查看
        </a>
      </div>
    </article>
  );
}