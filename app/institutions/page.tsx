import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "../components/Header";
import { CATEGORIES } from "@/lib/institutions/categories";

export const metadata: Metadata = {
  title: "全台机构总览 | 台湾医疗入口",
  description: "收录全台卫生所、药局、长照机构、动物医院、护理之家、产后护理之家、托婴中心、捐血地点、戒烟机构与医疗器材登记资料。",
};

export default function InstitutionsIndexPage() {
  return (
    <main className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <section className="max-w-5xl mx-auto px-6 py-12 w-full flex-1">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          全台机构总览
        </h1>
        <p className="text-slate-600 mb-10">
          依类别浏览全台各县市机构资料，资料来自政府开放平台。
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/institutions/${c.slug}`}
              className="block bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-teal-300 transition-all"
            >
              <div className="text-3xl mb-2">{c.icon}</div>
              <h2 className="font-serif text-xl font-bold text-slate-900">{c.label}</h2>
              <p className="text-sm text-slate-600 mt-1">{c.description}</p>
              <p className="text-xs text-slate-400 mt-3">来源：{c.source}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
