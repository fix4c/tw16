import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "../../../components/Header";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/institutions/categories";
import { CITIES, normalizeCity } from "@/lib/institutions/cities";
import { loadCategory, filterByCity } from "@/lib/institutions/loader";
import { districtCounts } from "@/lib/institutions/districts";
import { categoryCityJsonLd } from "@/lib/institutions/seo";

const PAGE_LIMIT = 200;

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
  const canonicalUrl = `https://tw16.net/institutions/${category}/${encodeURIComponent(c)}`;
  return {
    title: `${c}${meta.label}推薦（共 ${count} 家） | 台灣醫療入口`,
    description: `${c}共 ${count} 家${meta.label}，提供機構名稱、地址與電話。資料來自${meta.source}。`,
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${c}${meta.label}推薦 | 台灣醫療入口`,
      description: `${c}共 ${count} 家${meta.label}`,
      url: canonicalUrl,
      type: "website",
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
  const visible = list.slice(0, PAGE_LIMIT);
  const hasMore = list.length > PAGE_LIMIT;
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
          <Link href={`/institutions/${category}`} className="hover:text-teal-600">{meta.label}</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{cityName}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          {cityName} {meta.label}
        </h1>
        <p className="text-slate-600 mb-2">
          共 {list.length} 筆{hasMore ? `，以下顯示前 ${PAGE_LIMIT} 筆` : ""}。來源：{meta.source}。
        </p>
        <p className="text-sm text-slate-400 mb-8">
          {hasMore ? (
            <>資料量較大，請由下方「行政區」選擇鄉鎮市區，查看該區完整名單。</>
          ) : (
            <>資料由開放平台同步，如發現錯誤請<a href="/disclaimer" className="text-teal-600 hover:underline mx-1">回報</a>。</>
          )}
        </p>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-4">
          <p className="text-sm font-bold text-slate-500 mb-3">📍 切換縣市（由北而南、由西而東）</p>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((c) => (
              <Link
                key={c}
                href={`/institutions/${category}/${encodeURIComponent(c)}`}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  c === cityName
                    ? "bg-teal-50 border-teal-200 text-teal-700 font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>
        </div>

        {districts.length > 0 && (
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-8">
            <p className="text-sm font-bold text-slate-500 mb-3">🏘️ 選擇行政區（鄉鎮市區）</p>
            <div className="flex flex-wrap gap-2">
              {districts.map(([d, n]) => (
                <Link
                  key={d}
                  href={`/institutions/${category}/${encodeURIComponent(cityName)}/${encodeURIComponent(d)}`}
                  className="px-3 py-1.5 text-sm rounded-lg border bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                >
                  {d}
                  <span className="ml-1 text-xs text-slate-400">{n.toLocaleString("zh-TW")}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {list.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800">
            {cityName}目前無「{meta.label}」資料。可先回 <Link href={`/institutions/${category}`} className="underline">全國總覽</Link> 瀏覽其他縣市。
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              {visible.map((i, idx) => (
                <article key={idx} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <h3 className="font-serif text-lg font-bold text-slate-900">{i.name}</h3>
                  <p className="text-sm text-slate-600 mt-2">{i.address}</p>
                  <p className="text-sm text-slate-500 mt-1">電話：{i.phone || "—"}</p>
                  {i.district && (
                    <p className="text-xs text-slate-400 mt-2">行政區：{i.district}</p>
                  )}
                </article>
              ))}
            </div>
            {hasMore ? (
              <div className="text-center text-sm text-slate-400 mt-8">
                還有 {list.length - PAGE_LIMIT} 筆未顯示，請由上方選擇行政區查看完整名單。
              </div>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}
