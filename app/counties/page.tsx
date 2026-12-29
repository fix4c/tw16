import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../components/Header";
import { ContentHubLinks } from "../components/ContentHubLinks";
import rawData from "@/data/counties.json";

type County = {
  county: string;
  slug: string;
  population: number;
  total: number;
  perTenThousand: number;
};

const counties = rawData as County[];

export const metadata: Metadata = {
  title: "縣市醫療資源報告：22 縣市機構總數與人均密度 | 台灣醫療入口",
  description: "整理台灣 22 縣市的醫療機構總數、各類分布與每萬人密度。了解各縣市醫療資源概況。",
  alternates: { canonical: "https://tw16.net/counties" },
  openGraph: {
    title: "縣市醫療資源報告 | 台灣醫療入口",
    description: "整理台灣 22 縣市的醫療機構總數、各類分布與每萬人密度。",
    url: "https://tw16.net/counties",
    type: "website",
    siteName: "tw16.net 台灣醫療網",
    locale: "zh_TW",
    images: [
      {
        url: "https://tw16.net/og-default.png",
        width: 1200,
        height: 630,
        alt: "縣市醫療資源報告 | tw16.net",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "縣市醫療資源報告 | 台灣醫療入口",
    description: "整理台灣 22 縣市的醫療機構總數、各類分布與每萬人密度。",
    images: ["https://tw16.net/og-default.png"],
  },
};

export default function CountiesIndexPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-4xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">縣市醫療資源</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          縣市醫療資源報告
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          整理台灣 22 縣市的醫療機構總數、各類分布與每萬人密度。
          依人口由多到少排序。
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 text-sm text-amber-800">
          資料來源：衛生福利部、健保署開放資料、內政部戶政司。僅供參考。
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {counties.map((c) => (
            <Link
              key={c.slug}
              href={`/counties/${c.slug}`}
              className="block bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-teal-400 hover:shadow-md transition-all group"
            >
              <h2 className="font-serif text-lg font-bold text-slate-900 group-hover:text-teal-700 mb-1">
                {c.county}
              </h2>
              <p className="text-xs text-slate-400 mb-2">
                人口 {c.population.toLocaleString()} 人
              </p>
              <p className="text-sm text-slate-600">
                機構 {c.total.toLocaleString()} 家｜每萬人 {c.perTenThousand} 家
              </p>
            </Link>
          ))}
        </div>
              <ContentHubLinks current="counties" />
</section>
    </main>
  );
}
