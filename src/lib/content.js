// ============================================================
// 内容读取层：从 Keystatic 管理的文件（src/content/）读取
// 保留了原 sanity.js 的函数名，页面/组件无需改动
// ============================================================
import { createReader } from '@keystatic/core/reader';
import config from '../../keystatic.config';

const reader = createReader(process.cwd(), config);

// ---- 产品 ----
export async function getSanityProducts() {
  const items = await reader.collections.products.all();
  return items.map((i) => i.entry);
}
export async function getSanityProduct(slug) {
  // read(slug) 返回条目数据本身（非 {slug, entry}）
  return await reader.collections.products.read(slug);
}

// ---- 文章 ----
export async function getSanityPosts() {
  const items = await reader.collections.posts.all();
  return items.map((i) => i.entry);
}
export async function getSanityPost(slug) {
  // read(slug) 返回条目数据本身（非 {slug, entry}）
  return await reader.collections.posts.read(slug);
}
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ---- 分类 ----
export async function getCategories() {
  const items = await reader.collections.categories.all();
  return items.map((i) => i.entry);
}

// ---- 导航 ----
export async function getNavMenu() {
  return await reader.singletons.navMenu.read();
}

// ---- 每页 SEO ----
export async function getPageSeo(path) {
  let p = (path || '/').replace(/\/+$/, '');
  if (p === '') p = '/';
  const items = await reader.collections.pageSeo.all();
  const found = items.find((i) => i.entry.path === p);
  if (!found) return null;
  return {
    title: found.entry.title,
    description: found.entry.description,
    keywords: found.entry.keywords || '',
  };
}

// ---- 站点设置（单例）----
export async function getSiteSettings() {
  return await reader.singletons.siteSettings.read();
}

// ---- 首页首屏（单例）----
export async function getHero() {
  return await reader.singletons.hero.read();
}

// ---- 应用场景（单例）----
export async function getApplications() {
  const s = await reader.singletons.applications.read();
  return s?.items || [];
}

// ---- 客户评价（单例）----
export async function getTestimonials() {
  const s = await reader.singletons.testimonials.read();
  return s?.items || [];
}

// ---- 常见问题（单例）----
export async function getFaqs() {
  const s = await reader.singletons.faqs.read();
  return s?.groups || [];
}
