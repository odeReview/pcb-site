# 企业网站（Keystatic 版）

> 标准企业官网后台基线：**Keystatic（内容=Git 仓库 YAML）+ Astro（静态站）+ Cloudflare（部署）**
> 内容与代码分离，零数据库、零月费、可二次开发、可多客户复用。

---

## 一、这是什么

- **前台**：纯静态 Astro 站点（19 页：首页/产品×8/博客×4/关于/应用/联系/FAQ + 每页独立 SEO、sitemap、结构化数据）
- **后台**：Keystatic 网页后台（`/keystatic`），浏览器里改产品/文章/分类/导航/每页 SEO/站点设置/首页首屏
- **内容**：全部在 `src/content/**/*.yaml`（Git 仓库里，可回滚、可迁移）
- **部署**：Cloudflare Workers（`yourcompany-keystatic`，免费、全球 CDN）
- **询盘**：`POST /api/inquiry` → Web3Forms 发邮件（免费，无数据库）

**一条链路**：改内容 → 提交 Git → CI 自动构建 → Cloudflare 自动上线。

---

## 二、本地开发

```bash
# 1. 安装依赖
npm install

# 2. 起本地服务（后台也在里面）
npm run dev
# 站点：http://localhost:4322
# 后台：http://localhost:4322/keystatic
```

> `astro dev` 用 Node 本地服务，后台（`storage: local`）直接读/写仓库里的 YAML，**本地可完整编辑预览**。
> 后台是客户端渲染的 React 应用，首次打开需等 Vite 编译依赖，稍等几秒。

**后台能做的**（和内容库 YAML 一一对应）：
| 导航 | 集合 | 说明 |
|------|------|------|
| CONTENT | Products | 8 个产品：slug/名称/分类/标签/**图片上传**/简介/摘要/特性/规格表/应用/FAQ |
| CONTENT | Blog Posts | 4 篇文章：标题/slug/分类/作者/日期/摘要/**图片上传**/正文 |
| CONTENT | Categories | 3 个分类：名称/slug/描述 |
| CONTENT | Applications | 8 个应用场景：slug/标题/描述/图标（产品页关联） |
| CONTENT | Testimonials | 6 条客户评价：姓名/公司/国家/评分/引语 |
| CONTENT | FAQs | 5 组常见问题：分组标题 + 问答 |
| SITE | Home Hero | 首页首屏：徽标/标题/副标题/按钮/信任点 |
| SITE | Site Settings | 公司信息/首页SEO/统计/认证/能力/优势/流程/质控 |
| SITE | Navigation Menu | 顶部/底部导航 |
| SITE | Page SEO | 7 页独立 SEO：标题/描述/关键词 |

> 图片：产品/文章用**上传控件**（媒体库），自动存到 `public/images/products/`、`public/images/blog/`，无需手填路径。

---

## 三、构建 + 部署

```bash
# 构建（页面预渲染为静态 + 后台/API 打包进 Worker）
npm run build
# 产物：dist/client（静态站）+ dist/server（Worker: entry.mjs + wrangler.json）

# 部署到 Cloudflare（用构建生成的配置，新 Worker 名 yourcompany-keystatic）
npx wrangler deploy --config dist/server/wrangler.json
# 线上地址：https://yourcompany-keystatic.vinlinwu.workers.dev
```

> `astro build` 才启用 Cloudflare 适配器（混合渲染）。`dist/client` = 静态站，`dist/server` = Worker（含 /keystatic 后台 + /api/*）。
> `wrangler.jsonc` 里的 `name` 已是 `yourcompany-keystatic`（**新站，不覆盖线上旧站 yourcompany**）。
> 部署需要 Cloudflare 凭据：`CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`（环境变量或 `wrangler login`）。

---

## 四、上线到"客户能用"（还需 3 步，需要你参与）

当前 `keystatic.config.ts` 是 `storage: local`（仅本地开发可写）。要让**客户在浏览器里改内容并自动上线**，必须：

### 步骤 1：建 Git 远程仓库（GitHub/GitLab 都行，免费）
把本项目推到远程仓库（`git remote add origin <你的仓库地址> && git push -u origin main`）。

### 步骤 2：改 `keystatic.config.ts` 为 github 存储
```ts
storage: { kind: 'github', repo: '<你的账号>/<你的仓库名>' }
```

### 步骤 3：配 GitHub OAuth App + CI 密钥
1. GitHub → Settings → Developer settings → OAuth Apps → New → 回调地址填你的域名 + `/api/keystatic/github/callback`。
2. 把 OAuth `Client ID/Secret` 设到 Worker 环境变量（`KEYSTATIC_GITHUB_CLIENT_ID` / `KEYSTATIC_GITHUB_CLIENT_SECRET`）。
3. 仓库 Secrets 加 `CF_API_TOKEN`、`CF_ACCOUNT_ID`（`.github/workflows/deploy.yml` 用它们在 push 后自动部署）。

**完成 3 步后**：客户在 `https://yourcompany-keystatic.vinlinwu.workers.dev/keystatic` 登录 GitHub 改内容 → 自动提交 → CI 自动上线。全程 0 元。

---

## 五、二次开发（给客户加字段/模块）

扩展 = 改 `keystatic.config.ts`（内容模型）+ 对应 Astro 页面，**内容文件不动**：

| 想做什么 | 怎么改 |
|---------|--------|
| 给产品加字段（如"认证"）| `keystatic.config.ts` products schema 加一行 + 页面渲染 |
| 新增模块（如"招聘"）| 加一个 collection + 一个 Astro 页面 |
| 换模板/版式 | 改 `.astro` 组件，内容不动 |
| 接自己的域名 | Cloudflare 绑定域名，`astro.config.mjs` 改 `site` |

**多客户复用**：每客户复制本仓库 → 改 `keystatic.config.ts` 品牌/字段 → 填内容 → 每客户一个 Git 仓库 + 一个 CF Worker（全免费）。

---

## 六、技术栈

- [Astro](https://astro.build) 7（静态优先 + 按需渲染）
- [Keystatic](https://keystatic.com)（内容后台，内容=Git YAML）
- [@astrojs/cloudflare](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)（混合渲染适配器）
- [@astrojs/react](https://docs.astro.build/en/guides/integrations-guide/react/)（Keystatic 后台 UI）
- Cloudflare Workers + GitHub Actions
