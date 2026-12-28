export type CategoryMeta = {
  slug: string;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
  source: string;
  related?: string[];
};

export const CATEGORIES: CategoryMeta[] = [
  { slug: "health-center",     label: "各地衛生所",       shortLabel: "衛生所",   icon: "🏥", description: "全台各縣市鄉鎮市區衛生所", source: "衛福部 / 縣市衛生局" },
  { slug: "pharmacy",          label: "藥局",             shortLabel: "藥局",     icon: "💊", description: "全台健保特約藥局",         source: "食藥署 / 健保署" },
  { slug: "long-term-care",    label: "長照機構",         shortLabel: "長照",     icon: "🏠", description: "全台長照服務機構",         source: "衛福部長照司" },
  { slug: "animal-hospital",   label: "動物醫院",         shortLabel: "動物醫院", icon: "🐾", description: "全台動物醫院",             source: "農業部動保司" },
  { slug: "nursing-home",      label: "護理之家",         shortLabel: "護理之家", icon: "🛏️", description: "全台一般護理之家",         source: "衛福部照護司" },
    { slug: "home-nursing", label: "居家護理", shortLabel: "居家護理", icon: "🏡", description: "全台居家護理所", source: "衛福部照護司" },
    { slug: "medical-lab", label: "醫事檢驗所", shortLabel: "醫檢所", icon: "🔬", description: "全台健保特約醫事檢驗所", source: "健保署" },
    { slug: "mental-rehab", label: "精神復健機構", shortLabel: "精復機構", icon: "🧠", description: "全台健保特約精神復健機構", source: "健保署" },
  { slug: "postpartum-care",   label: "產後護理之家",     shortLabel: "產後護理", icon: "👶", description: "全台產後護理機構",         source: "衛福部照護司" },
  { slug: "nursery",           label: "托嬰中心",         shortLabel: "托嬰",     icon: "🍼", description: "全台托育服務機構",         source: "衛福部社家署" },
  { slug: "blood-donation",    label: "捐血地點",         shortLabel: "捐血",     icon: "🩸", description: "全台捐血站與捐血車",       source: "台灣血液基金會" },
  { slug: "smoking-cessation", label: "戒菸機構",         shortLabel: "戒菸",     icon: "🚭", description: "全台戒菸服務合約機構",     source: "國健署" },
  { slug: "medical-device",    label: "醫療器材登記",     shortLabel: "醫材",     icon: "🩺", description: "醫療器材許可證登記資料",   source: "食藥署" },
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.slug, c]));

// 相關類別對照表（供 /institutions/[category] 頁顯示「相關類別」區塊）
export const CATEGORY_RELATED: Record<string, string[]> = {
  "health-center": ["pharmacy", "medical-lab", "smoking-cessation"],
  "pharmacy": ["health-center", "medical-device", "smoking-cessation"],
  "long-term-care": ["home-nursing", "nursing-home", "postpartum-care"],
  "animal-hospital": ["health-center", "medical-lab"],
  "nursing-home": ["long-term-care", "home-nursing", "postpartum-care"],
  "postpartum-care": ["nursery", "long-term-care", "nursing-home"],
  "nursery": ["postpartum-care", "health-center"],
  "blood-donation": ["health-center", "medical-lab"],
  "smoking-cessation": ["health-center", "pharmacy", "medical-device"],
  "medical-device": ["pharmacy", "health-center", "medical-lab"],
  "home-nursing": ["long-term-care", "nursing-home"],
  "medical-lab": ["health-center", "pharmacy"],
  "mental-rehab": ["long-term-care", "home-nursing"],
};
