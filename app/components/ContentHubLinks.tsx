import Link from "next/link";

const HUBS = [
  { slug: "diseases", label: "疾病知識庫", icon: "🩺", desc: "常見疾病的症狀、成因與治療" },
  { slug: "specialties", label: "科別導覽", icon: "🏥", desc: "19 科別職責與常見疾病" },
  { slug: "exams", label: "檢查解讀", icon: "🔬", desc: "25 檢查的目的、流程與判讀" },
  { slug: "symptoms", label: "症狀百科", icon: "🤒", desc: "30 症狀的常見原因與就醫時機" },
  { slug: "counties", label: "縣市醫療資源", icon: "🗺️", desc: "22 縣市機構總數與人均密度" },
];

export function ContentHubLinks({ current }: { current: string }) {
  const others = HUBS.filter((h) => h.slug !== current);
  return (
    <div className="mt-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
      <p className="text-sm font-bold text-slate-500 mb-3">🔗 相關內容庫</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {others.map((h) => (
          <Link
            key={h.slug}
            href={`/${h.slug}`}
            className="block p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-teal-400 transition-colors group"
          >
            <span className="block font-bold text-slate-900 group-hover:text-teal-700">
              {h.icon} {h.label}
            </span>
            <span className="block text-xs text-slate-500 mt-1">{h.desc}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
