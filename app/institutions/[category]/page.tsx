import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "../../components/Header";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/institutions/categories";
import { CITIES } from "@/lib/institutions/cities";
import { loadCategory } from "@/lib/institutions/loader";
import { categoryJsonLd } from "@/lib/institutions/seo";

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) return { title: "未找到類別 | 台灣醫療入口" };
  const all = loadCategory(category);
  const count = all.length;
  return {
    title: `全台${meta.label}一覽（共 ${count} 筆） | 台灣醫療入口`,
    description: `${meta.description}。全台共 ${count} 筆，依 22 縣市瀏覽，提供機構名稱、地址與電話。`,
    alternates: {
      canonical: `https://tw16.net/institutions/${category}`,
    },
    openGraph: {
      title: `全台${meta.label}一覽 | 台灣醫療入口`,
      description: `${meta.description}。全台共 ${count} 筆`,
      url: `https://tw16.net/institutions/${category}`,
      type: "website",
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
  const cityCount = new Map<string, number>();
  list.forEach((i) => cityCount.set(i.city, (cityCount.get(i.city) ?? 0) + 1));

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
        <p className="text-sm text-slate-400 mb-8">共收錄 {list.length} 筆，來源：{meta.source}</p>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-8">
          <p className="text-sm font-bold text-slate-500 mb-3">📍 依縣市瀏覽</p>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((city) => {
              const n = cityCount.get(city) ?? 0;
              return (
                <Link
                  key={city}
                  href={`/institutions/${category}/${encodeURIComponent(city)}`}
                  className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                >
                  {city}
                  {n > 0 && <span className="ml-1 text-xs text-slate-400">({n})</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {list.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800">
            此類別尚未匯入資料。請先執行 ETL 將 CSV 匯入 <code className="mx-1 px-1.5 py-0.5 bg-white rounded text-xs">data/institutions/{category}.json</code>。
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {list.slice(0, 100).map((i, idx) => (
              <article key={idx} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <h3 className="font-serif text-lg font-bold text-slate-900">{i.name}</h3>
                <p className="text-sm text-slate-600 mt-2">{i.address}</p>
                <p className="text-sm text-slate-500 mt-1">電話：{i.phone || "—"}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}