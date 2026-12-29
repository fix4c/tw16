import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import rawData from "@/data/diseases.json";
import { SPECIALTY_NAME_TO_SLUG } from "@/lib/institutions/specialty-alias";
import { guides } from "@/lib/guides/manifest";

type Disease = {
  slug: string;
  name: string;
  englishName: string;
  category: string;
  summary: string;
  symptoms: string[];
  causes: string[];
  treatments: string[];
  warnings: string[];
  relatedSpecialties: string[];
  exams?: string[];
  faqs?: { q: string; a: string }[];
  source: string;
  lastUpdated: string;
};

const diseases = rawData as Disease[];
const diseaseMap = new Map(diseases.map((d) => [d.slug, d]));

export function generateStaticParams() {
  return diseases.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const disease = diseaseMap.get(slug);
  if (!disease) return { title: "未找到疾病 | 台灣醫療入口" };

  const url = `https://tw16.net/diseases/${disease.slug}`;
  return {
    title: `${disease.name}：症狀、成因、治療與就醫警訊 | 台灣醫療入口`,
    description: `${disease.summary} 收錄${disease.name}的常見症狀、成因、治療選項與就醫警訊。`,
    alternates: { canonical: url },
    openGraph: {
      title: `${disease.name} | 台灣醫療入口`,
      description: disease.summary,
      url,
      type: "article",
      siteName: "tw16.net 台灣醫療網",
      locale: "zh_TW",
      images: [
        {
          url: "https://tw16.net/og-default.png",
          width: 1200,
          height: 630,
          alt: disease.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${disease.name} | 台灣醫療入口`,
      description: disease.summary,
      images: ["https://tw16.net/og-default.png"],
    },
  };
}

export default async function DiseasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const disease = diseaseMap.get(slug);
  if (!disease) notFound();
  const relatedGuideEntries = guides.filter((g) =>
    g.relatedDiseases?.includes(disease.slug)
  );

  const url = `https://tw16.net/diseases/${disease.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${disease.name}：症狀、成因、治療與就醫警訊`,
        description: disease.summary,
        inLanguage: "zh-TW",
        about: {
          "@type": "MedicalCondition",
          name: disease.name,
          alternateName: disease.englishName,
        },
        lastReviewed: disease.lastUpdated,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: "https://tw16.net" },
          { "@type": "ListItem", position: 2, name: "疾病知識庫", item: "https://tw16.net/diseases" },
          { "@type": "ListItem", position: 3, name: disease.name, item: url },
        ],
      },
      ...(disease.faqs && disease.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: disease.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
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
          <Link href="/diseases" className="hover:text-teal-600">疾病知識庫</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="text-teal-700">{disease.name}</span>
        </nav>

        <p className="text-sm text-slate-500 mb-2">{disease.category}</p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-2">
          {disease.name}
        </h1>
        <p className="text-sm text-slate-400 mb-6">{disease.englishName}</p>
        <p className="text-slate-600 leading-relaxed mb-8">{disease.summary}</p>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">常見症狀</h2>
          <ul className="space-y-2 text-slate-700">
            {disease.symptoms.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">成因與危險因子</h2>
          <ul className="space-y-2 text-slate-700">
            {disease.causes.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">治療與照護</h2>
          <ul className="space-y-2 text-slate-700">
            {disease.treatments.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-teal-500">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        {disease.exams && disease.exams.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">常見檢查</h2>
            <ul className="space-y-2 text-slate-700">
              {disease.exams.map((s, i) => (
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
        )}

        <section className="bg-red-600 text-white rounded-2xl p-6 shadow-md mb-6">
          <h2 className="font-serif text-xl font-bold mb-3">🚨 就醫警訊（出現以下情況請立即就醫）</h2>
          <ul className="space-y-2">
            {disease.warnings.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-red-200">・</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">相關科別</h2>
          <div className="flex flex-wrap gap-2">
            {disease.relatedSpecialties.map((spec) => {
              const specSlug = SPECIALTY_NAME_TO_SLUG[spec];
              const href = specSlug
                ? `/specialties/${specSlug}`
                : `/clinics/${encodeURIComponent("臺北市-" + spec)}`;
              const title = specSlug ? "查看科別導覽" : "查看臺北市診所";
              return (
                <Link
                  key={spec}
                  href={href}
                  title={title}
                  className="px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
                >
                  {spec}
                </Link>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 mt-3">點科別可看科別導覽或查詢臺北市診所</p>
        </section>

        {relatedGuideEntries.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-3">相關指南</h2>
            <ul className="space-y-2">
              {relatedGuideEntries.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="text-teal-600 hover:underline font-medium"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {disease.faqs && disease.faqs.length > 0 && (
          <section className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 mb-4">常見問題</h2>
            <div className="space-y-4">
              {disease.faqs.map((f, i) => (
                <details key={i} className="border border-slate-200 rounded-lg p-3">
                  <summary className="cursor-pointer font-bold text-slate-800">
                    {f.q}
                  </summary>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6 text-sm text-slate-500">
          <p className="mb-2">
            資料來源：{disease.source}
          </p>
          <p className="mb-2">
            最後更新：{disease.lastUpdated}
          </p>
          <p>
            本文僅供衛教參考，不能取代醫師診斷與治療。
            如有症狀疑慮請就醫，參見{" "}
            <Link href="/disclaimer" className="text-teal-600 hover:underline">免責聲明</Link>。
          </p>
        </div>

        <p className="text-center">
          <Link href="/diseases" className="text-teal-600 hover:underline text-sm">
            ← 返回疾病知識庫
          </Link>
        </p>
      </section>
    </main>
  );
}
