import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "../../components/Header";
import { CATEGORIES, CATEGORY_MAP, CATEGORY_RELATED, CATEGORY_INTRO } from "@/lib/institutions/categories";
import type { CategoryMeta } from "@/lib/institutions/categories";
import { CITIES } from "@/lib/institutions/cities";
import { loadCategory, filterByCity } from "@/lib/institutions/loader";
import { districtCounts, shouldHaveDistrictPage } from "@/lib/institutions/districts";
import { categoryJsonLd } from "@/lib/institutions/seo";

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

function countByCity(list: { city: string }[]) {
  const counts = new Map<string, number>();
  list.forEach((i) => counts.set(i.city, (counts.get(i.city) ?? 0) + 1));
  return counts;
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) return { title: "未找到類別 | 台灣醫療入口" };
  const all = loadCategory(category);
  const count = all.length;
  const cities = countByCity(all).size;
  const full = cities >= CITIES.length;
  const title = full
    ? `全台${meta.label}一覽（共 ${count} 筆） | 台灣醫療入口`
    : `${meta.label}一覽（共 ${count} 筆，涵蓋 ${cities} 縣市） | 台灣醫療入口`;
  const description = full
    ? `${meta.description}。全台共 ${count} 筆，依 22 縣市瀏覽，提供機構名稱、地址與電話。`
    : `${meta.description}。目前收錄 ${count} 筆，涵蓋 ${cities} 個縣市，提供機構名稱、地址與電話。`;
  return {
    title,
    description,
    alternates: {
      canonical: `https://tw16.net/institutions/${category}`,
    },
    openGraph: {
      title: full ? `全台${meta.label}一覽 | 台灣醫療入口` : `${meta.label}一覽 | 台灣醫療入口`,
      description,
      url: `https://tw16.net/institutions/${category}`,
      type: "website",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: full ? `全台${meta.label}一覽 | tw16.net` : `${meta.label}一覽 | tw16.net`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: full ? `全台${meta.label}一覽 | 台灣醫療入口` : `${meta.label}一覽 | 台灣醫療入口`,
      description,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) {
    return (
      <main className="min-h-screen flex flex-col bg-slate-50">
        <Header />
        <section className="max-w-5xl mx-auto px-6 py-12 w-full flex-1">
          <p className="text-slate-600">未找到類別：{category}</p>
          <Link href="/institutions" className="text-teal-600 hover:underline">← 返回總覽</Link>
        </section>
      </main>
    );
  }

  const list = loadCategory(category);
  const counts = countByCity(list);
  const withData = CITIES.filter((c) => (counts.get(c) ?? 0) > 0);
  const withoutData = CITIES.filter((c) => (counts.get(c) ?? 0) === 0);
  const partial = withData.length > 0 && withData.length < CITIES.length;

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryJsonLd(meta)) }}
      />
      <Header />
      <section className="max-w-5xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href="/institutions" className="hover:text-teal-600">機構總覽</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{meta.label}</span>
        </nav>

        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{meta.icon}</span>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900">{meta.label}</h1>
        </div>
        <p className="text-slate-600 mb-2">{meta.description}</p>
        <div className="mb-8">
          <p className="text-sm text-slate-400">
            共收錄 {list.length.toLocaleString("zh-TW")} 筆・涵蓋 {withData.length}/{CITIES.length} 縣市・來源：{meta.source}
          </p>
          {partial && (
            <p className="text-sm text-amber-700 mt-1">
              目前資料涵蓋 {withData.length} 個縣市，其餘縣市的資料正在陸續補充中。
            </p>
          )}
        </div>

        {CATEGORY_INTRO[category] && (
          <div className="mb-8 bg-teal-50/60 border border-teal-100 rounded-2xl p-6">
            <p className="text-xs font-bold text-teal-700 mb-2">📖 關於{meta.label}</p>
            <p className="text-sm text-slate-700 leading-relaxed">{CATEGORY_INTRO[category]}</p>
          </div>
        )}

        {list.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800">
            此類別的資料整理中，之後會陸續開放，歡迎稍後再回來。
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            {withData.length > 0 && (
              <details className="mb-4 pb-4 border-b border-slate-100">
                <summary className="cursor-pointer text-sm font-bold text-slate-600 hover:text-teal-700">
                  📊 各縣市機構數量摘要（點擊展開，依筆數排序）
                </summary>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {withData
                    .slice()
                    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0))
                    .map((city) => (
                      <Link
                        key={city}
                        href={`/institutions/${category}/${encodeURIComponent(city)}`}
                        className="flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-teal-50 rounded-lg text-sm transition-colors"
                      >
                        <span className="text-slate-700 font-medium">{city}</span>
                        <span className="text-slate-500 tabular-nums">
                          {(counts.get(city) ?? 0).toLocaleString("zh-TW")}
                        </span>
                      </Link>
                    ))}
                </div>
              </details>
            )}
<p className="text-sm font-bold text-slate-500 mb-1">📍 依縣市瀏覽（由北而南、由西而東）</p>
            <p className="text-xs text-slate-400 mb-4">點縣市看全部，或展開「行政區」直接選擇鄉鎮市區。</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 items-start">
              {withData.map((city) => {
                const districts = districtCounts(filterByCity(list, city));
                return (
                  <div
                    key={city}
                    className="bg-slate-50 border border-slate-200 rounded-xl hover:border-teal-400 transition-colors"
                  >
                    <Link
                      href={`/institutions/${category}/${encodeURIComponent(city)}`}
                      className="group block px-4 py-3"
                    >
                      <span className="block font-bold text-slate-900 group-hover:text-teal-700">{city}</span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {(counts.get(city) ?? 0).toLocaleString("zh-TW")} 筆
                      </span>
                    </Link>
                    {districts.length > 0 && (
                      <details className="border-t border-slate-200 px-4 py-2">
                        <summary className="cursor-pointer text-xs font-bold text-slate-500 hover:text-teal-700">
                          行政區（{districts.length}）
                        </summary>
                        <div className="flex flex-wrap gap-1.5 mt-2 pb-1">
                          {districts.map(([d, n]) => {
                            const hasPage = shouldHaveDistrictPage(category, n);
                            if (!hasPage) {
                              return (
                                <span
                                  key={d}
                                  className="px-2 py-1 text-xs rounded-md border bg-slate-50 border-slate-100 text-slate-400"
                                  title="此區機構請見縣市頁"
                                >
                                  {d}
                                  <span className="ml-1 text-slate-400">{n.toLocaleString("zh-TW")}</span>
                                </span>
                              );
                            }
                            return (
                              <Link
                                key={d}
                                href={`/institutions/${category}/${encodeURIComponent(city)}/${encodeURIComponent(d)}`}
                                className="px-2 py-1 text-xs rounded-md border bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                              >
                                {d}
                                <span className="ml-1 text-slate-400">{n.toLocaleString("zh-TW")}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </details>
                    )}
                  </div>
                );
              })}
            </div>
            {withoutData.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 mb-2">尚無資料的縣市</p>
                <div className="flex flex-wrap gap-2">
                  {withoutData.map((city) => (
                    <span
                      key={city}
                      className="px-3 py-1 text-xs text-slate-400 bg-slate-50 border border-slate-100 rounded-lg"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      
        {/* 相關類別 */}
        {(() => {
          const relatedSlugs = CATEGORY_RELATED[category] || [];
          const related = relatedSlugs
            .map((s) => CATEGORY_MAP.get(s))
            .filter((c): c is CategoryMeta => !!c);
          if (related.length === 0) return null;
          return (
            <div className="mt-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <p className="text-sm font-bold text-slate-500 mb-3">🔗 相關類別</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {related.map((rc) => {
                  const rcList = loadCategory(rc.slug);
                  return (
                    <Link
                      key={rc.slug}
                      href={`/institutions/${rc.slug}`}
                      className="block p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-teal-400 transition-colors group"
                    >
                      <span className="block font-bold text-slate-900 group-hover:text-teal-700">
                        {rc.icon} {rc.shortLabel}
                      </span>
                      <span className="block text-xs text-slate-500 mt-1">
                        共 {rcList.length.toLocaleString("zh-TW")} 筆
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })()}
</section>
    </main>
  );
}
