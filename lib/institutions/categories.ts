export type CategoryMeta = {
  slug: string;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
  source: string;
};

export const CATEGORIES: CategoryMeta[] = [
  { slug: "health-center",     label: "各地卫生所",       shortLabel: "卫生所",   icon: "🏥", description: "全台各县市乡镇市区卫生所", source: "卫福部 / 县市卫生局" },
  { slug: "pharmacy",          label: "药局",             shortLabel: "药局",     icon: "💊", description: "全台健保特约药局",         source: "食药署 / 健保署" },
  { slug: "long-term-care",    label: "长照机构",         shortLabel: "长照",     icon: "🏠", description: "全台长照服务机构",         source: "卫福部长照司" },
  { slug: "animal-hospital",   label: "动物医院",         shortLabel: "动物医院", icon: "🐾", description: "全台动物医院",             source: "农业部动保司" },
  { slug: "nursing-home",      label: "护理之家",         shortLabel: "护理之家", icon: "🛏️", description: "全台一般护理之家",         source: "卫福部照护司" },
  { slug: "postpartum-care",   label: "产后护理之家",     shortLabel: "产后护理", icon: "👶", description: "全台产后护理机构",         source: "卫福部照护司" },
  { slug: "nursery",           label: "托婴中心",         shortLabel: "托婴",     icon: "🍼", description: "全台托育服务机构",         source: "卫福部社家署" },
  { slug: "blood-donation",    label: "捐血地点",         shortLabel: "捐血",     icon: "🩸", description: "全台捐血站与捐血车",       source: "台湾血液基金会" },
  { slug: "smoking-cessation", label: "戒烟机构",         shortLabel: "戒烟",     icon: "🚭", description: "全台戒烟服务合约机构",     source: "国健署" },
  { slug: "medical-device",    label: "医疗器材登记",     shortLabel: "医材",     icon: "🩺", description: "医疗器材许可证登记资料",   source: "食药署" },
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.slug, c]));
