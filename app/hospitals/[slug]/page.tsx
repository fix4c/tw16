import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import rawHospitals from "@/data/hospitals.json";
import rawCounties from "@/data/counties.json";

type Hospital = {
  id: string;
  name: string;
  level: string;
  region: string;
  address: string;
  phone: string;
  registrationUrl: string;
};

const hospitals = (rawHospitals as { hospitals: Hospital[] }).hospitals;
const hospitalMap = new Map(hospitals.map((h) => [h.id, h]));

const countySlugMap = new Map(
  (rawCounties as { county: string; slug: string }[]).map((c) => [c.county, c.slug])
);

function normalizeCounty(name: string): string {
  return name.replace(/台/g, "臺");
}

export function generateStaticParams() {
  return hospitals.map((h) => ({ slug: h.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hospital = hospitalMap.get(slug);
  if (!hospital) return { title: "未找到醫院 | 台灣醫療入口" };

  const url = `https://tw16.net/hospitals/${hospital.id}`;
  return {
    title: `${hospital.name}（${hospital.level}）｜地址、電話與掛號資訊 | 台灣醫療入口`,
    description: `${hospital.name}位於${hospital.region}，層級為${hospital.level}。提供地址、電話與掛號連結，以及該縣市醫療資源資訊。`,
    alternates: { canonical: url },
    openGraph: {
      title: `${hospital.name}｜台灣醫療入口`,
      description: `${hospital.name}（${hospital.level}）位於${hospital.region}，提供地址、電話與掛號連結。`,
      url,
      type: "article",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: hospital.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${hospital.name}｜台灣醫療入口`,
      description: `${hospital.name}（${hospital.level}）位於${hospital.region}。`,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function HospitalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hospital = hospitalMap.get(slug);
  if (!hospital) notFound();

  const region = normalizeCounty(hospital.region);
  const countySlug = countySlugMap.get(region);

  const url = `https://tw16.net/hospitals/${hospital.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Hospital",
        url,
        name: hospital.name,
        address: {
          "@type": "PostalAddress",
          streetAddress: hospital.address,
          addressRegion: hospital.region,
          addressCountry: "TW",
        },
        telephone: hospital.phone,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: "https://tw16.net" },
          { "@type": "ListItem", position: 2, name: "醫院", item: "https://tw16.net/hospitals" },
          { "@type": "ListItem", position: 3, name: hospital.name, item: url },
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
          <Link href="/hospitals" className="hover:text-teal-600">醫院</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{hospital.name}</span>
        </nav>

        <p className="text-sm text-slate-500 mb-2">{hospital.level}</p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          {hospital.name}
        </h1>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-4">基本資訊</h2>
          <dl className="space-y-3 text-slate-700">
            <div className="flex gap-3">
              <dt className="font-bold text-slate-500 w-20 shrink-0">層級</dt>
              <dd>{hospital.level}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="font-bold text-slate-500 w-20 shrink-0">地區</dt>
              <dd>{hospital.region}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="font-bold text-slate-500 w-20 shrink-0">地址</dt>
              <dd>{hospital.address}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="font-bold text-slate-500 w-20 shrink-0">電話</dt>
              <dd>
                {hospital.phone ? (
                  <a href={`tel:${hospital.phone.replace(/[^\d+]/g, "")}`} className="text-teal-600 hover:underline">
                    {hospital.phone}
                  </a>
                ) : "—"}
              </dd>
            </div>
          </dl>
          {hospital.registrationUrl && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <a
                href={hospital.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 text-white font-bold hover:bg-teal-700 transition-colors"
              >
                前往掛號網站 ↗
              </a>
              <p className="text-xs text-slate-400 mt-2">外部連結，將另開新視窗</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">相關連結</h2>
          <ul className="space-y-2">
            {countySlug && (
              <li>
                <Link href={`/counties/${countySlug}`} className="text-teal-600 hover:underline">
                  {region}醫療資源報告 →
                </Link>
              </li>
            )}
            <li>
              <Link href={`/clinics/${encodeURIComponent(region)}`} className="text-teal-600 hover:underline">
                {region}診所與醫院列表 →
              </Link>
            </li>
            <li>
              <Link href="/specialties" className="text-teal-600 hover:underline">
                科別導覽 →
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6 text-sm text-slate-500">
          <p>
            本頁資訊僅供參考，實際門診時間、掛號方式與費用請以各院公告為準。
            參見{" "}
            <Link href="/disclaimer" className="text-teal-600 hover:underline">免責聲明</Link>。
          </p>
        </div>

        <p className="text-center">
          <Link href="/hospitals" className="text-teal-600 hover:underline text-sm">
            ← 返回醫院列表
          </Link>
        </p>
      </section>
    </main>
  );
}
