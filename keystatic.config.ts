// ============================================================
// Keystatic 配置：内容存在仓库文件里（src/content/），后台网页编辑
// - 生产云端编辑：storage.kind = 'github'（内容提交到 GitHub 仓库，配合 OAuth + CI 自动部署）
// - 构建/本地读取：reader 读本地 YAML 文件，不依赖网络
// ============================================================
import { config, fields } from '@keystatic/core';

// 键值对（规格表/能力表共用）
const keyValue = () =>
  fields.object(
    { key: fields.text({ label: 'Key' }), value: fields.text({ label: 'Value' }) },
    { label: 'Pair' }
  );

// 标题+描述（优势/质控/服务流程共用）
const titleDesc = () =>
  fields.object(
    {
      title: fields.text({ label: 'Title' }),
      desc: fields.text({ label: 'Description', multiline: true }),
    },
    { label: 'Item' }
  );

const link = () =>
  fields.object(
    { label: fields.text({ label: 'Label' }), href: fields.text({ label: 'Href' }) },
    { label: 'Link' }
  );

export default config({
  // GitHub 存储：后台编辑直接提交到仓库（配合 OAuth App + CI 自动部署）
  storage: { kind: 'github', repo: 'odeReview/pcb-site' },

  ui: {
    brand: { name: 'YourCompany' },
    navigation: {
      Content: ['products', 'posts', 'categories', 'applications', 'testimonials', 'faqs'],
      Site: ['hero', 'siteSettings', 'navMenu', 'pageSeo'],
    },
  },

  collections: {
    products: {
      label: 'Products',
      path: 'src/content/products/*',
      format: { data: 'yaml' },
      slugField: 'slug',
      entryLayout: 'content',
      schema: {
        slug: fields.slug({ name: { label: 'Slug', description: 'URL 标识，如 multilayer-pcb（用于 /products/multilayer-pcb）' } }),
        name: fields.text({ label: 'Name', validation: { isRequired: true }, description: '产品名称，如 Multilayer PCB' }),
        category: fields.text({ label: 'Category', description: '所属分类名称，如 Standard PCB' }),
        categorySlug: fields.text({ label: 'Category Slug', description: '分类 URL 标识，如 standard-pcb' }),
        tag: fields.text({ label: 'Tag (Hot Sale / New)', description: '首页标记，留空则不显示' }),
        image: fields.image({ label: 'Image', directory: 'public/images/products', description: '上传产品图（SVG/PNG），存到 public/images/products/' }),
        short: fields.text({ label: 'Short Description', multiline: true, description: '列表/卡片上的简短介绍' }),
        summary: fields.text({ label: 'Summary (detail page)', multiline: true, description: '产品详情页正文简介' }),
        features: fields.array(fields.text({ label: 'Feature' }), { label: 'Key Features' }),
        specs: fields.array(keyValue(), { label: 'Specs', description: '规格表：Key / Value' }),
        applications: fields.array(fields.text({ label: 'Application' }), { label: 'Applications', description: '适用场景 slug，对应"Applications"列表' }),
        faq: fields.array(
          fields.object(
            {
              q: fields.text({ label: 'Question' }),
              a: fields.text({ label: 'Answer', multiline: true }),
            },
            { label: 'FAQ' }
          ),
          { label: 'FAQ', description: '该产品专属 FAQ' }
        ),
      },
    },

    posts: {
      label: 'Blog Posts',
      path: 'src/content/posts/*',
      format: { data: 'yaml' },
      slugField: 'slug',
      entryLayout: 'content',
      schema: {
        slug: fields.slug({ name: { label: 'Slug', description: 'URL 标识，如 pcb-layer-count-explained' } }),
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        category: fields.text({ label: 'Category', description: '文章分类名称' }),
        author: fields.text({ label: 'Author' }),
        date: fields.date({ label: 'Publish Date' }),
        readTime: fields.text({ label: 'Read Time', description: '如 5 min read' }),
        excerpt: fields.text({ label: 'Excerpt', multiline: true }),
        image: fields.image({ label: 'Image', directory: 'public/images/blog', description: '上传文章配图，存到 public/images/blog/' }),
        content: fields.array(
          fields.object(
            {
              type: fields.select({
                label: 'Type',
                options: [
                  { label: 'Paragraph', value: 'p' },
                  { label: 'Heading 2', value: 'h2' },
                  { label: 'Quote', value: 'quote' },
                  { label: 'List', value: 'ul' },
                ],
                defaultValue: 'p',
              }),
              text: fields.text({ label: 'Text' }),
              items: fields.array(fields.text({ label: 'List Item' }), { label: 'List Items' }),
            },
            { label: 'Block' }
          ),
          { label: 'Content' }
        ),
      },
    },

    categories: {
      label: 'Categories',
      path: 'src/content/categories/*',
      format: { data: 'yaml' },
      slugField: 'slug',
      schema: {
        slug: fields.slug({ name: { label: 'Slug' } }),
        name: fields.text({ label: 'Name' }),
        desc: fields.text({ label: 'Description', multiline: true }),
      },
    },

    pageSeo: {
      label: 'Page SEO',
      path: 'src/content/pageSeo/*',
      format: { data: 'yaml' },
      slugField: 'slug',
      schema: {
        slug: fields.slug({ name: { label: 'Slug (e.g. products)' } }),
        path: fields.text({ label: 'Path (e.g. /products)' }),
        title: fields.text({ label: 'Title' }),
        description: fields.text({ label: 'Description', multiline: true }),
        keywords: fields.text({ label: 'Keywords' }),
      },
    },
  },

  singletons: {
    siteSettings: {
      label: 'Site Settings',
      path: 'src/content/siteSettings/site',
      format: { data: 'yaml' },
      schema: {
        company: fields.object(
          {
            name: fields.text({ label: 'Site / Company Name' }),
            legalName: fields.text({ label: 'Legal Name' }),
            slogan: fields.text({ label: 'Slogan' }),
            shortDesc: fields.text({ label: 'Short Description', multiline: true }),
            email: fields.text({ label: 'Email' }),
            phone: fields.text({ label: 'Phone' }),
            whatsapp: fields.text({ label: 'WhatsApp' }),
            address: fields.text({ label: 'Address' }),
            founded: fields.integer({ label: 'Founded Year' }),
            website: fields.text({ label: 'Website URL' }),
          },
          { label: 'Company' }
        ),
        seo: fields.object(
          {
            homeTitle: fields.text({ label: 'Home Page Title' }),
            homeDescription: fields.text({ label: 'Home Description', multiline: true }),
            keywords: fields.text({ label: 'Default Keywords' }),
          },
          { label: 'SEO (Home)' }
        ),
        stats: fields.array(
          fields.object(
            { value: fields.text({ label: 'Value' }), label: fields.text({ label: 'Label' }) },
            { label: 'Stat' }
          ),
          { label: 'Stats' }
        ),
        certifications: fields.array(fields.text({ label: 'Certification' }), { label: 'Certifications' }),
        capabilities: fields.array(keyValue(), { label: 'Capabilities' }),
        advantages: fields.array(titleDesc(), { label: 'Advantages' }),
        processSteps: fields.array(
          fields.object(
            {
              step: fields.text({ label: 'Step' }),
              title: fields.text({ label: 'Title' }),
              desc: fields.text({ label: 'Description' }),
            },
            { label: 'Step' }
          ),
          { label: 'Process Steps' }
        ),
        qualityControl: fields.array(titleDesc(), { label: 'Quality Control' }),
        serviceProcess: fields.array(titleDesc(), { label: 'Service Process' }),
      },
    },

    navMenu: {
      label: 'Navigation Menu',
      path: 'src/content/navMenu/nav',
      format: { data: 'yaml' },
      schema: {
        headerLinks: fields.array(link(), { label: 'Header Links' }),
        footerLinks: fields.array(link(), { label: 'Footer Links' }),
      },
    },

    hero: {
      label: 'Home Hero (首屏)',
      path: 'src/content/hero/hero',
      format: { data: 'yaml' },
      schema: {
        badge: fields.text({ label: 'Badge (顶部小标签)' }),
        title1: fields.text({ label: 'Title 第1行' }),
        title2: fields.text({ label: 'Title 第2行(高亮)' }),
        subtitle: fields.text({ label: 'Subtitle' }),
        ctaText: fields.text({ label: '主按钮文字' }),
        ctaLink: fields.text({ label: '主按钮链接' }),
        secondaryText: fields.text({ label: '次按钮文字' }),
        secondaryLink: fields.text({ label: '次按钮链接' }),
        trust: fields.array(fields.text({ label: '信任点' }), { label: '信任点列表' }),
      },
    },

    applications: {
      label: 'Applications (应用场景)',
      path: 'src/content/applications/applications',
      format: { data: 'yaml' },
      schema: {
        items: fields.array(
          fields.object(
            {
              slug: fields.text({ label: 'Slug', description: '唯一标识，如 consumer-electronics（产品页关联用）' }),
              title: fields.text({ label: 'Title' }),
              desc: fields.text({ label: 'Description', multiline: true }),
              icon: fields.text({ label: 'Icon (emoji)' }),
            },
            { label: 'Application' }
          ),
          { label: 'Applications', itemLabel: (props) => props?.title || 'Application' }
        ),
      },
    },

    testimonials: {
      label: 'Testimonials (客户评价)',
      path: 'src/content/testimonials/testimonials',
      format: { data: 'yaml' },
      schema: {
        items: fields.array(
          fields.object(
            {
              name: fields.text({ label: 'Name' }),
              company: fields.text({ label: 'Company' }),
              country: fields.text({ label: 'Country' }),
              rating: fields.integer({ label: 'Rating (1-5)' }),
              text: fields.text({ label: 'Quote', multiline: true }),
            },
            { label: 'Testimonial' }
          ),
          { label: 'Testimonials', itemLabel: (props) => props?.name || 'Testimonial' }
        ),
      },
    },

    faqs: {
      label: 'FAQs (常见问题)',
      path: 'src/content/faqs/faqs',
      format: { data: 'yaml' },
      schema: {
        groups: fields.array(
          fields.object(
            {
              category: fields.text({ label: 'Category', description: '分组标题，如 Pricing & Quotation' }),
              items: fields.array(
                fields.object(
                  {
                    q: fields.text({ label: 'Question' }),
                    a: fields.text({ label: 'Answer', multiline: true }),
                  },
                  { label: 'FAQ' }
                ),
                { label: 'Questions' }
              ),
            },
            { label: 'Group' }
          ),
          { label: 'Groups', itemLabel: (props) => props?.category || 'Group' }
        ),
      },
    },
  },
});
