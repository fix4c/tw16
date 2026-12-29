import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../components/Header";
import { ContentHubLinks } from "../components/ContentHubLinks";
import rawData from "@/data/symptom-guide.json";

type Symptom = {
  slug: string;
  name: string;
  englishName: string;
  category: string;
  summary: string;
};

const symptoms = rawData as Symptom[];

export const metadata: Metadata = {
  title: "症狀百科：常見症狀原因、對應科別與就醫時機 | 台灣醫療入口",
  description: "整理台灣常見 30 個症狀的常見原因、對應科別與就醫時機。幫助你了解症狀、選對科別。",
  alternates: { canonical: "https://tw16.net/symptoms" },
  openGraph: {
    title: "症狀百科 | 台灣醫療入口",
    description: "整理台灣常見 30 個症狀的常見原因、對應科別與就醫時機。",
    url: "https://tw16.net/symptoms",
    type: "website",
    siteName: "tw16.net 台灣醫療網",
    locale: "zh_TW",
    images: [
      {
        url: "https://tw16.net/og-default.png",
        width: 1200,
        height: 630,
        alt: "症狀百科 | tw16.net",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "症狀百科 | 台灣醫療入口",
    description: "整理台灣常見 30 個症狀的常見原因、對應科別與就醫時機。",
    images: ["https://tw16.net/og-default.png"],
  },
};

export default function SymptomsIndexPage() {
  const byCategory = new Map<string, Symptom[]>();
  symptoms.forEach((s) => {
    if (!byCategory.has(s.category)) byCategory.set(s.category, []);
    byCategory.get(s.category)!.push(s);
  });

  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-4xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">症狀百科</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          症狀百科
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          整理台灣常見 {symptoms.length} 個症狀的常見原因、對應科別與就醫時機。
          不知道該看哪一科？可以先從症狀開始了解。
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 text-sm text-amber-800">
          本文僅供衛教參考，不能取代醫師診斷。若症狀緊急請撥打 119。
        </div>

        {[...byCategory.entries()].map(([category, list]) => (
          <section key={category} className="mb-8">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-4">
              {category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {list.map((s) => (
                <Link
                  key={s.slug}
                  href={`/symptoms/${s.slug}`}
                  className="block bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-teal-400 hover:shadow-md transition-all group"
                >
                  <h3 className="font-serif text-lg font-bold text-slate-900 group-hover:text-teal-700 mb-1">
                    {s.name}
                  </h3>
                  <p className="text-xs text-slate-400 mb-2">{s.englishName}</p>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {s.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
              <ContentHubLinks current="symptoms" />
</section>
    </main>
  );
}
