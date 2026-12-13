import Link from "next/link";
import { Header } from "./components/Header";
import { getSiteStats } from "@/lib/site-stats";

export default function NotFound() {
  const stats = getSiteStats();
  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <section className="flex-1 max-w-4xl mx-auto w-full px-6 py-16 text-center">
        <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 text-4xl mb-6 mx-auto">
          🩺
        </div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          404 - 找不到這個頁面
        </h1>
        <p className="text-slate-500 text-lg mb-8 max-w-xl mx-auto leading-relaxed">
          本站已經改版，舊網址的內容可能已被移除或更名。您可以從下方入口重新尋找醫療資源。
        </p>

        <div className="flex flex-wrap gap-3 justify-center mb-12">
          <Link href="/" className="px-6 py-3 bg-teal-600 text-white font-medium rounded-full hover:bg-teal-700 transition-colors shadow-sm">
            回到首頁
          </Link>
          <Link href="/hospitals" className="px-6 py-3 bg-white text-slate-700 border border-slate-200 font-medium rounded-full hover:bg-slate-50 transition-colors">
            醫院掛號
          </Link>
          <Link href="/clinics" className="px-6 py-3 bg-white text-slate-700 border border-slate-200 font-medium rounded-full hover:bg-slate-50 transition-colors">
            院所查詢
          </Link>
          <Link href="/guides" className="px-6 py-3 bg-white text-slate-700 border border-slate-200 font-medium rounded-full hover:bg-slate-50 transition-colors">
            就醫指南
          </Link>
          <Link href="/tools/symptoms" className="px-6 py-3 bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium rounded-full hover:bg-indigo-100 transition-colors">
            症狀查科別
          </Link>
        </div>

        <div className="text-left">
          <p className="text-sm font-bold text-slate-500 mb-3">依類別找機構</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {stats.categories.map((c) => (
              <Link
                key={c.slug}
                href={`/institutions/${c.slug}`}
                className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-teal-300 hover:shadow-md transition-all flex flex-col items-center text-center"
              >
                <span className="text-2xl mb-1">{c.icon}</span>
                <span className="font-bold text-slate-900 text-sm">{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}