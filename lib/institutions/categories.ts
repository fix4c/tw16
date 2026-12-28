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

// 各類別長說明（供 /institutions/[category] 頁顯示於縣市導航之前）
export const CATEGORY_INTRO: Record<string, string> = {
  "health-center": "各地衛生所是基層公共衛生服務的第一線，分布於全台各鄉鎮市區，提供預防接種、健康檢查、慢性病追蹤、衛教諮詢與傳染病防治等服務。多數衛生所同時設有門診與公衛業務窗口，是民眾就近取得預防保健資源的重要據點。本頁彙整全台衛生所名稱、地址與電話，可依縣市與行政區快速查找。實際服務項目與門診時段各所略有差異，建議前往前先致電確認。",
  "pharmacy": "藥局是社區用藥與健康諮詢的重要據點，全台健保特約藥局提供處方調劑、藥品諮詢、慢性病連續處方箋領藥與部分成藥販售等服務。近年亦配合政府推動口罩、快篩實名制與戒菸衛教等公共衛生任務。本頁收錄全台健保特約藥局資料，可依縣市與鄉鎮市區瀏覽，方便查找鄰近藥局。各藥局營業時間與服務項目不同，建議先電話確認。",
  "long-term-care": "長照機構涵蓋居家服務、社區照顧與機構住宿等多種型態，服務對象以失能、失智或年長者為主，提供日常生活照顧、護理照護、復健與喘息服務等。台灣長照體系依失能程度與家庭需求分流，民眾可透過各縣市長期照顧管理中心申請評估與轉介。本頁彙整全台長照服務機構資料，可依縣市與行政區查找。各機構收托條件與費用差異大，建議實地參訪並確認服務內容。",
  "animal-hospital": "動物醫院提供犬貓與其他寵物的疾病診療、疫苗接種、絕育手術、健康檢查與住院照護等服務，部分院所亦設有急診或特殊專科門診。飼主帶寵物就診前，建議先確認院所看診時段、是否需預約，以及是否提供夜間急診。本頁彙整全台動物醫院資料，可依縣市與行政區瀏覽。各院所專長與收費標準不同，實際診療項目請以院所公告為準。",
  "nursing-home": "護理之家主要收托需要長期護理照護的長者或失能者，提供二十四小時護理服務、生活照顧、復健與醫療支持，適合無法在家中獲得充分照護的個案。入住前通常需經評估，並確認機構的收托條件、費用結構與照護人力配置。本頁彙整全台一般護理之家資料，可依縣市與行政區查找。建議實地參訪、了解環境與照護品質後再行決定。",
  "home-nursing": "居家護理是由護理人員到宅提供專業照護服務，對象以行動不便、長期臥床或需持續護理照護的個案為主，服務內容包含傷口照護、管路更換、用藥指導與健康評估等。居家護理可減少個案往返醫院的負擔，並與家庭照顧者協作。本頁彙整全台居家護理所資料，可依縣市與行政區查找。服務範圍與收案條件各所不同，建議先致電洽詢。",
  "medical-lab": "醫事檢驗所提供血液、尿液、生化、免疫與微生物等檢驗服務，協助醫師進行疾病診斷、治療追蹤與健康檢查。多數醫檢所與健保特約，民眾可持醫師開立的檢驗單前往受檢。本頁彙整全台健保特約醫事檢驗所資料，可依縣市與行政區瀏覽。各所檢驗項目與服務時段不同，前往前建議先確認是否需要預約或空腹等準備事項。",
  "mental-rehab": "精神復健機構提供精神疾病個案社區復健與生活重建服務，包含日間型與住宿型等不同模式，協助個案恢復社會功能、培養工作技能並融入社區。服務內容涵蓋職能訓練、心理支持、生活自理訓練與家屬諮詢等。本頁彙整全台健保特約精神復健機構資料，可依縣市與行政區查找。各機構服務對象與收案流程不同，建議先與機構聯繫了解。",
  "postpartum-care": "產後護理之家提供產婦產後照護與新生兒照顧服務，包含產後身體恢復指導、哺育諮詢、新生兒健康觀察與衛教等，讓產婦在專業團隊協助下安心休養。選擇產後護理之家時，建議確認機構立案資訊、照護人力比例、母嬰同室政策與費用內容。本頁彙整全台產後護理機構資料，可依縣市與行政區瀏覽，實際入住條件請以各機構公告為準。",
  "nursery": "托嬰中心提供零至二歲幼兒的托育照顧服務，由專業托育人員提供日常照顧、作息安排與適齡發展活動，協助家長兼顧育兒與工作。選擇托嬰中心時，建議確認立案許可、師生比例、環境安全與收托年齡等條件。本頁彙整全台托育服務機構資料，可依縣市與行政區查找。各中心收托名額與費用不同，建議提前參觀並了解候補機制。",
  "blood-donation": "捐血地點包含各地捐血站、捐血室與巡迴捐血車，提供民眾捐贈全血與分離術血小板等服務。捐血前需符合年齡、體重與健康狀況等條件，並建議攜帶身分證件。定期捐血不僅能幫助需要用血的病患，也有助於自身健康檢查。本頁彙整全台捐血地點資料，可依縣市與行政區查找。各捐血點作業時間與可捐項目不同，前往前建議先查詢確認。",
  "smoking-cessation": "戒菸機構為有意戒菸的民眾提供專業戒菸服務，包含戒菸諮詢、行為輔導與藥物治療等，由醫師、藥師或衛教人員協助訂定戒菸計畫並追蹤進度。戒菸可顯著降低心血管疾病與癌症風險，愈早戒菸效益愈大。本頁彙整全台戒菸服務合約機構資料，可依縣市與行政區瀏覽。各機構提供的戒菸服務型態不同，建議先致電洽詢。",
  "medical-device": "醫療器材登記資料收錄經食藥署許可登記的醫療器材許可證資訊，涵蓋各類醫療器材的品名、許可證字號與相關登記內容。醫療器材依風險程度分級管理，民眾選購或使用前可透過許可證字號查驗產品是否合法登記。本頁彙整醫療器材登記資料，可依縣市與行政區瀏覽。資料僅供查詢參考，實際產品資訊與使用方法請依產品說明書與專業人員指示為準。",
};
