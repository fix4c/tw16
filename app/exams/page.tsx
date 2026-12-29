import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../components/Header";
import { ContentHubLinks } from "../components/ContentHubLinks";
import rawData from "@/data/exams.json";

type Exam = {
  slug: string;
  name: string;
  englishName: string;
  summary: string;
};

const exams = rawData as Exam[];

export const metadata: Metadata = {
  title: "檢查解讀：常見醫療檢查目的、流程與正常值 | 台灣醫療入口",
  description: "整理台灣常見 25 個醫療檢查（抽血、影像、內視鏡等）的目的、流程、正常值與注意事項。幫助你看懂檢查報告。",
  alternates: { canonical: "https://tw16.net/exams" },
  openGraph: {
    title: "檢查解讀 | 台灣醫療入口",
    description: "整理台灣常見 25 個醫療檢查（抽血、影像、內視鏡等）的目的、流程、正常值與注意事項。",
    url: "https://tw16.net/exams",
    type: "website",
    siteName: "tw16.net 台灣醫療網",
    locale: "zh_TW",
    images: [
      {
        url: "https://tw16.net/og-default.png",
        width: 1200,
        height: 630,
        alt: "檢查解讀 | tw16.net",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "檢查解讀 | 台灣醫療入口",
    description: "整理台灣常見 25 個醫療檢查（抽血、影像、內視鏡等）的目的、流程、正常值與注意事項。",
    images: ["https://tw16.net/og-default.png"],
  },
};

export default function ExamsIndexPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-4xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">檢查解讀</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          檢查解讀
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          整理台灣常見 {exams.length} 個醫療檢查的目的、流程、正常值與注意事項。
          看懂檢查報告、了解檢查流程，減少就醫焦慮。
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 text-sm text-amber-800">
          本文僅供衛教參考，不能取代醫師解讀。實際判讀請依醫師說明。
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((e) => (
            <Link
              key={e.slug}
              href={`/exams/${e.slug}`}
              className="block bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-teal-400 hover:shadow-md transition-all group"
            >
              <h2 className="font-serif text-lg font-bold text-slate-900 group-hover:text-teal-700 mb-1">
                {e.name}
              </h2>
              <p className="text-xs text-slate-400 mb-2">{e.englishName}</p>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                {e.summary}
              </p>
            </Link>
          ))}
        </div>
              <ContentHubLinks current="exams" />
</section>
    </main>
  );
}
