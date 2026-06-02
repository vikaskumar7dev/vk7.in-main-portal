export type CMSStatus = "draft" | "published" | "archived";

export type CMSFieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "image"
  | "url"
  | "number"
  | "boolean";

export interface CMSBaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface CMSUser extends CMSBaseRecord {
  username: string;
  displayName: string;
  passwordHash: string;
  role: "admin" | "editor";
  isActive: boolean;
}

export interface CMSBlog extends CMSBaseRecord {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: CMSStatus;
  featuredImage: string | null;
  featuredImageAlt: string | null;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  tags: string[];
  authorId: string | null;
  publishedAt: string | null;
}

export interface CMSPage extends CMSBaseRecord {
  title: string;
  slug: string;
  summary: string;
  status: CMSStatus;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  heroTitle: string;
  heroDescription: string;
}

export interface CMSSectionField {
  id: string;
  key: string;
  label: string;
  type: CMSFieldType;
  placeholder?: string;
  required?: boolean;
}

export interface CMSSection extends CMSBaseRecord {
  name: string;
  slug: string;
  pageId: string | null;
  order: number;
  status: CMSStatus;
  schema: CMSSectionField[];
  content: Record<string, string | number | boolean | null>;
}

export interface CMSMedia extends CMSBaseRecord {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  altText: string;
}

export interface CMSMenuItem {
  id: string;
  label: string;
  href: string;
}

export interface CMSMenu extends CMSBaseRecord {
  name: string;
  items: CMSMenuItem[];
}

export interface CMSSettings extends CMSBaseRecord {
  siteName: string;
  siteDescription: string;
  logoUrl: string | null;
  socialLinks: Array<{
    platform: string;
    url: string;
  }>;
  contactEmail: string;
}

export interface CMSAIContentResult {
  title: string;
  content: string;
}

export interface CMSSEOResult {
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export type CMSTableMap = {
  blogs: CMSBlog;
  pages: CMSPage;
  sections: CMSSection;
  users: CMSUser;
  settings: CMSSettings;
  media: CMSMedia;
  menus: CMSMenu;
};

export type CMSTableName = keyof CMSTableMap;

export interface CMSTableFile<T> {
  items: T[];
}

export interface CMSDashboardSnapshot {
  blogCount: number;
  pageCount: number;
  sectionCount: number;
  mediaCount: number;
  latestBlog: CMSBlog | null;
  latestPage: CMSPage | null;
}
