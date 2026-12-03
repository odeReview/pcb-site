// ============================================================
// 种子脚本：把现有内容转成 Keystatic 管理的 YAML 文件（src/content/）
// - 产品/文章/分类/导航/每页SEO：读旧项目缓存（src/lib/.cache/*.json，真实内容，无需网络）
// - siteSettings：先拉 Sanity，失败则用下方默认值
// 运行：node scripts/seed-keystatic.mjs
// ============================================================
import { mkdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const CACHE = 'E:/222/astro-trade-site/src/lib/.cache';
const OUT = (p) => join(root, 'src', 'content', p);

async function writeYaml(rel, data) {
  const file = OUT(rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, stringify(data, { lineWidth: 120 }), 'utf8');
  console.log('  ✓', rel);
}

// ---- siteSettings 默认值（Sanity 拉不到时兜底）----
const defaults = {
  company: {
    name: 'YourCompany',
    legalName: 'YourCompany Electronics Co., Ltd.',
    slogan: 'Professional PCB Manufacturer & Exporter',
    shortDesc:
      'A leading printed circuit board manufacturer in China, supplying high-quality PCBs to customers in over 30 countries since 2008.',
    email: '1399381234@qq.com',
    phone: '+86 000 0000 0000',
    whatsapp: '+86 000 0000 0000',
    address: 'Industrial Park, Shenzhen, Guangdong, China',
    founded: 2008,
    website: 'https://yourcompany.vinlinwu.workers.dev',
  },
  seo: {
    homeTitle: 'YourCompany | Professional PCB Manufacturer & Exporter',
    homeDescription:
      'A leading printed circuit board manufacturer in China, supplying high-quality PCBs to customers in over 30 countries since 2008.',
    keywords:
      'PCB manufacturer, PCB supplier, China PCB, printed circuit board, custom PCB, PCB fabrication',
  },
  stats: [
    { value: '30+', label: 'Countries Served' },
    { value: '18', label: 'Years of Experience' },
    { value: '500+', label: 'Global Customers' },
    { value: '200,000', label: 'SQM Monthly Capacity' },
  ],
  certifications: ['ISO 9001', 'ISO 14001', 'IATF 16949', 'UL Certified', 'RoHS Compliant', 'REACH Compliant'],
  capabilities: [
    { key: 'Layer count', value: '1 - 24 layers' },
    { key: 'Min line width / spacing', value: '3 / 3 mil (0.075 mm)' },
    { key: 'Min hole size', value: '0.10 mm' },
    { key: 'Max board size', value: '600 x 900 mm' },
    { key: 'Copper thickness', value: '0.5 - 6 oz' },
    { key: 'Surface finish', value: 'HASL, ENIG, OSP, Immersion Silver/Tin' },
    { key: 'Board thickness', value: '0.2 - 6.0 mm' },
    { key: 'Soldermask colors', value: 'Green, Blue, Black, Red, White' },
  ],
  advantages: [
    { title: 'Factory Direct Pricing', desc: 'No middlemen. You buy directly from our own manufacturing base in China.' },
    { title: 'ISO & UL Certified', desc: 'ISO 9001, ISO 14001, IATF 16949 and UL certified quality system.' },
    { title: 'Fast Turnaround', desc: 'Prototype in 24 hours, mass production with 98% on-time delivery.' },
    { title: 'Full Technical Support', desc: 'Free DFM check and engineering support from our experienced team.' },
    { title: 'Flexible MOQ', desc: 'Low minimum order quantity to help you test the market risk-free.' },
    { title: 'Global Shipping', desc: 'DHL, FedEx, UPS and air / sea freight to over 30 countries worldwide.' },
  ],
  processSteps: [
    { step: '01', title: 'Send Inquiry', desc: 'Share your Gerber files or requirements.' },
    { step: '02', title: 'Get Quote', desc: 'Receive a detailed quotation within 12 hours.' },
    { step: '03', title: 'DFM Check', desc: 'Free design-for-manufacture engineering review.' },
    { step: '04', title: 'Production', desc: 'Manufacturing with strict QC at every stage.' },
    { step: '05', title: 'Quality Control', desc: 'AOI, electrical test and final inspection.' },
    { step: '06', title: 'Delivery', desc: 'Fast, trackable shipping to your door.' },
  ],
  qualityControl: [
    { title: 'Incoming Material Inspection', desc: 'Every batch of copper foil, prepreg and laminates is inspected against strict standards before production.' },
    { title: 'In-Process Quality Control', desc: 'Automated Optical Inspection (AOI) and operator checks at every critical process step.' },
    { title: 'Electrical Testing', desc: '100% electrical test (flying probe or fixture) to guarantee circuit continuity and isolation.' },
    { title: 'Final Inspection', desc: 'Visual, dimensional and micro-section inspection per IPC-A-600 standards before packing.' },
    { title: 'Traceability System', desc: 'Every lot is traceable from raw material to shipment for complete accountability.' },
    { title: 'Reliability Testing', desc: 'Thermal shock, solderability and peel strength tests on representative samples.' },
  ],
  serviceProcess: [
    { title: 'Consultation', desc: 'Understand your requirements and recommend the best solution.' },
    { title: 'Quotation', desc: 'Transparent pricing within 12 hours, no hidden costs.' },
    { title: 'Engineering', desc: 'Free DFM review and design optimization.' },
    { title: 'Production', desc: 'Fast, reliable manufacturing with strict QC.' },
    { title: 'Shipping', desc: 'Flexible logistics with full tracking.' },
    { title: 'After-Sales', desc: 'Responsive support and warranty for every order.' },
  ],
};

// 路径 → 文件名 slug
function pathSlug(p) {
  const s = p.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
  return s || 'root';
}

// ---- 读旧项目缓存 ----
const { readFile } = await import('node:fs/promises');
async function readJson(f) {
  try {
    return JSON.parse(await readFile(join(CACHE, f), 'utf8'));
  } catch (e) {
    console.warn('  ⚠ 缓存缺失:', f);
    return null;
  }
}

console.log('=== 种子：产品 ===');
const products = await readJson('products.json');
if (products) for (const p of products) await writeYaml(`products/${p.slug}.yaml`, p);

console.log('=== 种子：文章 ===');
// 文章用 src/data/posts.js（已是站点所需的 {type,text,items} 格式），
// 不用 Sanity 缓存（缓存是富文本块，含 _key/_type，Keystatic 不接受）
const { posts } = await import('../src/data/posts.js');
for (const p of posts) {
  await writeYaml(`posts/${p.slug}.yaml`, {
    slug: p.slug,
    title: p.title,
    category: p.category,
    author: p.author,
    date: p.date,
    readTime: p.readTime,
    excerpt: p.excerpt,
    image: p.image,
    content: p.content,
  });
}

console.log('=== 种子：分类 ===');
const categories = await readJson('categories.json');
if (categories) for (const c of categories) await writeYaml(`categories/${c.slug}.yaml`, c);

console.log('=== 种子：导航 ===');
const nav = await readJson('navMenu.json');
if (nav) await writeYaml('navMenu/nav.yaml', nav);

console.log('=== 种子：每页SEO ===');
const { readdir } = await import('node:fs/promises');
let pageSeoFiles = [];
try {
  pageSeoFiles = (await readdir(CACHE)).filter((f) => f.startsWith('pageSeo-'));
} catch {}
const seoMap = {};
for (const f of pageSeoFiles) {
  const data = await readJson(f);
  if (data) {
    // 从缓存文件名还原 path（pageSeo-_products.json → /products）
    const raw = f.replace('pageSeo-', '').replace('.json', '').replace(/_/g, '/');
    const path = raw === '/' ? '/' : raw;
    seoMap[path] = data;
  }
}
for (const [path, s] of Object.entries(seoMap)) {
  await writeYaml(`pageSeo/${pathSlug(path)}.yaml`, { slug: pathSlug(path), path, ...s });
}

console.log('=== 种子：siteSettings（Sanity 拉取 → 兜底默认值）===');
let site = defaults;
try {
  const { createClient } = await import('@sanity/client');
  const client = createClient({
    projectId: 'sxlpzitm',
    dataset: 'production',
    apiVersion: '2023-01-01',
    token: process.env.SANITY_API_TOKEN,
    useCdn: false,
  });
  const s = await client.fetch(`*[_type == "siteSettings"][0]`);
  if (s) {
    site = {
      company: s.company || defaults.company,
      seo: s.seo || defaults.seo,
      stats: s.stats || defaults.stats,
      certifications: s.certifications || defaults.certifications,
      capabilities: s.capabilities || defaults.capabilities,
      advantages: s.advantages || defaults.advantages,
      processSteps: s.processSteps || defaults.processSteps,
      qualityControl: s.qualityControl || defaults.qualityControl,
      serviceProcess: s.serviceProcess || defaults.serviceProcess,
    };
    console.log('  ✓ 用 Sanity 实时 siteSettings');
  } else {
    console.log('  (Sanity 无 siteSettings，用默认值)');
  }
} catch (e) {
  console.log('  ⚠ Sanity 拉取失败，用默认值:', e.message || e);
}
await writeYaml('siteSettings/site.yaml', site);

console.log('\n=== 种子完成 ===');
