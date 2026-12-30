import type { MetadataRoute } from 'next'
import rawData from "@/data/clinics.json";
import rawDiseases from "@/data/diseases.json";
import rawSpecialties from "@/data/specialties.json";
import rawExams from "@/data/exams.json";
import rawSymptomGuide from "@/data/symptom-guide.json";
import rawCounties from "@/data/counties.json";
import {
  type Clinic,
  extractDepartments,
  normalizeCountyName,
  getCountyFromAddress,
} from "@/lib/clinics/departments";
import { CATEGORIES } from "@/lib/institutions/categories";
import { CITIES } from "@/lib/institutions/cities";
import { loadCategory } from "@/lib/institutions/loader";
import { resolveDistrict, shouldHaveDistrictPage } from "@/lib/institutions/districts";
import rawHospitals from "@/data/hospitals.json";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://tw16.net'

  const routes = [
    '', '/hospitals', '/clinics', '/rankings', '/guides',
    '/guides/cross-strait-guide', '/guides/health-checkup-guide',
    '/guides/new-resident-guide', '/guides/nhi-card-guide',
    '/guides/registration-guide', '/guides/blood-test-guide',
    '/guides/hypertension-guide',
    '/guides/hospital-level-guide',
    '/guides/first-visit-guide',
    '/guides/referral-guide',
    '/guides/emergency-guide',
    '/guides/medical-department-guide',
    '/guides/nhi-copayment-guide',
    '/guides/nhi-card-usage-guide',
    '/guides/nhi-enrollment-guide',
    '/guides/nhi-app-guide',
    '/guides/prescription-guide',
    '/guides/chronic-prescription-guide',
    '/guides/drug-interaction-guide',
    '/guides/medicine-storage-guide',
    '/guides/urine-test-guide',
    '/guides/liver-function-guide',
    '/guides/kidney-function-guide',
    '/guides/blood-sugar-guide',
    '/guides/elderly-medical-guide',
    '/guides/child-medical-guide',
    '/guides/pregnancy-checkup-guide',
    '/guides/diabetes-management-guide',
  '/guides/hyperlipidemia-guide',
  '/guides/chronic-kidney-disease-guide',
  '/guides/asthma-management-guide',
  '/guides/lipid-profile-guide',
  '/guides/thyroid-function-guide',
  '/guides/antibiotic-use-guide',
  '/guides/painkiller-safety-guide',
  '/guides/herbal-supplement-guide',
  '/guides/nhi-reimbursement-guide',
  '/guides/medical-record-guide',
  '/guides/foreigner-medical-guide',
  '/guides/disability-medical-guide',
  '/guides/rural-medical-guide',
  '/guides/hospitalization-prep-guide',
  '/guides/discharge-prep-guide',
    '/tools/assistant', '/tools/bmi',
    '/tools/health-tracker', '/tools/symptoms', '/tools/water',
    '/about', '/privacy', '/disclaimer'
  ]

  const staticUrls = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }))

  const clinics = (rawData as { clinics: Clinic[] }).clinics;

  const countyMap = new Map<string, Set<string>>();
  clinics.forEach((c) => {
    const county = getCountyFromAddress(c.address);
    if (county === "其他") return;
    if (!countyMap.has(county)) countyMap.set(county, new Set());
    extractDepartments(c).forEach((spec) => countyMap.get(county)!.add(spec));
  });

  const dynamicUrls: MetadataRoute.Sitemap = [];
  countyMap.forEach((specs, county) => {
    dynamicUrls.push({
      url: `${baseUrl}/clinics/${encodeURIComponent(county)}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    });
    if (county.includes("臺")) {
      dynamicUrls.push({
        url: `${baseUrl}/clinics/${encodeURIComponent(county.replace(/臺/g, "台"))}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }

    specs.forEach((spec) => {
      dynamicUrls.push({
        url: `${baseUrl}/clinics/${encodeURIComponent(`${county}-${spec}`)}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      });
      if (county.includes("臺")) {
        dynamicUrls.push({
          url: `${baseUrl}/clinics/${encodeURIComponent(`${county.replace(/臺/g, "台")}-${spec}`)}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
    });
  });

  const institutionUrls: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/institutions`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];
  for (const cat of CATEGORIES) {
    institutionUrls.push({
      url: `${baseUrl}/institutions/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    });
    const list = loadCategory(cat.slug);
    const citiesWithData = new Set(list.map((i) => i.city));
    for (const city of citiesWithData) {
      if (!(CITIES as readonly string[]).includes(city)) continue;
      institutionUrls.push({
        url: `${baseUrl}/institutions/${cat.slug}/${encodeURIComponent(city)}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    }
  }

  const districtUrls: MetadataRoute.Sitemap = [];
  for (const cat of CATEGORIES) {
    const counts = new Map<string, { city: string; district: string; count: number }>();
    for (const i of loadCategory(cat.slug)) {
      if (!(CITIES as readonly string[]).includes(i.city)) continue;
      const d = resolveDistrict(i);
      if (!d) continue;
      const key = i.city + "|" + d;
      const existing = counts.get(key);
      if (existing) existing.count++;
      else counts.set(key, { city: i.city, district: d, count: 1 });
    }
    for (const { city, district, count } of counts.values()) {
      if (!shouldHaveDistrictPage(cat.slug, count)) continue;
      districtUrls.push({
        url: baseUrl + "/institutions/" + cat.slug + "/" + encodeURIComponent(city) + "/" + encodeURIComponent(district),
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
      });
    }
  }

      // 疾病知識庫
  const diseases = rawDiseases as { slug: string }[];
  const diseaseUrls: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/diseases`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    ...diseases.map((d) => ({
      url: `${baseUrl}/diseases/${d.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  // 科別導覽
  const specialties = rawSpecialties as { slug: string }[];
  const specialtyUrls: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/specialties`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    ...specialties.map((s) => ({
      url: `${baseUrl}/specialties/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  // 檢查解讀
  const exams = rawExams as { slug: string }[];
  const examUrls: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/exams`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    ...exams.map((e) => ({
      url: `${baseUrl}/exams/${e.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  // 症狀百科
  const symptomGuide = rawSymptomGuide as { slug: string }[];
  const symptomGuideUrls: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/symptoms`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    ...symptomGuide.map((s) => ({
      url: `${baseUrl}/symptoms/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  // 縣市醫療資源報告
  const counties = rawCounties as { slug: string }[];
  const countyUrls: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/counties`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    ...counties.map((c) => ({
      url: `${baseUrl}/counties/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];


const hospitalsData = (rawHospitals as { hospitals: { id: string }[] }).hospitals;
const hospitalUrls: MetadataRoute.Sitemap = hospitalsData.map((h) => ({
  url: `${baseUrl}/hospitals/${h.id}`,
  lastModified: new Date(),
  changeFrequency: 'monthly' as const,
  priority: 0.7,
}));

return [...staticUrls, ...dynamicUrls, ...institutionUrls, ...districtUrls, ...diseaseUrls, ...specialtyUrls, ...examUrls, ...symptomGuideUrls, ...countyUrls, ...hospitalUrls]
}
