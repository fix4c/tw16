import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import rawData from "@/data/specialties.json";

type Specialty = {
  slug: string;
  name: string;
  englishName: string;
  summary: string;
  scope: string[];
  commonDiseases: string[];
  commonExams: string[];
  doctorFocus: string;
  whenToVisit: string[];
};

const specialties = rawData as Specialty[];
const specialtyMap = new Map(specialties.map((s) => [s.slug, s]));

export function generateStaticParams() {
  return specialties.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const specialty = specialtyMap.get(slug);
  if (!specialty) return { title: "未找到科別 | 台灣醫療入口" };

  const url = `https://tw16.net/specialties/${specialty.slug}`;
  return {
    title: `${specialty.name}看什麼？常見疾病、檢查與就醫建議 | 台灣醫療入口`,
    description: `${specialty.summary} 收錄${specialty.name}的常見疾病、檢查項目與就醫建議。`,
    alternates: { canonical: url },
    openGraph: {
      title: `${specialty.name} | 台灣醫療入口`,
      description: specialty.summary,
      url,
      type: "article",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: specialty.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${specialty.name} | 台灣醫療入口`,
      description: specialty.summary,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function SpecialtyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const specialty = specialtyMap.get(slug);
  if (!specialty) notFound();

  const url = `https://tw16.net/specialties/${specialty.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${specialty.name}看什麼？常見疾病、檢查與就醫建議`,
        description: specialty.summary,
        inLanguage: "zh-TW",
        about: {
          "@type": "MedicalSpecialty",
          name: specialty.name,
          alternateName: specialty.englishName,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: "https://tw16.net" },
          { "@type": "ListItem", position: 2, name: "科別導覽", item: "https://tw16.net/specialties" },
          { "@type": "ListItem", position: 3, name: specialty.name, item: url },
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
          <Link href="/specialties" className="hover:text-teal-600">科別導覽</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{specialty.name}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-2">
          {specialty.name}
        </h1>
        <p className="text-sm text-slate-400 mb-6">{specialty.englishName}</p>
        <p className="text-slate-600 leading-relaxed mb-8">{specialty.summary}</p>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">這科看什麼</h2>
          <ul className="space-y-2 text-slate-700">
            {specialty.scope.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        {specialty.commonDiseases.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">常見疾病</h2>
            <div className="flex flex-wrap gap-2">
              {specialty.commonDiseases.map((slug) => (
                <Link
                  key={slug}
                  href={`/diseases/${slug}`}
                  className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                >
                  {slug}
                </Link>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">點疾病可看完整說明</p>
          </section>
        )}

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">常見檢查</h2>
          <ul className="space-y-2 text-slate-700">
            {specialty.commonExams.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-400 mt-3">
            想了解各項檢查的目的、流程與判讀？{" "}
            <Link href="/exams" className="text-teal-600 hover:underline">
              查看完整檢查解讀 →
            </Link>
          </p>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">醫師專長</h2>
          <p className="text-slate-700 leading-relaxed">{specialty.doctorFocus}</p>
        </section>

        <section className="bg-amber-50 rounded-2xl p-6 border border-amber-200 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-amber-800 mb-3">📋 什麼時候該看這科</h2>
          <ul className="space-y-2 text-amber-900">
            {specialty.whenToVisit.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-amber-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6 text-sm text-slate-500">
          <p>
            本文僅供衛教參考，不能取代醫師診斷與治療。
            如有症狀疑慮請就醫，參見{" "}
            <Link href="/disclaimer" className="text-teal-600 hover:underline">免責聲明</Link>。
          </p>
        </div>

        <p className="text-center">
          <Link href="/specialties" className="text-teal-600 hover:underline text-sm">
            ← 返回科別導覽
          </Link>
        </p>
      </section>
    </main>
  );
}
