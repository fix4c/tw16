import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import rawData from "@/data/exams.json";

type Exam = {
  slug: string;
  name: string;
  englishName: string;
  summary: string;
  purpose: string[];
  whenOrdered: string[];
  procedure: string;
  normalValues: string[];
  abnormalMeaning: string[];
  precautions: string[];
  relatedSpecialties: string[];
  relatedDiseases: string[];
};

const exams = rawData as Exam[];
const examMap = new Map(exams.map((e) => [e.slug, e]));

export function generateStaticParams() {
  return exams.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exam = examMap.get(slug);
  if (!exam) return { title: "未找到檢查 | 台灣醫療入口" };

  const url = `https://tw16.net/exams/${exam.slug}`;
  return {
    title: `${exam.name}：目的、流程、正常值與注意事項 | 台灣醫療入口`,
    description: `${exam.summary} 收錄${exam.name}的檢查目的、流程、正常值與注意事項。`,
    alternates: { canonical: url },
    openGraph: {
      title: `${exam.name} | 台灣醫療入口`,
      description: exam.summary,
      url,
      type: "article",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: exam.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${exam.name} | 台灣醫療入口`,
      description: exam.summary,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function ExamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exam = examMap.get(slug);
  if (!exam) notFound();

  const url = `https://tw16.net/exams/${exam.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${exam.name}：目的、流程、正常值與注意事項`,
        description: exam.summary,
        inLanguage: "zh-TW",
        about: {
          "@type": "MedicalTest",
          name: exam.name,
          alternateName: exam.englishName,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: "https://tw16.net" },
          { "@type": "ListItem", position: 2, name: "檢查解讀", item: "https://tw16.net/exams" },
          { "@type": "ListItem", position: 3, name: exam.name, item: url },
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
          <Link href="/exams" className="hover:text-teal-600">檢查解讀</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{exam.name}</span>
        </nav>

        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-2">
          {exam.name}
        </h1>
        <p className="text-sm text-slate-400 mb-6">{exam.englishName}</p>
        <p className="text-slate-600 leading-relaxed mb-8">{exam.summary}</p>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">檢查目的</h2>
          <ul className="space-y-2 text-slate-700">
            {exam.purpose.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">適用情況</h2>
          <ul className="space-y-2 text-slate-700">
            {exam.whenOrdered.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">檢查流程</h2>
          <p className="text-slate-700 leading-relaxed">{exam.procedure}</p>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">正常值 / 判讀</h2>
          <ul className="space-y-2 text-slate-700">
            {exam.normalValues.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-amber-50 rounded-2xl p-6 border border-amber-200 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-amber-800 mb-3">⚠️ 異常意義</h2>
          <ul className="space-y-2 text-amber-900">
            {exam.abnormalMeaning.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-amber-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">注意事項</h2>
          <ul className="space-y-2 text-slate-700">
            {exam.precautions.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        {exam.relatedSpecialties.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">相關科別</h2>
            <div className="flex flex-wrap gap-2">
              {exam.relatedSpecialties.map((slug) => (
                <Link
                  key={slug}
                  href={`/specialties/${slug}`}
                  className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                >
                  {slug}
                </Link>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">點科別可看完整介紹</p>
          </section>
        )}

        {exam.relatedDiseases.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">相關疾病</h2>
            <div className="flex flex-wrap gap-2">
              {exam.relatedDiseases.map((slug) => (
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

        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6 text-sm text-slate-500">
          <p>
            本文僅供衛教參考，不能取代醫師診斷與治療。
            如有檢查相關疑慮請就醫，參見{" "}
            <Link href="/disclaimer" className="text-teal-600 hover:underline">免責聲明</Link>。
          </p>
        </div>

        <p className="text-center">
          <Link href="/exams" className="text-teal-600 hover:underline text-sm">
            ← 返回檢查解讀
          </Link>
        </p>
      </section>
    </main>
  );
}
