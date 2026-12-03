// ============================================================
// 网站全局数据：现在从 Sanity 的 siteSettings 读取（后台可编辑）
// 如果 Sanity 连不上或没有数据，自动回退到下面的默认值（构建不失败）
// ============================================================
import { getSiteSettings } from "../lib/content.js";

// ---- 默认值（兜底，Sanity 无数据时用）----
const defaults = {
  company: {
    name: "YourCompany",
    legalName: "YourCompany Electronics Co., Ltd.",
    slogan: "Professional PCB Manufacturer & Exporter",
    shortDesc:
      "A leading printed circuit board manufacturer in China, supplying high-quality PCBs to customers in over 30 countries since 2008.",
    email: "1399381234@qq.com",
    phone: "+86 000 0000 0000",
    whatsapp: "+86 000 0000 0000",
    address: "Industrial Park, Shenzhen, Guangdong, China",
    founded: 2008,
    website: "https://yourcompany.vinlinwu.workers.dev",
    logo: "/favicon.svg",
  },
  seo: {
    homeTitle: "YourCompany | Professional PCB Manufacturer & Exporter",
    homeDescription:
      "A leading printed circuit board manufacturer in China, supplying high-quality PCBs to customers in over 30 countries since 2008.",
    keywords:
      "PCB manufacturer, PCB supplier, China PCB, printed circuit board, custom PCB, PCB fabrication",
  },
  stats: [
    { value: "30+", label: "Countries Served" },
    { value: "18", label: "Years of Experience" },
    { value: "500+", label: "Global Customers" },
    { value: "200,000", label: "SQM Monthly Capacity" },
  ],
  certifications: [
    "ISO 9001",
    "ISO 14001",
    "IATF 16949",
    "UL Certified",
    "RoHS Compliant",
    "REACH Compliant",
  ],
  capabilities: [
    { key: "Layer count", value: "1 - 24 layers" },
    { key: "Min line width / spacing", value: "3 / 3 mil (0.075 mm)" },
    { key: "Min hole size", value: "0.10 mm" },
    { key: "Max board size", value: "600 x 900 mm" },
    { key: "Copper thickness", value: "0.5 - 6 oz" },
    { key: "Surface finish", value: "HASL, ENIG, OSP, Immersion Silver/Tin" },
    { key: "Board thickness", value: "0.2 - 6.0 mm" },
    { key: "Soldermask colors", value: "Green, Blue, Black, Red, White" },
  ],
  advantages: [
    {
      title: "Factory Direct Pricing",
      desc: "No middlemen. You buy directly from our own manufacturing base in China.",
    },
    {
      title: "ISO & UL Certified",
      desc: "ISO 9001, ISO 14001, IATF 16949 and UL certified quality system.",
    },
    {
      title: "Fast Turnaround",
      desc: "Prototype in 24 hours, mass production with 98% on-time delivery.",
    },
    {
      title: "Full Technical Support",
      desc: "Free DFM check and engineering support from our experienced team.",
    },
    {
      title: "Flexible MOQ",
      desc: "Low minimum order quantity to help you test the market risk-free.",
    },
    {
      title: "Global Shipping",
      desc: "DHL, FedEx, UPS and air / sea freight to over 30 countries worldwide.",
    },
  ],
  processSteps: [
    { step: "01", title: "Send Inquiry", desc: "Share your Gerber files or requirements." },
    { step: "02", title: "Get Quote", desc: "Receive a detailed quotation within 12 hours." },
    { step: "03", title: "DFM Check", desc: "Free design-for-manufacture engineering review." },
    { step: "04", title: "Production", desc: "Manufacturing with strict QC at every stage." },
    { step: "05", title: "Quality Control", desc: "AOI, electrical test and final inspection." },
    { step: "06", title: "Delivery", desc: "Fast, trackable shipping to your door." },
  ],
  qualityControl: [
    {
      title: "Incoming Material Inspection",
      desc: "Every batch of copper foil, prepreg and laminates is inspected against strict standards before production.",
    },
    {
      title: "In-Process Quality Control",
      desc: "Automated Optical Inspection (AOI) and operator checks at every critical process step.",
    },
    {
      title: "Electrical Testing",
      desc: "100% electrical test (flying probe or fixture) to guarantee circuit continuity and isolation.",
    },
    {
      title: "Final Inspection",
      desc: "Visual, dimensional and micro-section inspection per IPC-A-600 standards before packing.",
    },
    {
      title: "Traceability System",
      desc: "Every lot is traceable from raw material to shipment for complete accountability.",
    },
    {
      title: "Reliability Testing",
      desc: "Thermal shock, solderability and peel strength tests on representative samples.",
    },
  ],
  serviceProcess: [
    { title: "Consultation", desc: "Understand your requirements and recommend the best solution." },
    { title: "Quotation", desc: "Transparent pricing within 12 hours, no hidden costs." },
    { title: "Engineering", desc: "Free DFM review and design optimization." },
    { title: "Production", desc: "Fast, reliable manufacturing with strict QC." },
    { title: "Shipping", desc: "Flexible logistics with full tracking." },
    { title: "After-Sales", desc: "Responsive support and warranty for every order." },
  ],
};

// ---- 从 Keystatic 内容文件读取（无则回退默认值）----
let live = null;
try {
  const s = await getSiteSettings();
  if (s && s.company) live = s;
} catch (e) {
  live = null;
}

function arr(key, fallback) {
  const v = live?.[key];
  return Array.isArray(v) && v.length > 0 ? v : fallback;
}

export const company = { ...defaults.company, ...(live?.company || {}) };
export const seo = { ...defaults.seo, ...(live?.seo || {}) };
export const stats = arr("stats", defaults.stats);
export const certifications = arr("certifications", defaults.certifications);
export const capabilities = arr("capabilities", defaults.capabilities);
export const advantages = arr("advantages", defaults.advantages);
export const processSteps = arr("processSteps", defaults.processSteps);
export const qualityControl = arr("qualityControl", defaults.qualityControl);
export const serviceProcess = arr("serviceProcess", defaults.serviceProcess);
