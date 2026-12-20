import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/app/components/Header";
import { PagedGrid } from "@/app/components/PagedGrid";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/institutions/categories";
import { CITIES, normalizeCity } from "@/lib/institutions/cities";
import { loadCategory, filterByCity } from "@/lib/institutions/loader";
import { resolveDistrict, filterByDistrict, districtCounts, shouldHaveDistrictPage } from "@/lib/institutions/districts";
import { categoryDistrictJsonLd } from "@/lib/institutions/seo";

type P = { category: string; city: string; district: string };

export async function generateStaticParams() {
  const out: P[] = [];
  for (const cat of CATEGORIES) {
    const list = loadCategory(cat.slug);
    const counts = new Map<string, number>();
    for (const i of list) {
      if (!(CITIES as readonly string[]).includes(i.city)) continue;
      const d = resolveDistrict(i);
      if (!d) continue;
      const key = i.city + "|" + d;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    for (const [key, count] of counts) {
      if (!shouldHaveDistrictPage(cat.slug, count)) continue;
      const sep = key.indexOf("|");
      out.push({ category: cat.slug, city: key.slice(0, sep), district: key.slice(sep + 1) });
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
  const url = "https://tw16.net/institutions/" + category + "/" + encodeURIComponent(city) + "/" + encodeURIComponent(district);
  return {
    title: city + district + meta.label + "一覽（共 " + count + " 筆） | 台灣醫療入口",
    description: city + district + "共 " + count + " 筆" + meta.label + "，提供機構名稱、地址與電話。資料來源：" + meta.source + "。",
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: url },
    openGraph: {
      title: city + district + meta.label + " | 台灣醫療入口",
      description: city + district + "共 " + count + " 筆" + meta.label,
      url,
      type: "website",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: city + district + meta.label + " | tw16.net",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: city + district + meta.label + " | 台灣醫療入口",
      description: city + district + "共 " + count + " 筆" + meta.label,
      images: ["https://tw16.net/og-default.png"],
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
  const cityHref = "/institutions/" + category + "/" + encodeURIComponent(city);

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryDistrictJsonLd(meta, city, district, list)) }}
      />
      <Header />
      <section className="max-w-5xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6 flex-wrap gap-y-1">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href="/institutions" className="hover:text-teal-600">機構總覽</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href={"/institutions/" + category} className="hover:text-teal-600">{meta.label}</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href={cityHref} className="hover:text-teal-600">{city}</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{district}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          {city}{district} {meta.label}
        </h1>
        <p className="text-slate-600 mb-8">
          共 {list.length.toLocaleString("zh-TW")} 筆。資料來源：{meta.source}。
        </p>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-8">
          <p className="text-sm font-bold text-slate-500 mb-3">📁 切換{city}的行政區</p>
          <div className="flex flex-wrap gap-2">
            {siblings.map(([d, n]) => {
              if (!shouldHaveDistrictPage(category, n)) {
                return (
                  <span
                    key={d}
                    className="px-3 py-1.5 text-sm rounded-lg border bg-slate-50 border-slate-100 text-slate-400"
                    title="此區機構請見縣市頁"
                  >
                    {d}
                    <span className="ml-1 text-xs text-slate-400">{n.toLocaleString("zh-TW")}</span>
                  </span>
                );
              }
              return (
                <Link
                  key={d}
                  href={cityHref + "/" + encodeURIComponent(d)}
                  className={
                    "px-3 py-1.5 text-sm rounded-lg border transition-colors " +
                    (d === district
                      ? "bg-teal-50 border-teal-200 text-teal-700 font-bold"
                      : "bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700")
                  }
                >
                  {d}
                  <span className="ml-1 text-xs text-slate-400">{n.toLocaleString("zh-TW")}</span>
                </Link>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 mt-3">
            <Link href={cityHref} className="text-teal-600 hover:underline">← 返回 {city} 全部{meta.label}</Link>
          </p>
        </div>

        <PagedGrid items={list} category={category} pageSize={30} />
      </section>
    </main>
  );
}
