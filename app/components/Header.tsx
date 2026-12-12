"use client";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { useState } from "react";
import Link from "next/link";
import { NAV_GROUPS } from "../../config/site";
import { SearchModal } from "./SearchModal";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <>
      <header className="border-b border-slate-200/60 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-2 md:py-3 flex flex-col md:flex-row md:items-center justify-between gap-2">

          {/* 第一層：Logo + 右側按鈕 */}
          <div className="flex items-center justify-between w-full md:w-auto">
            {/* Logo */}
            <Link href="/" className="group flex items-center gap-2 md:gap-3 transition-transform hover:scale-[1.02] min-w-0">
              <img
                src="/icon.png"
                alt="台灣醫療網"
                className="h-8 w-8 md:h-12 md:w-12 object-contain drop-shadow-sm shrink-0"
              />
              <span className="font-serif text-lg md:text-xl font-bold text-slate-900 tracking-wide group-hover:text-teal-700 transition-colors whitespace-nowrap">
                台灣醫療網
              </span>
            </Link>

            {/* 手機版右側按鈕區 (搜尋 + 漢堡) */}
            <div className="flex items-center gap-1 md:hidden shrink-0">
              <button onClick={() => setIsSearchOpen(true)} className="p-2 text-slate-500 bg-slate-100 rounded-full" aria-label="搜尋">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </button>
              <button className="p-2 text-slate-600 focus:outline-none" onClick={() => setIsOpen(!isOpen)} aria-label="選單">
                {isOpen ? (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
                )}
              </button>
            </div>

            {/* 桌面版導航與操作區 */}
            <div className="hidden md:flex items-center gap-6">
              <nav className="flex items-center gap-6 text-sm font-medium">
                {NAV_GROUPS.map((group) =>
                  group.links.length === 1 ? (
                    <Link
                      key={group.label}
                      href={group.links[0].href}
                      className="text-slate-600 hover:text-teal-700 transition-colors"
                    >
                      {group.links[0].label}
                    </Link>
                  ) : (
                    <div key={group.label} className="relative group">
                      <button
                        type="button"
                        aria-haspopup="true"
                        className="flex items-center gap-1 text-slate-600 hover:text-teal-700 transition-colors"
                      >
                        {group.label}
                        <span aria-hidden="true" className="text-[10px]">▾</span>
                      </button>
                      <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute left-0 top-full pt-2 z-50">
                        <div className="bg-white border border-slate-200 rounded-xl shadow-lg py-2 min-w-[9rem]">
                          {group.links.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              className="block px-4 py-2 whitespace-nowrap text-slate-600 hover:bg-slate-50 hover:text-teal-700 transition-colors"
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </nav>
              <div className="flex items-center gap-3 shrink-0">
                <button onClick={() => setIsSearchOpen(true)} className="p-2 text-slate-500 bg-slate-100 rounded-full" aria-label="搜尋">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </button>
                <LanguageSwitcher />
              </div>
            </div>
          </div>

          {/* 第二層：手機版專屬翻譯列 */}
          <div className="w-full md:hidden pt-1 pb-1 flex justify-end">
            <LanguageSwitcher />
          </div>

        </div>

        {/* 手機端漢堡選單：分組、兩欄排列 */}
        {isOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white shadow-lg absolute w-full left-0 max-h-[80vh] overflow-y-auto">
            <nav className="px-4 py-3 space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="px-1 pb-1.5 text-xs font-bold tracking-wider text-slate-400">{group.label}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {group.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center text-center py-3 px-2 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-700 rounded-xl"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        )}
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}