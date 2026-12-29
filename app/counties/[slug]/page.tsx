import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import rawData from "@/data/counties.json";

type County = {
  county: string;
  slug: string;
  population: number;
  total: number;
  perTenThousand: number;
  byCategory: Record<string, number>;
};

const counties = rawData as County[];
const countyMap = new Map(counties.map((c) => [c.slug, c]));

const catLabels: Record<string, string> = {
  "health-center": "衛生所",
  "pharmacy": "藥局",
  "long-term-care": "長照機構",
  "animal-hospital": "動物醫院",
  "nursing-home": "護理之家",
  "postpartum-care": "產後護理之家",
  "nursery": "托嬰中心",
  "blood-donation": "捐血地點",
  "smoking-cessation": "戒菸機構",
  "medical-device": "醫療器材",
  "home-nursing": "居家護理",
  "medical-lab": "醫事檢驗所",
  "mental-rehab": "精神復健機構",
};

export function generateStaticParams() {
  return counties.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const county = countyMap.get(slug);
  if (!county) return { title: "未找到縣市 | 台灣醫療入口" };

  const url = `https://tw16.net/counties/${county.slug}`;
  return {
    title: `${county.county}醫療資源報告：機構總數、各類分布與人均密度 | 台灣醫療入口`,
    description: `${county.county}共收錄 ${county.total.toLocaleString()} 家醫療機構，涵蓋 13 類機構。每萬人 ${county.perTenThousand} 家。`,
    alternates: { canonical: url },
    openGraph: {
      title: `${county.county}醫療資源報告 | 台灣醫療入口`,
      description: `${county.county}共 ${county.total.toLocaleString()} 家醫療機構，每萬人 ${county.perTenThousand} 家。`,
      url,
      type: "article",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: county.county,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${county.county}醫療資源報告 | 台灣醫療入口`,
      description: `${county.county}共 ${county.total.toLocaleString()} 家醫療機構。`,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function CountyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const county = countyMap.get(slug);
  if (!county) notFound();

  const url = `https://tw16.net/counties/${county.slug}`;
  const catEntries = Object.entries(county.byCategory).sort((a, b) => b[1] - a[1]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${county.county}醫療資源報告`,
        description: `${county.county}共 ${county.total.toLocaleString()} 家醫療機構`,
        inLanguage: "zh-TW",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: "https://tw16.net" },
          { "@type": "ListItem", position: 2, name: "縣市醫療資源", item: "https://tw16.net/counties" },
          { "@type": "ListItem", position: 3, name: county.county, item: url },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <section className="max-w-3xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6 flex-wrap gap-y-1">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <Link href="/counties" className="hover:text-teal-600">縣市醫療資源</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{county.county}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          {county.county}醫療資源報告
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          {county.county}設籍人口 {county.population.toLocaleString()} 人，
          共收錄 {county.total.toLocaleString()} 家醫療機構，
          每萬人 {county.perTenThousand} 家。
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-sm text-slate-500 mb-1">設籍人口</p>
            <p className="text-2xl font-bold text-slate-900">{county.population.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-sm text-slate-500 mb-1">機構總數</p>
            <p className="text-2xl font-bold text-slate-900">{county.total.toLocaleString()}</p>
          </div>
        </div>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">各類機構分布</h2>
          <p className="text-xs text-slate-400 mb-3">點類別可看該縣市各類機構的完整清單</p>
          <div className="space-y-2">
            {catEntries.map(([cat, count]) => (
              <Link
                key={cat}
                href={`/institutions/${cat}/${encodeURIComponent(county.county)}`}
                className="flex items-center justify-between py-2 px-2 -mx-2 rounded-lg border-b border-slate-100 last:border-0 hover:bg-teal-50 transition-colors group"
              >
                <span className="text-slate-700 group-hover:text-teal-700">{catLabels[cat] || cat}</span>
                <span className="font-bold text-slate-900">{count.toLocaleString()} 家 →</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6 text-sm text-slate-500">
          <p>
            資料來源：衛生福利部、健保署開放資料、內政部戶政司人口資料。
            本文僅供參考，實際醫療資源請依各機構公告為準。
          </p>
        </div>

        <p className="text-center">
          <Link href="/counties" className="text-teal-600 hover:underline text-sm">
            ← 返回縣市醫療資源
          </Link>
        </p>
      </section>
    </main>
  );
}
