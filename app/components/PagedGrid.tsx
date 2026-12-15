"use client";

import { useState, useMemo } from "react";
import { InstitutionCard, type InstitutionLike } from "./InstitutionCard";

/**
 * 客戶端分頁的機構列表。
 *
 * 首屏由 SSR 渲染前 pageSize 筆，其餘由客戶端切換。
 * 全部 items 由 Next.js 序列化到 HTML 中，不需要額外的 JSON 檔案，
 * 因此不會增加 Cloudflare Pages 的檔案數。
 */
export function PagedGrid({
  items,
  category,
  pageSize = 30,
}: {
  items: InstitutionLike[];
  category: string;
  pageSize?: number;
}) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const visible = useMemo(
    () => items.slice(page * pageSize, (page + 1) * pageSize),
    [items, page, pageSize]
  );

  if (items.length === 0) return null;

  return (
    <>
      <div className="grid md:grid-cols-2 gap-4">
        {visible.map((item, idx) => (
          <InstitutionCard key={idx} item={item} category={category} />
        ))}
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-8 flex-wrap">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 text-sm rounded-lg border bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="上一頁"
          >
            ← 上一頁
          </button>
          <span className="text-sm text-slate-500 whitespace-nowrap">
            第 {page + 1} / {totalPages} 頁・共 {items.length.toLocaleString("zh-TW")} 筆
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-4 py-2 text-sm rounded-lg border bg-white border-slate-200 text-slate-600 hover:border-teal-400 hover:text-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="下一頁"
          >
            下一頁 →
          </button>
        </div>
      )}
    </>
  );
}
