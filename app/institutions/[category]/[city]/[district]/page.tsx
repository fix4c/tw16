import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/app/components/Header";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/institutions/categories";
import { CITIES, normalizeCity } from "@/lib/institutions/cities";
import { loadCategory, filterByCity } from "@/lib/institutions/loader";
import { resolveDistrict, filterByDistrict, districtCounts } from "@/lib/institutions/districts";
import { categoryCityJsonLd } from "@/lib/institutions/seo";

const PAGE_LIMIT = 300;

type P = { category: string; city: string; district: string };

export async function generateStaticParams() {
  const out: P[] = [];
  for (const cat of CATEGORIES) {
    const seen = new Set<string>();
    for (const i of loadCategory(cat.slug)) {
      if (!(CITIES as readonly string[]).includes(i.city)) continue;
      const d = resolveDistrict(i);
      if (!d) continue;
      const key = i.city + "|" + d;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ category: cat.slug, city: i.city, district: d });
    }
  }
  return out;
}

function decode(p: P) {
  return {
    category: p.category,
    city: normalizeCity(decodeURIComponent(p.city)),
    district: decodeURIComponent(p.district).replace(/台/g, "臺"),
  };
}

export async function generateMetadata({ params }: { params: Promise<P> }): Promise<Metadata> {
  const { category, city, district } = decode(await params);
  const meta = CATEGORY_MAP.get(category);
  if (!meta) return { title: "未找到類別 | 台灣醫療入口" };
  const count = filterByDistrict(filterByCity(loadCategory(category), city), district).length;
  const url = `https://tw16.net/institutions/${category}/${encodeURIComponent(city)}/${encodeURIComponent(district)}`;
  return {
    title: `${city}${district}${meta.label}（共 ${count} 家） | 台灣醫療入口`,
    description: `${city}${district}共 ${count} 家${meta.label}，提供機構名稱、地址與電話。資料來自${meta.source}。`,
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: url },
    openGraph: {
      title: `${city}${district}${meta.label} | 台灣醫療入口`,
      description: `${city}${district}共 ${count} 家${meta.label}`,
      url,
      type: "website",
    },
  };
}

export default async function DistrictPage({ params }: { params: Promise<P> }) {
  const { category, city, district } = decode(await params);
  const meta = CATEGORY_MAP.get(category);
  if (!meta) notFound();
  if (!(CITIES as readonly string[]).includes(city)) notFound();

  const cityList = filterByCity(loadCategory(category), city);
  const list = filterByDistrict(cityList, district);
  if (list.length === 0) notFound();

  const siblings = districtCounts(cityList);
  const visible = list.slice(0, PAGE_LIMIT);
  const hasMore = list.length > PAGE_LIMIT;
  const cityHref = `/institutions/${category}/${encodeURIComponent(city)}`;

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryCityJsonLd(meta, `${city}${district}`, list)) }}
      />
      <Header />
      <section className="max-w-5xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6 flex-wrap gap-y-1">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href="/institutions" className="hover:text-teal-600">機構總覽</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href={`/institutions/${category}`} className="hover:text-teal-600">{meta.label}</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href={cityHref} className="hover:text-teal-600">{city}</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{district}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          {city}{district} {meta.label}
        </h1>
        <p className="text-slate-600 mb-8">
          共 {list.length.toLocaleString("zh-TW")} 筆{hasMore ? `，以下顯示前 ${PAGE_LIMIT} 筆` : ""}。來源：{meta.source}。
        </p>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-8">
          <p className="text-sm font-bold text-slate-500 mb-3">🏘️ 切換「{city}」的行政區</p>
          <div className="flex flex-wrap gap-2">
            {siblings.map(([d, n]) => (
              <Link
                key={d}
                href={`${cityHref}/${encodeURIComponent(d)}`}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  d === district
                    ? "bg-teal-50 border-teal-200 text-teal-700 font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700"
                }`}
              >
                {d}
                <span className="ml-1 text-xs text-slate-400">{n.toLocaleString("zh-TW")}</span>
              </Link>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">
            <Link href={cityHref} className="text-teal-600 hover:underline">← 回到 {city} 全部{meta.label}</Link>
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {visible.map((i, idx) => (
            <article key={idx} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-slate-900">{i.name}</h3>
              <p className="text-sm text-slate-600 mt-2">{i.address}</p>
              <p className="text-sm text-slate-500 mt-1">電話：{i.phone || "—"}</p>
            </article>
          ))}
        </div>
        {hasMore && (
          <div className="text-center text-sm text-slate-400 mt-8">
            還有 {(list.length - PAGE_LIMIT).toLocaleString("zh-TW")} 筆未顯示。
          </div>
        )}
      </section>
    </main>
  );
}
