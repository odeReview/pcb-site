// ============================================================
// 种子脚本：把旧硬编码 data/*.js 转成 Keystatic 单例 YAML
// 运行：node scripts/seed-singletons.mjs
// ============================================================
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import YAML from 'yaml';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const content = join(root, 'src', 'content');

// 动态导入旧数据文件（Windows 路径需 file:// URL）
const { applications } = await import(pathToFileURL(join(root, 'src', 'data', 'applications.js')).href);
const { testimonials } = await import(pathToFileURL(join(root, 'src', 'data', 'testimonials.js')).href);
const { faqs } = await import(pathToFileURL(join(root, 'src', 'data', 'faqs.js')).href);

const docs = {
  applications: { items: applications },
  testimonials: { items: testimonials },
  faqs: { groups: faqs },
};

for (const [name, data] of Object.entries(docs)) {
  const dir = join(content, name);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${name}.yaml`);
  writeFileSync(file, YAML.stringify(data), 'utf8');
  console.log(`✓ 写入 ${name}.yaml（${JSON.stringify(data).length} 字符）`);
}
console.log('完成：applications / testimonials / faqs 已种子化');
