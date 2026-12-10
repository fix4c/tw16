import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "data", "institutions");
fs.mkdirSync(dir, { recursive: true });

const samples = {
  "health-center": [
    { name: "臺北市大安區健康服務中心", address: "臺北市大安區辛亥路三段15號", phone: "(02)2733-1234", city: "臺北市", district: "大安區" },
    { name: "臺中市北區衛生所", address: "臺中市北區健行路321號", phone: "(04)2231-1234", city: "臺中市", district: "北區" },
  ],
  "pharmacy": [
    { name: "博登藥局", address: "臺北市大安區復興南路二段123號", phone: "(02)2700-1234", city: "臺北市", district: "大安區" },
    { name: "大樹藥局臺中店", address: "臺中市西屯區臺灣大道三段99號", phone: "(04)2251-1234", city: "臺中市", district: "西屯區" },
  ],
  "long-term-care": [
    { name: "臺北市私立安康長照機構", address: "臺北市文山區羅斯福路五段200號", phone: "(02)2930-1234", city: "臺北市", district: "文山區" },
    { name: "臺中市私立樂齡長照中心", address: "臺中市南屯區公益路二段88號", phone: "(04)2252-1234", city: "臺中市", district: "南屯區" },
  ],
  "animal-hospital": [
    { name: "臺大動物醫院", address: "臺北市大安區基隆路三段153號", phone: "(02)2739-6828", city: "臺北市", district: "大安區" },
    { name: "中興大學獸醫教學醫院", address: "臺中市南區國光路250號", phone: "(04)2287-0180", city: "臺中市", district: "南區" },
  ],
  "nursing-home": [
    { name: "臺北市私立慈安護理之家", address: "臺北市士林區中山北路六段200號", phone: "(02)2831-1234", city: "臺北市", district: "士林區" },
    { name: "臺中市私立康寧護理之家", address: "臺中市北屯區文心路四段500號", phone: "(04)2238-1234", city: "臺中市", district: "北屯區" },
  ],
  "postpartum-care": [
    { name: "臺北市私立薇閣產後護理之家", address: "臺北市中山區樂群三路100號", phone: "(02)8501-1234", city: "臺北市", district: "中山區" },
    { name: "臺中市私立璽悅產後護理之家", address: "臺中市西屯區市政北二路200號", phone: "(04)2258-1234", city: "臺中市", district: "西屯區" },
  ],
  "nursery": [
    { name: "臺北市大安區私立小太陽托嬰中心", address: "臺北市大安區信義路四段100號", phone: "(02)2701-1234", city: "臺北市", district: "大安區" },
    { name: "臺中市西屯區私立貝比托嬰中心", address: "臺中市西屯區河南路三段50號", phone: "(04)2251-5678", city: "臺中市", district: "西屯區" },
  ],
  "blood-donation": [
    { name: "台北捐血中心", address: "臺北市北投區立德路11號", phone: "(02)2897-1000", city: "臺北市", district: "北投區" },
    { name: "台中捐血中心", address: "臺中市西屯區中港路三段160號", phone: "(04)2461-2345", city: "臺中市", district: "西屯區" },
  ],
  "smoking-cessation": [
    { name: "臺大醫院戒烟门诊", address: "臺北市中正區中山南路7號", phone: "(02)2312-3456", city: "臺北市", district: "中正區" },
    { name: "中國醫藥大學附設醫院戒烟门诊", address: "臺中市北區育德路2號", phone: "(04)2205-2121", city: "臺中市", district: "北區" },
  ],
  "medical-device": [
    { name: "台灣醫材股份有限公司", address: "臺北市內湖區瑞光路300號", phone: "(02)2658-1234", city: "臺北市", district: "內湖區", extra: { licenseNo: "衛署醫器製字第000001號" } },
    { name: "中部醫材有限公司", address: "臺中市南屯區工業區一路50號", phone: "(04)2359-1234", city: "臺中市", district: "南屯區", extra: { licenseNo: "衛署醫器製字第000002號" } },
  ],
};

for (const [cat, list] of Object.entries(samples)) {
  const out = {
    category: cat,
    updatedAt: new Date().toISOString().slice(0, 10),
    count: list.length,
    institutions: list,
  };
  fs.writeFileSync(path.join(dir, `${cat}.json`), JSON.stringify(out, null, 2), "utf8");
  console.log(`✅ data/institutions/${cat}.json  (${list.length} 笔)`);
}
