import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "../../../components/Header";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/institutions/categories";
import { CITIES, normalizeCity } from "@/lib/institutions/cities";
import { loadCategory, filterByCity } from "@/lib/institutions/loader";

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
  if (!meta) return { title: "未找到类别 | 台湾医疗入口" };
  return {
    title: `${c}${meta.label}一览 | 台湾医疗入口`,
    description: `${c}${meta.label}清单，提供机构名称、地址与电话。资料来自${meta.source}。`,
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

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-5xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6 flex-wrap gap-y-1">
          <Link href="/" className="hover:text-teal-600">首页</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href="/institutions" className="hover:text-teal-600">机构总览</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href={`/institutions/${category}`} className="hover:text-teal-600">{meta.label}</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{cityName}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          {cityName} {meta.label}
        </h1>
        <p className="text-slate-600 mb-2">
          共 {list.length} 笔{hasMore ? `，以下显示前 ${PAGE_LIMIT} 笔` : ""}。来源：{meta.source}。
        </p>
        <p className="text-sm text-slate-400 mb-8">
          {hasMore ? (
            <>资料量较大，建议使用<a href="/" className="text-teal-600 hover:underline mx-1">全站搜索</a>或切换到其他县市精确查找。</>
          ) : (
            <>资料由开放平台同步，如发现错误请<a href="/disclaimer" className="text-teal-600 hover:underline mx-1">回报</a>。</>
          )}
        </p>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-8">
          <p className="text-sm font-bold text-slate-500 mb-3">📍 切换县市</p>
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

        {list.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800">
            {cityName}目前无「{meta.label}」资料。可先回 <Link href={`/institutions/${category}`} className="underline">全国总览</Link> 浏览其他县市。
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              {visible.map((i, idx) => (
                <article key={idx} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <h3 className="font-serif text-lg font-bold text-slate-900">{i.name}</h3>
                  <p className="text-sm text-slate-600 mt-2">{i.address}</p>
                  <p className="text-sm text-slate-500 mt-1">电话：{i.phone || "—"}</p>
                  {i.district && (
                    <p className="text-xs text-slate-400 mt-2">行政区：{i.district}</p>
                  )}
                </article>
              ))}
            </div>
            {hasMore ? (
              <div className="text-center text-sm text-slate-400 mt-8">
                还有 {list.length - PAGE_LIMIT} 笔未显示，请使用 <a href="/" className="text-teal-600 underline">全站搜索</a> 精确查找。
              </div>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}