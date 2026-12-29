import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../components/Header";
import { ContentHubLinks } from "../components/ContentHubLinks";
import rawData from "@/data/diseases.json";

type Disease = {
  slug: string;
  name: string;
  englishName: string;
  category: string;
  summary: string;
};

const diseases = rawData as Disease[];

export const metadata: Metadata = {
  title: "疾病知識庫 | 台灣醫療入口",
  description: "收錄常見疾病的症狀、成因、治療與就醫警訊。涵蓋高血壓、糖尿病、感冒等常見疾病，協助你快速了解並就醫。",
  alternates: { canonical: "https://tw16.net/diseases" },
  openGraph: {
    title: "疾病知識庫 | 台灣醫療入口",
    description: "收錄常見疾病的症狀、成因、治療與就醫警訊。",
    url: "https://tw16.net/diseases",
    type: "website",
    siteName: "tw16.net 台灣醫療網",
    locale: "zh_TW",
    images: [
      {
        url: "https://tw16.net/og-default.png",
        width: 1200,
        height: 630,
        alt: "疾病知識庫 | tw16.net",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "疾病知識庫 | 台灣醫療入口",
    description: "收錄常見疾病的症狀、成因、治療與就醫警訊。",
    images: ["https://tw16.net/og-default.png"],
  },
};

export default function DiseasesIndexPage() {
  const byCategory = new Map<string, Disease[]>();
  diseases.forEach((d) => {
    if (!byCategory.has(d.category)) byCategory.set(d.category, []);
    byCategory.get(d.category)!.push(d);
  });

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-4xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">疾病知識庫</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          疾病知識庫
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          收錄常見疾病的症狀、成因、治療選項與就醫警訊。點選疾病可看完整說明。
          本文僅供衛教參考，不能取代醫師診斷與治療。
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 text-sm text-amber-800">
          目前收錄 {diseases.length} 個疾病，持續擴充中。
        </div>

        {[...byCategory.entries()].map(([category, list]) => (
          <section key={category} className="mb-8">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-4">
              {category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {list.map((d) => (
                <Link
                  key={d.slug}
                  href={`/diseases/${d.slug}`}
                  className="block bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-teal-400 hover:shadow-md transition-all group"
                >
                  <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-teal-700 mb-1">
                    {d.name}
                  </h3>
                  <p className="text-xs text-slate-400 mb-2">{d.englishName}</p>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {d.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
              <ContentHubLinks current="diseases" />
</section>
    </main>
  );
}
