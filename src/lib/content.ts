import { supabaseAdmin } from '@/lib/supabase/admin';

export function normalizeImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  let cleanUrl = String(url).trim();
  if (!cleanUrl || cleanUrl === 'undefined' || cleanUrl === 'null') return '';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mcoplwoakqdcezccqubr.supabase.co';

  // Handle legacy /api/media/ relative paths saved in DB
  if (cleanUrl.startsWith('/api/media/')) {
    const relativePath = cleanUrl.replace(/^\/api\/media\//, '');
    return `${supabaseUrl}/storage/v1/object/public/${relativePath}`;
  }

  // Handle relative /storage/v1/ paths
  if (cleanUrl.startsWith('/storage/v1/')) {
    return `${supabaseUrl}${cleanUrl}`;
  }

  // If relative path without slash or starting with folder, e.g. "project-images/..."
  if (cleanUrl.startsWith('project-images/')) {
    return `${supabaseUrl}/storage/v1/object/public/${cleanUrl}`;
  }

  return cleanUrl;
}

export interface ProjectPreview {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  cover_image_url: string | null;
  category: string;
  is_featured: boolean;
  sort_order: number;
}

export interface ProjectDetailItem extends ProjectPreview {
  description: string | null;
  challenge: string | null;
  process: string | null;
  solution: string | null;
  outcome: string | null;
  client_name: string | null;
  project_year: string | null;
  duration: string | null;
  seo_description: string | null;
  og_image_url: string | null;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  icon: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  sort_order: number;
}

export interface TestimonialItem {
  id: string;
  client_name: string;
  client_title: string | null;
  client_company: string | null;
  client_avatar_url: string | null;
  content: string;
  rating: number;
  is_featured: boolean;
  sort_order: number;
}

export interface ResumeFile {
  id: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  version: number;
  is_active: boolean;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
}

const fallbackProjects: ProjectDetailItem[] = [
  {
    id: 'project-1',
    title: 'Northstar Identity System',
    slug: 'northstar-identity-system',
    short_description: 'A refined brand system for a hospitality startup that needed to feel premium, calm, and memorable.',
    cover_image_url: null,
    category: 'Branding',
    is_featured: true,
    sort_order: 1,
    description: 'A complete brand refresh that balanced luxury, clarity, and a calm hospitality experience across touchpoints.',
    challenge: 'The company needed a visual system that felt premium without losing warmth or approachability.',
    process: 'We explored positioning, messaging, and visual language before translating it into a scalable identity suite.',
    solution: 'We built a full brand toolkit with a flexible type system, refined palette, and digital-ready assets.',
    outcome: 'The new identity gave the brand a more confident launch presence and stronger recognition across digital and print.',
    client_name: 'Northstar Studio',
    project_year: '2024',
    duration: '6 weeks',
    seo_description: 'A refined brand system for a hospitality startup focused on premium, calm, and memorable experiences.',
    og_image_url: null,
  },
  {
    id: 'project-2',
    title: 'Aster Packaging Refresh',
    slug: 'aster-packaging-refresh',
    short_description: 'Packaging design that elevated a wellness product line and made it stand out on crowded shelves.',
    cover_image_url: null,
    category: 'Packaging',
    is_featured: true,
    sort_order: 2,
    description: 'A packaging redesign that made the product line feel more premium, intuitive, and shelf-ready.',
    challenge: 'The product needed stronger recognition in retail channels while staying aligned with a wellness-driven brand.',
    process: 'We combined structural thinking, typography, and messaging to sharpen the packaging story.',
    solution: 'We introduced a cleaner structure, a bolder visual hierarchy, and a more premium finish direction.',
    outcome: 'The packaging refreshed the brand impression and improved shelf visibility in a challenging category.',
    client_name: 'Aster Labs',
    project_year: '2023',
    duration: '4 weeks',
    seo_description: 'A packaging refresh that elevated a wellness product line and improved retail presence.',
    og_image_url: null,
  },
  {
    id: 'project-3',
    title: 'Flux Digital Experience',
    slug: 'flux-digital-experience',
    short_description: 'A product-led website and experience system designed to simplify complex services.',
    cover_image_url: null,
    category: 'UI Design',
    is_featured: true,
    sort_order: 3,
    description: 'A digital experience focused on reducing friction and guiding users through a complex service journey.',
    challenge: 'The business had strong offerings but needed a more intuitive experience to help visitors convert.',
    process: 'We mapped the user journey, refined the information architecture, and shaped the visual interface around clarity.',
    solution: 'We designed a polished website experience and a reusable system for content and interaction patterns.',
    outcome: 'The new experience improved content comprehension, boosted confidence, and supported stronger lead generation.',
    client_name: 'Flux Labs',
    project_year: '2025',
    duration: '8 weeks',
    seo_description: 'A product-led digital experience designed to simplify complex services and improve conversion.',
    og_image_url: null,
  },
];

const fallbackServices: ServiceItem[] = [
  {
    id: 'service-1',
    title: 'Brand Identity',
    slug: 'brand-identity',
    description: 'Logos, visual systems, and positioning that help founders communicate with clarity and confidence.',
    icon: '✦',
    cover_image_url: null,
    is_featured: true,
    sort_order: 1,
  },
  {
    id: 'service-2',
    title: 'Packaging Design',
    slug: 'packaging-design',
    description: 'Shelf-ready packaging that balances storytelling, function, and conversion at the point of sale.',
    icon: '◌',
    cover_image_url: null,
    is_featured: true,
    sort_order: 2,
  },
  {
    id: 'service-3',
    title: 'UI/UX Design',
    slug: 'ui-ux-design',
    description: 'Thoughtful interfaces that turn messy products into intuitive, high-converting digital experiences.',
    icon: '⬢',
    cover_image_url: null,
    is_featured: true,
    sort_order: 3,
  },
];

const fallbackTestimonials: TestimonialItem[] = [
  {
    id: 'testimonial-1',
    client_name: 'Mina Chen',
    client_title: 'Founder',
    client_company: 'Northstar Studio',
    client_avatar_url: null,
    content: 'Abuzar translated our vision into a brand system that feels both premium and deeply human. Every detail was intentional.',
    rating: 5,
    is_featured: true,
    sort_order: 1,
  },
  {
    id: 'testimonial-2',
    client_name: 'Daniel Rivera',
    client_title: 'Product Director',
    client_company: 'Flux Labs',
    client_avatar_url: null,
    content: 'The launch experience was just as polished as the design itself. The care for detail made the partnership effortless.',
    rating: 5,
    is_featured: true,
    sort_order: 2,
  },
];

const fallbackResume: ResumeFile = {
  id: 'resume-1',
  file_name: 'Abuzar-Resume.pdf',
  file_url: '/resume.pdf',
  file_size: 0,
  version: 1,
  is_active: true,
};

async function safeQuery<T>(
  callback: () => Promise<{ data: T | null; error: unknown }>
): Promise<{ data: T | null; error: unknown }> {
  try {
    return await callback();
  } catch {
    return { data: null, error: new Error('Database query failed') };
  }
}

export async function getPublishedProjects(limit = 100): Promise<ProjectPreview[]> {
  const fallback = fallbackProjects.slice(0, limit);
  const { data, error } = await safeQuery<ProjectPreview[]>(async () =>
    supabaseAdmin!
      .from('projects')
      .select('id, title, slug, short_description, cover_image_url, category, is_featured, sort_order')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .limit(limit)
  );

  if (error || !data) return fallback;
  return data;
}

export async function getPublishedServices(limit = 6): Promise<ServiceItem[]> {
  const fallback = fallbackServices.slice(0, limit);
  const { data, error } = await safeQuery<ServiceItem[]>(async () =>
    supabaseAdmin!
      .from('services')
      .select('id, title, slug, description, icon, cover_image_url, is_featured, sort_order')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .limit(limit)
  );

  if (error || !data) return fallback;
  return data;
}

export async function getFeaturedTestimonials(limit = 3): Promise<TestimonialItem[]> {
  const fallback = fallbackTestimonials.slice(0, limit);
  const { data, error } = await safeQuery<TestimonialItem[]>(async () =>
    supabaseAdmin!
      .from('testimonials')
      .select('id, client_name, client_title, client_company, client_avatar_url, content, rating, is_featured, sort_order')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .limit(limit)
  );

  if (error || !data) return fallback;
  return data;
}

export async function getProjectBySlug(slug: string): Promise<ProjectDetailItem | null> {
  const fallback = fallbackProjects.find((project) => project.slug === slug) ?? null;
  const { data, error } = await safeQuery<ProjectDetailItem>(async () =>
    supabaseAdmin!
      .from('projects')
      .select('id, title, slug, short_description, cover_image_url, category, is_featured, sort_order, description, challenge, process, solution, outcome, client_name, project_year, duration, seo_description, og_image_url')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()
  );

  if (error || !data) return fallback;
  return data;
}

export async function getActiveResume(): Promise<ResumeFile | null> {
  const { data, error } = await safeQuery<ResumeFile>(async () =>
    supabaseAdmin!
      .from('resumes')
      .select('id, file_name, file_url, file_size, version, is_active')
      .eq('is_active', true)
      .order('version', { ascending: false })
      .limit(1)
      .single()
  );

  if (error || !data) return fallbackResume;
  return data;
}

export async function getContactInfo(): Promise<ContactInfo> {
  const fallback: ContactInfo = {
    email: 'hello@abuzar.design',
    phone: '+1 (555) 000-0000',
    address: '123 Design Street, Creative City',
  };
  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!
      .from('site_settings')
      .select('value')
      .eq('key', 'contact_info')
      .maybeSingle()
  );

  if (error || !data || !data.value) return fallback;
  return {
    email: data.value.email || fallback.email,
    phone: data.value.phone || fallback.phone,
    address: data.value.address || fallback.address,
  };
}

export async function getHeroCarousel(): Promise<any[]> {
  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!
      .from('site_settings')
      .select('value')
      .eq('key', 'hero_carousel')
      .maybeSingle()
  );
  if (error || !data) return [];
  return data.value || [];
}

export async function getHeroPersonImage(): Promise<any> {
  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!
      .from('site_settings')
      .select('value')
      .eq('key', 'hero_person_image')
      .maybeSingle()
  );
  if (error || !data) return { image_url: '', cut_style: 'polygon', location_badge: 'Dubai, UAE' };
  return { location_badge: 'Dubai, UAE', ...(data.value || {}) };
}

// --- Blog CMS Types ---

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface BlogPostPreview {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  featured_image: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  category?: BlogCategory;
  read_time?: string;
}

export interface BlogPostDetail extends BlogPostPreview {
  content: string;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
}

const fallbackBlogPosts = [
  {
    id: 'b1',
    slug: 'why-brand-strategy-before-design',
    title: 'Why Strategy Should Always Come Before Design',
    excerpt:
      "Too many brands rush to the visual before answering the foundational questions. Here's why strategy is the most important design tool you have.",
    category: 'Branding',
    date: 'June 2025',
    read_time: '5 min read',
  },
  {
    id: 'b2',
    slug: 'packaging-that-sells',
    title: 'The Anatomy of Packaging That Actually Sells',
    excerpt:
      'Great packaging does more than look good on a shelf — it communicates a promise, earns trust, and drives a decision in under three seconds.',
    category: 'Packaging',
    date: 'May 2025',
    read_time: '7 min read',
  },
  {
    id: 'b3',
    slug: 'logo-vs-brand-identity',
    title: 'A Logo Is Not a Brand Identity (And Why That Matters)',
    excerpt:
      'Clients often ask for a logo when what they really need is a system. Understanding the difference is the first step toward a brand that actually works.',
    category: 'Branding',
    date: 'April 2025',
    read_time: '4 min read',
  },
  {
    id: 'b4',
    slug: 'typography-in-brand-design',
    title: "Typography Is 80% of Your Brand's Personality",
    excerpt:
      'The typeface you choose says more about your brand than you might think. A deep dive into type selection for brand systems that endure.',
    category: 'Design Theory',
    date: 'March 2025',
    read_time: '6 min read',
  },
  {
    id: 'b5',
    slug: 'how-i-run-a-brand-discovery-session',
    title: 'How I Run a Brand Discovery Session',
    excerpt:
      'A behind-the-scenes look at the questions I ask, the exercises I use, and the insights that shape every project I start.',
    category: 'Process',
    date: 'February 2025',
    read_time: '8 min read',
  },
  {
    id: 'b6',
    slug: 'color-in-brand-identity',
    title: 'Choosing Brand Colors That Last 10 Years',
    excerpt:
      "Timeless palettes look fresh for years. Trend-driven colors look fresh for 18 months, then feel dated. Here's how to build a color system.",
    category: 'Design Theory',
    date: 'January 2025',
    read_time: '5 min read',
  },
];

function calculateReadTime(content: string): string {
  const words = (content || '').trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const fallback: BlogCategory[] = [
    { id: 'cat-1', name: 'Branding', slug: 'branding', created_at: '' },
    { id: 'cat-2', name: 'Packaging', slug: 'packaging', created_at: '' },
    { id: 'cat-3', name: 'Design Theory', slug: 'design-theory', created_at: '' },
    { id: 'cat-4', name: 'Process', slug: 'process', created_at: '' },
  ];
  const { data, error } = await safeQuery<BlogCategory[]>(async () =>
    supabaseAdmin!
      .from('blog_categories')
      .select('id, name, slug, created_at')
      .order('name', { ascending: true })
  );
  if (error || !data) return fallback;
  return data;
}

export async function getPublishedBlogPosts(categorySlug?: string, limit = 10): Promise<BlogPostPreview[]> {
  let fallback = fallbackBlogPosts;
  if (categorySlug && categorySlug !== 'All') {
    fallback = fallbackBlogPosts.filter((p) => p.category.toLowerCase() === categorySlug.toLowerCase());
  }
  const fallbackMapped = fallback.slice(0, limit).map((p) => ({
    id: p.id,
    category_id: null,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    featured_image: null,
    published: true,
    published_at: p.date,
    created_at: '',
    category: { id: '', name: p.category, slug: p.category.toLowerCase(), created_at: '' },
    read_time: p.read_time,
  }));

  const { data, error } = await safeQuery<any[]>(async () => {
    let query = supabaseAdmin!
      .from('blog_posts')
      .select('id, category_id, title, slug, excerpt, content, featured_image, published, published_at, created_at, blog_categories(id, name, slug)')
      .eq('published', true)
      .order('published_at', { ascending: false });

    if (categorySlug && categorySlug !== 'All') {
      query = supabaseAdmin!
        .from('blog_posts')
        .select('id, category_id, title, slug, excerpt, content, featured_image, published, published_at, created_at, blog_categories!inner(id, name, slug)')
        .eq('published', true)
        .eq('blog_categories.slug', categorySlug.toLowerCase())
        .order('published_at', { ascending: false });
    }
    return query.limit(limit);
  });

  if (error || !data) return fallbackMapped;

  return data.map((item) => ({
    id: item.id,
    category_id: item.category_id,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    featured_image: item.featured_image,
    published: item.published,
    published_at: item.published_at ? new Date(item.published_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null,
    created_at: item.created_at,
    category: item.blog_categories,
    read_time: calculateReadTime(item.content || ''),
  }));
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostDetail | null> {
  const fallbackItem = fallbackBlogPosts.find((p) => p.slug === slug);
  const fallback: BlogPostDetail | null = fallbackItem
    ? {
        id: fallbackItem.id,
        category_id: null,
        title: fallbackItem.title,
        slug: fallbackItem.slug,
        excerpt: fallbackItem.excerpt,
        content: `## ${fallbackItem.title}\n\nThis is a fallback placeholder content for the article titled **${fallbackItem.title}** under category **${fallbackItem.category}**. Since the live database query did not find this post or is not connected, we are displaying this static placeholder.`,
        featured_image: null,
        published: true,
        published_at: fallbackItem.date,
        created_at: '',
        updated_at: '',
        seo_title: null,
        seo_description: null,
        category: { id: '', name: fallbackItem.category, slug: fallbackItem.category.toLowerCase(), created_at: '' },
        read_time: fallbackItem.read_time,
      }
    : null;

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!
      .from('blog_posts')
      .select('id, category_id, title, slug, excerpt, content, featured_image, published, published_at, created_at, updated_at, seo_title, seo_description, blog_categories(id, name, slug)')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle()
  );

  if (error || !data) return fallback;

  return {
    id: data.id,
    category_id: data.category_id,
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    content: data.content,
    featured_image: data.featured_image,
    published: data.published,
    published_at: data.published_at ? new Date(data.published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : null,
    created_at: data.created_at,
    updated_at: data.updated_at,
    seo_title: data.seo_title,
    seo_description: data.seo_description,
    category: data.blog_categories,
    read_time: calculateReadTime(data.content || ''),
  };
}

export async function getRelatedBlogPosts(slug: string, limit = 3): Promise<BlogPostPreview[]> {
  const currentPost = fallbackBlogPosts.find((p) => p.slug === slug);
  const fallback = fallbackBlogPosts
    .filter((p) => p.slug !== slug && (!currentPost || p.category === currentPost.category))
    .slice(0, limit)
    .map((p) => ({
      id: p.id,
      category_id: null,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      featured_image: null,
      published: true,
      published_at: p.date,
      created_at: '',
      category: { id: '', name: p.category, slug: p.category.toLowerCase(), created_at: '' },
      read_time: p.read_time,
    }));

  const { data, error } = await safeQuery<any[]>(async () => {
    const { data: post } = await supabaseAdmin!
      .from('blog_posts')
      .select('category_id')
      .eq('slug', slug)
      .maybeSingle();

    const catId = post?.category_id;
    let query = supabaseAdmin!
      .from('blog_posts')
      .select('id, category_id, title, slug, excerpt, content, featured_image, published, published_at, created_at, blog_categories(id, name, slug)')
      .eq('published', true)
      .neq('slug', slug);

    if (catId) {
      query = query.eq('category_id', catId);
    }

    return query.order('published_at', { ascending: false }).limit(limit);
  });

  if (error || !data) return fallback;

  return data.map((item) => ({
    id: item.id,
    category_id: item.category_id,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    featured_image: item.featured_image,
    published: item.published,
    published_at: item.published_at ? new Date(item.published_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null,
    created_at: item.created_at,
    category: item.blog_categories,
    read_time: calculateReadTime(item.content || ''),
  }));
}

export async function getWorkExperiences() {
  const fallback = [
    {
      role: 'Senior Brand Designer',
      company: 'Freelance / Independent',
      period: '2021 – Present',
      type: 'Freelance',
      description: 'Working with startups, agencies, and established brands to craft visual systems that feel premium and strategic. Focus areas: brand identity, packaging, and digital product design.',
      achievements: [
        'Delivered 50+ brand projects across 10+ industries',
        'Worked with clients in the UAE, UK, USA, and Pakistan',
        'Average client rating of 4.9/5 across all platforms',
      ],
    },
    {
      role: 'Graphic Designer',
      company: 'Creative Studio XYZ',
      period: '2019 – 2021',
      type: 'Full-time',
      description: 'Part of a multidisciplinary design team producing print, digital, and brand assets for regional and international clients.',
      achievements: [
        'Contributed to 20+ major brand launches',
        'Led packaging design for a consumer goods product line',
        'Collaborated with motion and UI/UX teams on integrated campaigns',
      ],
    },
    {
      role: 'Junior Designer',
      company: 'Pixel & Co.',
      period: '2018 – 2019',
      type: 'Full-time',
      description: 'Started my professional journey working across logo design, social media graphics, and print collateral for small businesses and local brands.',
      achievements: [
        'Designed visual identities for 15+ local businesses',
        'Produced weekly social media content for 8 active clients',
        'Developed strong Adobe Creative Suite proficiency',
      ],
    },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('work_experiences').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getEducationItems() {
  const fallback = [
    {
      degree: 'Bachelor of Design (Graphic Design)',
      institution: 'National College of Arts',
      year: '2018',
      description: 'Visual communication, typography, brand identity, and print production.',
    },
    {
      degree: 'Diploma in Digital Marketing',
      institution: 'Online — Google / Coursera',
      year: '2020',
      description: 'Focused on digital strategy, social content, and performance-driven design.',
    },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('education_items').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getCertifications() {
  const fallback = [
    { title: 'Google UX Design Certificate', issuer: 'Google / Coursera', year: '2022' },
    { title: 'Adobe Certified Professional — Photoshop', issuer: 'Adobe', year: '2021' },
    { title: 'Brand Identity Design Masterclass', issuer: 'Skillshare', year: '2020' },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('certifications').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getSkills() {
  const fallback = [
    { category: 'Branding', items: ['Brand Strategy', 'Logo Design', 'Visual Identity Systems', 'Brand Guidelines'] },
    { category: 'Packaging', items: ['Structural Thinking', 'Dieline Design', 'Retail Packaging', 'Label Design'] },
    { category: 'Digital', items: ['UI Design', 'UX Research', 'Wireframing', 'Prototyping'] },
    { category: 'Print', items: ['Editorial Design', 'Book Covers', 'Presentations', 'Marketing Collateral'] },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('skills').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getSoftwareTools() {
  const fallback = [
    { name: 'Illustrator', proficiency: 98 },
    { name: 'Photoshop', proficiency: 95 },
    { name: 'Figma', proficiency: 92 },
    { name: 'InDesign', proficiency: 90 },
    { name: 'After Effects', proficiency: 75 },
    { name: 'Adobe XD', proficiency: 85 },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('software').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getContactFields() {
  const fallback = [
    { field_key: 'name', label: 'Full Name', placeholder: 'John Smith', is_required: true, is_active: true },
    { field_key: 'email', label: 'Email Address', placeholder: 'john@company.com', is_required: true, is_active: true },
    { field_key: 'phone', label: 'Phone Number', placeholder: '+1 (555) 000-0000', is_required: false, is_active: true },
    { field_key: 'company', label: 'Company Name', placeholder: 'Your company', is_required: false, is_active: true },
    { field_key: 'service_type', label: 'Service Needed', placeholder: 'Select a service…', is_required: false, is_active: true },
    { field_key: 'budget', label: 'Budget Range', placeholder: 'Select budget…', is_required: false, is_active: true },
    { field_key: 'timeline', label: 'Project Timeline', placeholder: 'Select timeline…', is_required: false, is_active: true },
    { field_key: 'message', label: 'Project Message', placeholder: 'Tell me about your project…', is_required: true, is_active: true },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('contact_fields').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getContactOptions() {
  const fallback = [
    { option_type: 'service', label: 'Brand Identity' },
    { option_type: 'service', label: 'Logo Design' },
    { option_type: 'service', label: 'Packaging Design' },
    { option_type: 'service', label: 'UI/UX Design' },
    { option_type: 'service', label: 'Social Media Design' },
    { option_type: 'service', label: 'Print & Editorial' },
    { option_type: 'service', label: 'Other' },
    { option_type: 'budget', label: 'Under $500' },
    { option_type: 'budget', label: '$500 – $1,000' },
    { option_type: 'budget', label: '$1,000 – $2,500' },
    { option_type: 'budget', label: '$2,500 – $5,000' },
    { option_type: 'budget', label: '$5,000 – $10,000' },
    { option_type: 'budget', label: '$10,000+' },
    { option_type: 'budget', label: "Let's discuss" },
    { option_type: 'timeline', label: 'ASAP (1–2 weeks)' },
    { option_type: 'timeline', label: '1 month' },
    { option_type: 'timeline', label: '2–3 months' },
    { option_type: 'timeline', label: '3–6 months' },
    { option_type: 'timeline', label: 'Flexible' },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!.from('contact_options').select('*').order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export async function getSocialLinks() {
  const fallback = [
    { platform: 'linkedin', url: 'https://linkedin.com', placement: 'footer', is_active: true },
    { platform: 'github', url: 'https://github.com', placement: 'footer', is_active: true },
    { platform: 'instagram', url: 'https://instagram.com', placement: 'footer', is_active: true },
    { platform: 'linkedin', url: 'https://linkedin.com', placement: 'floating', is_active: true },
    { platform: 'github', url: 'https://github.com', placement: 'floating', is_active: true },
    { platform: 'instagram', url: 'https://instagram.com', placement: 'floating', is_active: true },
  ];

  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!
      .from('social_links')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
  );

  if (error || !data) return fallback;
  return data;
}

export interface AboutValue {
  label: string;
  description: string;
}

export interface AboutStat {
  value: string;
  label: string;
}

export interface AboutPageContent {
  title: string;
  subtitle: string;
  bio_secondary: string;
  highlights: string[];
  stats: AboutStat[];
  mission: string;
  vision: string;
  values: AboutValue[];
  interests: string[];
}

export const fallbackAboutContent: AboutPageContent = {
  title: 'Designing brands that feel unmistakably premium.',
  subtitle:
    'I\'m a multidisciplinary designer focused on creating visual systems that connect strategy, storytelling, and execution. My work sits at the intersection of branding, packaging, and digital product design — built for founders and teams who understand that how you look shapes how you\'re perceived.',
  bio_secondary:
    'Over the past eight years I\'ve worked with early-stage startups, established agencies, and ambitious entrepreneurs across the UAE, UK, USA, and Pakistan. Each project starts with listening, not sketching.',
  highlights: [
    'Brand systems for startups and established teams',
    'Packaging design that performs on shelf and online',
    'High-conversion digital products and web experiences',
    'Strategic design thinking, not just visual execution',
  ],
  stats: [
    { value: '50+', label: 'Projects' },
    { value: '5+', label: 'Years' },
    { value: '30+', label: 'Clients' },
  ],
  mission:
    'To help ambitious companies build visual identities that feel like they were inevitable — where every design decision traces back to a clear intention, and the result feels both effortless and powerful.',
  vision:
    'A world where small businesses and startups have access to the same quality of thinking and craft that traditionally only large companies with big budgets could afford.',
  values: [
    { label: 'Clarity over clutter', description: 'Every element must earn its place. If it doesn\'t communicate, it gets removed.' },
    { label: 'Strategy-led storytelling', description: 'Design without strategy is decoration. I start every project by understanding the business goal.' },
    { label: 'Refined execution', description: 'The gap between good and great lives in the details — type, spacing, rhythm, and polish.' },
    { label: 'Fast communication', description: 'I treat clients as partners. You\'ll always know where we are, and you\'ll always hear from me promptly.' },
  ],
  interests: [
    'Typography',
    'Archival Photography',
    'Brand History',
    'Architecture',
    'Film Scores',
    'Packaging Archaeology',
    'Minimal Living',
  ],
};

export async function getAboutContent(): Promise<AboutPageContent> {
  const { data, error } = await safeQuery<any>(async () =>
    supabaseAdmin!
      .from('site_settings')
      .select('value')
      .eq('key', 'about_page_content')
      .maybeSingle()
  );

  if (error || !data || !data.value) return fallbackAboutContent;
  return { ...fallbackAboutContent, ...data.value };
}



