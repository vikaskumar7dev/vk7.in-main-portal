import { DEFAULT_SETTINGS } from "@/lib/flat-file-cms/constants";
import { JSONDatabase, ensureCMSStorage } from "@/lib/flat-file-cms/database";
import { hashPassword, slugify, verifyPassword } from "@/lib/flat-file-cms/helpers";
import {
  CMSBlog,
  CMSDashboardSnapshot,
  CMSMedia,
  CMSPage,
  CMSSection,
  CMSSettings,
  CMSUser,
} from "@/lib/flat-file-cms/types";

const blogsTable = new JSONDatabase("blogs");
const pagesTable = new JSONDatabase("pages");
const sectionsTable = new JSONDatabase("sections");
const usersTable = new JSONDatabase("users");
const settingsTable = new JSONDatabase("settings");
const mediaTable = new JSONDatabase("media");
const menusTable = new JSONDatabase("menus");

function looksLikePasswordHash(value: string) {
  return value.includes(":");
}

async function ensureUniqueSlug(
  table: JSONDatabase<"blogs"> | JSONDatabase<"pages"> | JSONDatabase<"sections">,
  rawSlug: string,
  excludeId?: string,
) {
  const slug = slugify(rawSlug);
  if (!slug) {
    throw new Error("A valid slug is required.");
  }

  const items = await table.list();
  const duplicate = items.find(
    (item) => item.slug === slug && item.id !== excludeId,
  );

  if (duplicate) {
    throw new Error(`Slug "${slug}" is already in use.`);
  }

  return slug;
}

export async function ensureFlatFileCMSReady() {
  await ensureCMSStorage();
  await ensureCMSSettings();
  await ensureCMSAdminUser();
  await ensureDefaultCMSMenu();
}

export async function ensureCMSAdminUser() {
  const username = process.env.ADMIN_USERNAME || "vikaskumar7dev";
  const displayName = process.env.ADMIN_DISPLAY_NAME || "Vikas Kumar";
  const password = process.env.ADMIN_PASSWORD || "Vprj@82854458801";

  const users = await usersTable.list();
  const adminUsers = users.filter((item) => item.role === "admin");
  const matchingUsers = adminUsers.filter((item) => item.username === username);

  if (matchingUsers.length > 0) {
    let primaryUser = matchingUsers[0];

    if (matchingUsers.length > 1) {
      await usersTable.replaceAll(
        users.filter(
          (item) => item.username !== username || item.id === primaryUser.id,
        ),
      );
    }

    const needsRefresh =
      primaryUser.displayName !== displayName ||
      !primaryUser.isActive ||
      !looksLikePasswordHash(primaryUser.passwordHash);

    if (needsRefresh) {
      primaryUser = await usersTable.update(primaryUser.id, {
        displayName,
        isActive: true,
        passwordHash: looksLikePasswordHash(primaryUser.passwordHash)
          ? primaryUser.passwordHash
          : hashPassword(password),
      });
    }

    return primaryUser;
  }

  if (adminUsers.length > 0) {
    return adminUsers[0];
  }

  return usersTable.insert({
    username,
    displayName,
    passwordHash: hashPassword(password),
    role: "admin",
    isActive: true,
  });
}

export async function validateCMSCredentials(username: string, password: string) {
  await ensureFlatFileCMSReady();
  const user = await usersTable.findBy("username", username);

  if (!user || !user.isActive) {
    return null;
  }

  return verifyPassword(password, user.passwordHash) ? user : null;
}

export async function ensureCMSSettings() {
  const existing = await settingsTable.list();
  if (existing.length > 0) {
    return existing[0];
  }

  return settingsTable.insert(DEFAULT_SETTINGS);
}

async function ensureDefaultCMSMenu() {
  const existing = await menusTable.list();
  if (existing.length > 0) {
    return existing[0];
  }

  return menusTable.insert({
    name: "Main Navigation",
    items: [
      { id: "home", label: "Home", href: "/" },
      { id: "blog", label: "Blog", href: "/blog" },
    ],
  });
}

export async function getCMSDashboardSnapshot(): Promise<CMSDashboardSnapshot> {
  await ensureFlatFileCMSReady();
  const [blogs, pages, sections, media] = await Promise.all([
    blogsTable.list(),
    pagesTable.list(),
    sectionsTable.list(),
    mediaTable.list(),
  ]);

  return {
    blogCount: blogs.length,
    pageCount: pages.length,
    sectionCount: sections.length,
    mediaCount: media.length,
    latestBlog: blogs[0] || null,
    latestPage: pages[0] || null,
  };
}

export async function listBlogs() {
  await ensureFlatFileCMSReady();
  return blogsTable.list();
}

export async function getBlogById(id: string) {
  await ensureFlatFileCMSReady();
  return blogsTable.findById(id);
}

export async function getBlogBySlug(slug: string) {
  await ensureFlatFileCMSReady();
  return blogsTable.findBy("slug", slugify(slug));
}

export async function createBlog(
  payload: Omit<CMSBlog, "id" | "createdAt" | "updatedAt" | "slug"> & {
    slug?: string;
  },
) {
  await ensureFlatFileCMSReady();
  const slug = await ensureUniqueSlug(blogsTable, payload.slug || payload.title);

  return blogsTable.insert({
    ...payload,
    slug,
  });
}

export async function updateBlog(
  id: string,
  patch: Partial<Omit<CMSBlog, "id" | "createdAt" | "updatedAt">>,
) {
  await ensureFlatFileCMSReady();
  const nextPatch = { ...patch };

  if (patch.slug || patch.title) {
    nextPatch.slug = await ensureUniqueSlug(
      blogsTable,
      patch.slug || patch.title || "blog",
      id,
    );
  }

  return blogsTable.update(id, nextPatch);
}

export async function deleteBlog(id: string) {
  await ensureFlatFileCMSReady();
  return blogsTable.remove(id);
}

export async function listPages() {
  await ensureFlatFileCMSReady();
  return pagesTable.list();
}

export async function getPageById(id: string) {
  await ensureFlatFileCMSReady();
  return pagesTable.findById(id);
}

export async function getPageBySlug(slug: string) {
  await ensureFlatFileCMSReady();
  return pagesTable.findBy("slug", slugify(slug));
}

export async function createPage(
  payload: Omit<CMSPage, "id" | "createdAt" | "updatedAt" | "slug"> & {
    slug?: string;
  },
) {
  await ensureFlatFileCMSReady();
  const slug = await ensureUniqueSlug(pagesTable, payload.slug || payload.title);

  return pagesTable.insert({
    ...payload,
    slug,
  });
}

export async function updatePage(
  id: string,
  patch: Partial<Omit<CMSPage, "id" | "createdAt" | "updatedAt">>,
) {
  await ensureFlatFileCMSReady();
  const nextPatch = { ...patch };

  if (patch.slug || patch.title) {
    nextPatch.slug = await ensureUniqueSlug(
      pagesTable,
      patch.slug || patch.title || "page",
      id,
    );
  }

  return pagesTable.update(id, nextPatch);
}

export async function deletePage(id: string) {
  await ensureFlatFileCMSReady();
  const relatedSections = await sectionsTable.list();
  const matching = relatedSections.filter((item) => item.pageId === id);

  for (const section of matching) {
    await sectionsTable.update(section.id, { pageId: null });
  }

  return pagesTable.remove(id);
}

export async function listSections() {
  await ensureFlatFileCMSReady();
  return sectionsTable.list();
}

export async function getSectionById(id: string) {
  await ensureFlatFileCMSReady();
  return sectionsTable.findById(id);
}

export async function createSection(
  payload: Omit<CMSSection, "id" | "createdAt" | "updatedAt" | "slug"> & {
    slug?: string;
  },
) {
  await ensureFlatFileCMSReady();
  const slug = await ensureUniqueSlug(sectionsTable, payload.slug || payload.name);

  return sectionsTable.insert({
    ...payload,
    slug,
  });
}

export async function updateSection(
  id: string,
  patch: Partial<Omit<CMSSection, "id" | "createdAt" | "updatedAt">>,
) {
  await ensureFlatFileCMSReady();
  const nextPatch = { ...patch };

  if (patch.slug || patch.name) {
    nextPatch.slug = await ensureUniqueSlug(
      sectionsTable,
      patch.slug || patch.name || "section",
      id,
    );
  }

  return sectionsTable.update(id, nextPatch);
}

export async function deleteSection(id: string) {
  await ensureFlatFileCMSReady();
  return sectionsTable.remove(id);
}

export async function listMedia() {
  await ensureFlatFileCMSReady();
  return mediaTable.list();
}

export async function createMedia(
  payload: Omit<CMSMedia, "id" | "createdAt" | "updatedAt">,
) {
  await ensureFlatFileCMSReady();
  return mediaTable.insert(payload);
}

export async function updateMedia(
  id: string,
  patch: Partial<Omit<CMSMedia, "id" | "createdAt" | "updatedAt">>,
) {
  await ensureFlatFileCMSReady();
  return mediaTable.update(id, patch);
}

export async function deleteMedia(id: string) {
  await ensureFlatFileCMSReady();
  return mediaTable.remove(id);
}

export async function getSettings() {
  await ensureFlatFileCMSReady();
  const settings = await settingsTable.list();
  return settings[0];
}

export async function updateSettings(
  patch: Partial<Omit<CMSSettings, "id" | "createdAt" | "updatedAt">>,
) {
  await ensureFlatFileCMSReady();
  const existing = await getSettings();
  if (!existing) {
    return settingsTable.insert({
      ...DEFAULT_SETTINGS,
      ...patch,
    });
  }

  return settingsTable.update(existing.id, patch);
}

export async function listPublishedBlogs() {
  const items = await listBlogs();
  return items.filter((item) => item.status === "published");
}

export async function listPublishedPages() {
  const items = await listPages();
  return items.filter((item) => item.status === "published");
}

export async function listPublishedSectionsForPage(pageId: string) {
  const items = await listSections();
  return items
    .filter((item) => item.pageId === pageId && item.status === "published")
    .sort((left, right) => left.order - right.order);
}

export type CMSAdminUser = CMSUser;
