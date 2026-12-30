// config/site.ts

export const SITE_CONFIG = {
  name: "台灣醫療入口",
  url: "https://tw16.net",
};

// 全站主導航（以後增加新頁面，只要在這裡加一行，全站頭部自動更新）
export const NAV_LINKS = [
  { href: "/hospitals", label: "醫院掛號" },
  { href: "/clinics", label: "院所查詢" },
  { href: "/rankings", label: "口碑排行" }, 
  { href: "/tools/symptoms", label: "症狀查科別" },
  { href: "/tools/bmi", label: "BMI計算" },
  { href: "/guides", label: "就醫指南" },
];

// 工具區導航（以後新增計算器，只要在這裡加一行，所有工具頁面的切換列自動增加）
export const TOOL_LINKS = [
  { href: "/tools/bmi", label: "⚖️ BMI 計算" },
  { href: "/tools/water", label: "💧 飲水量計算" },
  { href: "/tools/health-tracker", label: "🩺 三高記錄" },
  { href: "/tools/symptoms", label: "🔍 症狀查科別" },
  { href: "/tools/assistant", label: "🧭 醫療小幫手" },
];
// 分組導航（Header 使用）。只有一個連結的群組，桌面版會直接顯示為一般連結。
export const NAV_GROUPS = [
  {
    label: "找院所",
    links: [
      { href: "/clinics", label: "診所與醫院查詢" },
      { href: "/hospitals", label: "醫院詳細頁" },
      { href: "/institutions", label: "機構總覽" },
      { href: "/counties", label: "縣市醫療資源" },
    ],
  },
  {
    label: "醫療知識",
    links: [
      { href: "/diseases", label: "疾病知識庫" },
      { href: "/specialties", label: "科別導覽" },
      { href: "/exams", label: "檢查解讀" },
      { href: "/guides", label: "就醫指南" },
    ],
  },
  {
    label: "健康工具",
    links: [
      { href: "/tools/symptoms", label: "症狀查科別" },
      { href: "/tools/assistant", label: "AI 分診助手" },
      { href: "/tools/bmi", label: "BMI 計算" },
      { href: "/tools/water", label: "每日飲水量" },
      { href: "/tools/health-tracker", label: "三高記錄" },
    ],
  },
  {
    label: "排行榜",
    links: [{ href: "/rankings", label: "口碑排行" }],
  },
  {
    label: "關於",
    links: [
      { href: "/about", label: "關於本站" },
      { href: "/disclaimer", label: "免責聲明" },
      { href: "/privacy", label: "隱私權政策" },
    ],
  },
];
