import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../components/Header";
import { ContentHubLinks } from "../components/ContentHubLinks";
import rawData from "@/data/specialties.json";

type Specialty = {
  slug: string;
  name: string;
  englishName: string;
  summary: string;
};

const specialties = rawData as Specialty[];

export const metadata: Metadata = {
  title: "科別導覽：19 科別看什麼、常見疾病與就醫建議 | 台灣醫療入口",
  description: "整理台灣常見 19 個醫療科別的職責、常見疾病、檢查項目與就醫建議。幫助你選對科別、看對醫師。",
  alternates: { canonical: "https://tw16.net/specialties" },
  openGraph: {
    title: "科別導覽 | 台灣醫療入口",
    description: "整理台灣常見 19 個醫療科別的職責、常見疾病、檢查項目與就醫建議。",
    url: "https://tw16.net/specialties",
    type: "website",
    siteName: "tw16.net 台灣醫療網",
    locale: "zh_TW",
    images: [
      {
        url: "https://tw16.net/og-default.png",
        width: 1200,
        height: 630,
        alt: "科別導覽 | tw16.net",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "科別導覽 | 台灣醫療入口",
    description: "整理台灣常見 19 個醫療科別的職責、常見疾病、檢查項目與就醫建議。",
    images: ["https://tw16.net/og-default.png"],
  },
};

export default function SpecialtiesIndexPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-4xl mx-auto px-6 py-10 w-full flex-1">
        <nav className="flex items-center text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-teal-600">首頁</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">科別導覽</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          科別導覽
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          整理台灣常見 {specialties.length} 個醫療科別的職責、常見疾病、檢查項目與就醫建議。
          不知道該看哪一科？可先看各科介紹。
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 text-sm text-amber-800">
          本文僅供衛教參考，不能取代醫師診斷。若症狀緊急請撥打 119。
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {specialties.map((s) => (
            <Link
              key={s.slug}
              href={`/specialties/${s.slug}`}
              className="block bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-teal-400 hover:shadow-md transition-all group"
            >
              <h2 className="font-serif text-lg font-bold text-slate-900 group-hover:text-teal-700 mb-1">
                {s.name}
              </h2>
              <p className="text-xs text-slate-400 mb-2">{s.englishName}</p>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                {s.summary}
              </p>
            </Link>
          ))}
        </div>
              <ContentHubLinks current="specialties" />
</section>
    </main>
  );
}
