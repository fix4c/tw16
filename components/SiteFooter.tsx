import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* 第 1 排：衛福部獎項 banner（獨立淺色細條） */}
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-800">
          🏆 本站入圍衛福部 95 年度（2006）優良健康資訊網站
        </div>

        {/* 第 2 排：醫療聲明 + 隱私權政策 / 免責聲明 / 聯絡我們（同一排） */}
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 text-xs text-slate-600 md:flex-row md:items-center md:justify-between">
          <p className="leading-relaxed">
            本站內容僅供就醫參考，不能取代醫師診斷與個別化建議。若症狀緊急，請立即撥打 119
            或前往急診。
          </p>
          <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 whitespace-nowrap">
            <Link href="/privacy" className="transition hover:text-teal-600 hover:underline">
              隱私權政策
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/disclaimer" className="transition hover:text-teal-600 hover:underline">
              免責聲明
            </Link>
            <span className="text-slate-300">|</span>
            <a
              href="mailto:tw16.net@gmail.com"
              className="transition hover:text-teal-600 hover:underline"
            >
              聯絡我們
            </a>
          </nav>
        </div>

        {/* 第 3 排：版權 */}
        <p className="mt-3 text-center text-xs text-slate-500">
          © 2026 tw16.net · 本站為非營利資訊導航站
        </p>
      </div>
    </footer>
  );
}