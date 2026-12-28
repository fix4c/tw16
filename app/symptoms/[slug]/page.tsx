import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import rawData from "@/data/symptom-guide.json";

type Symptom = {
  slug: string;
  name: string;
  englishName: string;
  category: string;
  summary: string;
  commonCauses: string[];
  relatedSpecialties: string[];
  relatedDiseases: string[];
  whenToSeeDoctor: string[];
  redFlags: string[];
};

const symptoms = rawData as Symptom[];
const symptomMap = new Map(symptoms.map((s) => [s.slug, s]));

export function generateStaticParams() {
  return symptoms.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const symptom = symptomMap.get(slug);
  if (!symptom) return { title: "未找到症狀 | 台灣醫療入口" };

  const url = `https://tw16.net/symptoms/${symptom.slug}`;
  return {
    title: `${symptom.name}：常見原因、對應科別與就醫時機 | 台灣醫療入口`,
    description: `${symptom.summary} 收錄${symptom.name}的常見原因、對應科別與就醫時機。`,
    alternates: { canonical: url },
    openGraph: {
      title: `${symptom.name} | 台灣醫療入口`,
      description: symptom.summary,
      url,
      type: "article",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: symptom.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${symptom.name} | 台灣醫療入口`,
      description: symptom.summary,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function SymptomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const symptom = symptomMap.get(slug);
  if (!symptom) notFound();

  const url = `https://tw16.net/symptoms/${symptom.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${symptom.name}：常見原因、對應科別與就醫時機`,
        description: symptom.summary,
        inLanguage: "zh-TW",
        about: {
          "@type": "MedicalSignOrSymptom",
          name: symptom.name,
          alternateName: symptom.englishName,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: "https://tw16.net" },
          { "@type": "ListItem", position: 2, name: "症狀百科", item: "https://tw16.net/symptoms" },
          { "@type": "ListItem", position: 3, name: symptom.name, item: url },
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
          <Link href="/symptoms" className="hover:text-teal-600">症狀百科</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{symptom.name}</span>
        </nav>

        <p className="text-sm text-slate-500 mb-2">{symptom.category}</p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-2">
          {symptom.name}
        </h1>
        <p className="text-sm text-slate-400 mb-6">{symptom.englishName}</p>
        <p className="text-slate-600 leading-relaxed mb-8">{symptom.summary}</p>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">常見原因</h2>
          <ul className="space-y-2 text-slate-700">
            {symptom.commonCauses.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        {symptom.relatedSpecialties.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">對應科別</h2>
            <div className="flex flex-wrap gap-2">
              {symptom.relatedSpecialties.map((slug) => (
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

        {symptom.relatedDiseases.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">可能疾病</h2>
            <div className="flex flex-wrap gap-2">
              {symptom.relatedDiseases.map((slug) => (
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
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">📋 就醫時機</h2>
          <ul className="space-y-2 text-slate-700">
            {symptom.whenToSeeDoctor.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-red-600 text-white rounded-2xl p-6 shadow-md mb-6">
          <h2 className="font-serif text-xl font-bold mb-3">🚨 警訊（出現以下情況請立即就醫）</h2>
          <ul className="space-y-2">
            {symptom.redFlags.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-red-200">・</span>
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
          <Link href="/symptoms" className="text-teal-600 hover:underline text-sm">
            ← 返回症狀百科
          </Link>
        </p>
      </section>
    </main>
  );
}
