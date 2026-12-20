import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "../../../components/Header";
import { PagedGrid } from "@/app/components/PagedGrid";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/institutions/categories";
import { CITIES, normalizeCity } from "@/lib/institutions/cities";
import { loadCategory, filterByCity } from "@/lib/institutions/loader";
import { districtCounts, shouldHaveDistrictPage } from "@/lib/institutions/districts";
import { categoryCityJsonLd } from "@/lib/institutions/seo";


const NAV_THRESHOLD = 500;
export async function generateStaticParams() {
  const out: { category: string; city: string }[] = [];
  for (const cat of CATEGORIES) {
    for (const city of CITIES) {
      out.push({ category: cat.slug, city });
    }
  }
  return out;
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; city: string }> }): Promise<Metadata> {
  const { category, city } = await params;
  const meta = CATEGORY_MAP.get(category);
  const c = normalizeCity(decodeURIComponent(city));
  if (!meta) return { title: "未找到類別 | 台灣醫療入口" };
  const list = filterByCity(loadCategory(category), c);
  const count = list.length;
  const canonicalUrl = "https://tw16.net/institutions/" + category + "/" + encodeURIComponent(c);
  return {
    title: c + meta.label + "一覽（共 " + count + " 筆） | 台灣醫療入口",
    description: c + "共 " + count + " 筆" + meta.label + "，提供機構名稱、地址與電話。資料來源：" + meta.source + "。",
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: c + meta.label + "一覽 | 台灣醫療入口",
      description: c + "共 " + count + " 筆" + meta.label,
      url: canonicalUrl,
      type: "website",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: c + meta.label + "一覽 | tw16.net",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: c + meta.label + "一覽 | 台灣醫療入口",
      description: c + "共 " + count + " 筆" + meta.label,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function CategoryCityPage({ params }: { params: Promise<{ category: string; city: string }> }) {
  const { category, city } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) notFound();

  const cityName = normalizeCity(decodeURIComponent(city));
  if (!(CITIES as readonly string[]).includes(cityName)) notFound();

  const list = filterByCity(loadCategory(category), cityName);
  const districts = districtCounts(list);

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryCityJsonLd(meta, cityName, list)) }}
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
          <span className="text-teal-700">{cityName}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          {cityName} {meta.label}
        </h1>
        <p className="text-slate-600 mb-2">
          共 {list.length} 筆。資料來源：{meta.source}。
        </p>
        <p className="text-sm text-slate-400 mb-8">
          資料為公開資訊整理，如有錯誤或遺漏<a href="/disclaimer" className="text-teal-600 hover:underline mx-1">回報</a>。
        </p>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-4">
          <p className="text-sm font-bold text-slate-500 mb-3">📍 切換縣市（由北而南、由西而東）</p>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((c) => (
              <Link
                key={c}
                href={"/institutions/" + category + "/" + encodeURIComponent(c)}
                className={
                  "px-3 py-1.5 text-sm rounded-lg border transition-colors " +
                  (c === cityName
                    ? "bg-teal-50 border-teal-200 text-teal-700 font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700")
                }
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        {districts.length > 0 && (
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-8">
            <p className="text-sm font-bold text-slate-500 mb-3">📁 行政區（快速篩選）</p>
            <p className="text-xs text-slate-400 mb-3">可點的行政區有獨立頁面；灰色的行政區筆數少，機構已列於下方完整列表。</p>
            <div className="flex flex-wrap gap-2">
              {districts.map(([d, n]) => {
                const hasPage = shouldHaveDistrictPage(category, n);
                if (!hasPage) {
                  return (
                    <span
                      key={d}
                      className="px-3 py-1.5 text-sm rounded-lg border bg-slate-50 border-slate-100 text-slate-400"
                      title="此區機構請見下方列表"
                    >
                      {d}
                      <span className="ml-1 text-xs text-slate-400">{n.toLocaleString("zh-TW")}</span>
                    </span>
                  );
                }
                return (
                  <Link
                    key={d}
                    href={"/institutions/" + category + "/" + encodeURIComponent(cityName) + "/" + encodeURIComponent(d)}
                    className="px-3 py-1.5 text-sm rounded-lg border bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                  >
                    {d}
                    <span className="ml-1 text-xs text-slate-400">{n.toLocaleString("zh-TW")}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {list.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800">
            {cityName}目前尚無{meta.label}資料。可至 <Link href={"/institutions/" + category} className="underline">全台機構總覽</Link> 查看其他縣市。
          </div>
        ) : list.length > NAV_THRESHOLD ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <p className="text-sm font-bold text-slate-500 mb-1">📁 依行政區瀏覽</p>
            <p className="text-xs text-slate-400 mb-4">
              {cityName}共 {list.length.toLocaleString("zh-TW")} 筆{meta.label}，依行政區分散於 {districts.length} 個區域。請選擇行政區查看完整列表。
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {districts.map(([d, n]) => {
                const hasPage = shouldHaveDistrictPage(category, n);
                if (!hasPage) {
                  return (
                    <span
                      key={d}
                      className="block px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-400"
                      title="此區機構筆數較少，請由縣市頁查看"
                    >
                      <span className="block font-bold">{d}</span>
                      <span className="block text-xs mt-0.5">{n.toLocaleString("zh-TW")} 筆</span>
                    </span>
                  );
                }
                return (
                  <Link
                    key={d}
                    href={"/institutions/" + category + "/" + encodeURIComponent(cityName) + "/" + encodeURIComponent(d)}
                    className="block px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-teal-400 transition-colors group"
                  >
                    <span className="block font-bold text-slate-900 group-hover:text-teal-700">{d}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">{n.toLocaleString("zh-TW")} 筆</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <PagedGrid items={list} category={category} pageSize={30} />
        )}
      </section>
    </main>
  );
}
