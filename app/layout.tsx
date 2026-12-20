import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://tw16.net"),
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/icon.png", type: "image/png" }],
    shortcut: ["/icon.png"],
  },
  title: {
    default: "tw16.net 台灣醫療網 | 全台診所、醫院與就醫指南",
    template: "%s | tw16.net",
  },
  description:
    "全台診所與醫院查詢、AI 症狀分診、就醫指南、健保權益與檢驗報告解讀。tw16.net 提供民眾真正用得上的就醫資訊。",
  keywords: ["台灣醫療", "全台診所", "醫院", "就醫指南", "症狀查科別", "AI 分診"],
  authors: [{ name: "tw16.net" }],
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: "https://tw16.net",
    siteName: "tw16.net 台灣醫療網",
    title: "tw16.net 台灣醫療網",
    description: "全台診所與醫院查詢、AI 症狀分診、就醫指南與健保權益。",
    images: [
      {
        url: "https://tw16.net/og-default.png",
        width: 1200,
        height: 630,
        alt: "tw16.net 台灣醫療網",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "tw16.net 台灣醫療網",
    description: "全台診所與醫院查詢、AI 症狀分診、就醫指南與健保權益。",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d9488",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <head>
        <meta
        name="google-adsense-account"
        content="ca-pub-5550313361262542"
        />
        {/* Google Translate 初始化回調（必須先於 element.js 執行） */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              function googleTranslateElementInit() {
                if (!window.google || !window.google.translate) return;
                new google.translate.TranslateElement(
                  {
                    pageLanguage: 'zh-TW',
                    includedLanguages: 'zh-TW,zh-CN,en,vi,id,th,ja,ko,fil,km,lo,hi,ru,my,ms',
                    autoDisplay: false
                  },
                  'google_translate_element'
                );
              }
            `,
          }}
        />
      </head>
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen flex flex-col">
        {/* Google Translate 唯一容器（隱藏） */}
        <div
          id="google_translate_element"
          style={{
            position: "absolute",
            top: "-9999px",
            left: "-9999px",
            opacity: 0,
            pointerEvents: "none",
          }}
        />

        {/* 頁面內容用 div 包裹，避免與頁面內的 main 嵌套 */}
        <div className="flex-1">{children}</div>

        {/* 全站制式 Footer */}
        <SiteFooter />

        {/* AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5550313361262542"
          crossOrigin="anonymous"
        />

        {/* Google Translate（唯一載入點） */}
        <script
          src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          async
        />

        {/* Cloudflare Turnstile */}
        <script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          async
          defer
        />
      </body>
    </html>
  );
}