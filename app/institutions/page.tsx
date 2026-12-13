import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "../components/Header";
import { getSiteStats } from "@/lib/site-stats";
import { institutionsIndexJsonLd } from "@/lib/institutions/seo";

export const metadata: Metadata = {
  title: "全台機構總覽 | 台灣醫療入口",
  description: "收錄全台衛生所、藥局、長照機構、動物醫院、護理之家、產後護理之家、托嬰中心、捐血地點、戒菸機構與醫療器材登記資料。",
  alternates: {
    canonical: "https://tw16.net/institutions",
  },
};

export default function InstitutionsIndexPage() {
  const stats = getSiteStats();
  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(institutionsIndexJsonLd()) }}
      />
      <Header />
      <section className="max-w-5xl mx-auto px-6 py-12 w-full flex-1">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          全台機構總覽
        </h1>
        <p className="text-slate-600 mb-10">
          依類別瀏覽全台各縣市機構資料，資料來自政府開放平台。
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          {stats.categories.map((c) => (
            <Link
              key={c.slug}
              href={`/institutions/${c.slug}`}
              className="block bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-300 transition-all"
            >
              <div className="text-3xl mb-2">{c.icon}</div>
              <h2 className="font-serif text-xl font-bold text-slate-900">{c.label}</h2>
              <p className="text-sm text-slate-600 mt-1">{c.description}</p>
              <p className="text-xs text-slate-400 mt-3">{c.count.toLocaleString("zh-TW")} 筆・涵蓋 {c.cities}/22 縣市・來源：{c.source}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}