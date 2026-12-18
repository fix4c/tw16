import type { Institution } from "./types";
import type { CategoryMeta } from "./categories";

const BASE_URL = "https://tw16.net";

// Schema.org 类型映射（Google Rich Results 识别的类型）
const SCHEMA_TYPE_MAP: Record<string, string> = {
  "pharmacy": "Pharmacy",
  "medical-device": "MedicalBusiness",
  "long-term-care": "MedicalBusiness",
  "nursing-home": "MedicalBusiness",
  "postpartum-care": "MedicalBusiness",
  "smoking-cessation": "MedicalClinic",
  "health-center": "MedicalClinic",
  "animal-hospital": "VeterinaryCare",
  "nursery": "ChildCare",
  "blood-donation": "MedicalOrganization",
};

export function schemaTypeOf(categorySlug: string): string {
  return SCHEMA_TYPE_MAP[categorySlug] || "MedicalBusiness";
}

/** 单笔机构 → JSON-LD 对象 */
function institutionToJsonLd(i: Institution, categorySlug: string) {
  const addr: Record<string, string> = {
    "@type": "PostalAddress",
    streetAddress: i.address,
    addressRegion: i.city,
    addressCountry: "TW",
  };
  if (i.district) addr.addressLocality = `${i.city}${i.district}`;

  const item: Record<string, unknown> = {
    "@type": schemaTypeOf(categorySlug),
    name: i.name,
    address: addr,
  };
  if (i.phone) item.telephone = i.phone;
  // 營業時間：只對「文字格式」的 hours 加 openingHours；
  // 21 字元 bits（看診/休診二值）沒有具體時間，不放進 JSON-LD（會不合法）。
  const hours = (i.extra as Record<string, string> | undefined)?.hours;
  if (hours && !/^[01]{21}$/.test(hours)) {
    item.openingHours = hours;
  }
  return item;
}

/** 总览页 `/institutions` */
export function institutionsIndexJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: `${BASE_URL}/institutions`,
    name: "全台機構總覽",
    description:
      "收錄全台衛生所、藥局、長照機構、動物醫院、護理之家、產後護理之家、托嬰中心、捐血地點、戒菸機構與醫療器材登記資料",
    inLanguage: "zh-TW",
  };
}

/** 类别页 `/institutions/{category}` */
export function categoryJsonLd(meta: CategoryMeta) {
  const url = `${BASE_URL}/institutions/${meta.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url,
        name: `全台${meta.label}一覽`,
        description: meta.description,
        inLanguage: "zh-TW",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "機構總覽", item: `${BASE_URL}/institutions` },
          { "@type": "ListItem", position: 3, name: meta.label, item: url },
        ],
      },
    ],
  };
}

/** 县市页 `/institutions/{category}/{city}` */
export function categoryCityJsonLd(
  meta: CategoryMeta,
  city: string,
  list: Institution[]
) {
  const url = `${BASE_URL}/institutions/${meta.slug}/${encodeURIComponent(city)}`;
  // 只列前 20 笔（避免 JSON-LD 过大，Google 也只会展示前几条）
  const items = list.slice(0, 20).map((i, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    item: institutionToJsonLd(i, meta.slug),
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url,
        name: `${city}${meta.label}一覽`,
        description: `${city}共 ${list.length} 家${meta.label}機構`,
        inLanguage: "zh-TW",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "機構總覽", item: `${BASE_URL}/institutions` },
          { "@type": "ListItem", position: 3, name: meta.label, item: `${BASE_URL}/institutions/${meta.slug}` },
          { "@type": "ListItem", position: 4, name: city, item: url },
        ],
      },
      {
        "@type": "ItemList",
        name: `${city}${meta.label}清單`,
        numberOfItems: list.length,
        itemListElement: items,
      },
    ],
  };
}

/** 行政區頁 `/institutions/{category}/{city}/{district}` */
export function categoryDistrictJsonLd(
  meta: CategoryMeta,
  city: string,
  district: string,
  list: Institution[]
) {
  const cityUrl = `${BASE_URL}/institutions/${meta.slug}/${encodeURIComponent(city)}`;
  const url = `${BASE_URL}/institutions/${meta.slug}/${encodeURIComponent(city)}/${encodeURIComponent(district)}`;
  const items = list.slice(0, 20).map((i, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    item: institutionToJsonLd(i, meta.slug),
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url,
        name: `${city}${district}${meta.label}一覽`,
        description: `${city}${district}共 ${list.length} 家${meta.label}機構`,
        inLanguage: "zh-TW",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "機構總覽", item: `${BASE_URL}/institutions` },
          { "@type": "ListItem", position: 3, name: meta.label, item: `${BASE_URL}/institutions/${meta.slug}` },
          { "@type": "ListItem", position: 4, name: city, item: cityUrl },
          { "@type": "ListItem", position: 5, name: district, item: url },
        ],
      },
      {
        "@type": "ItemList",
        name: `${city}${district}${meta.label}清單`,
        numberOfItems: list.length,
        itemListElement: items,
      },
    ],
  };
}
