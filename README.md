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

## 四、上线到"客户能用"（已完成）

当前 `keystatic.config.ts` 是 `storage: { kind: 'github', repo: 'odeReview/pcb-site' }`，后台登录走 GitHub OAuth。

**已上线：** `https://yourcompany-keystatic.vinlinwu.workers.dev`
- 后台：`/keystatic` → **Log in with GitHub** → 改内容 → Save 自动提交 GitHub → CI 自动构建部署 → 自动上线
- GitHub OAuth App 回调地址：`https://yourcompany-keystatic.vinlinwu.workers.dev/api/keystatic/github/oauth/callback`（注意含 `/oauth/`）
- ⚠️ **OAuth scope 补丁**：`scripts/patch-oauth-scope.mjs` 在 `npm run build` 后给 Keystatic 授权注入 `scope=public_repo`。原因：Keystatic 的 authorize 不请求 scope，导致令牌 scope 为空、保存内容报 `createCommitOnBranch` 错。**升级 Keystatic 后若产物格式变化需检查此脚本。**
- 部署工作流：`.github/workflows/deploy.yml`（push 到 main → build → `wrangler deploy`）
- Cloudflare Worker secrets（OAuth 用）：`KEYSTATIC_GITHUB_CLIENT_ID` / `KEYSTATIC_GITHUB_CLIENT_SECRET` / `KEYSTATIC_SECRET`
- GitHub repo secrets：`CF_API_TOKEN` / `CF_ACCOUNT_ID`

> 若换新客户站：复制本仓库 → 改 `keystatic.config.ts` 的 `repo` 指向新客户仓库 → 换 OAuth App 回调 → 部署新 Worker。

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
