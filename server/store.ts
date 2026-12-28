import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ARTICLE_CATEGORIES,
  INITIAL_ARTICLES,
  INITIAL_CONSULTATIONS,
  INITIAL_CONTACT,
  INITIAL_LOGS,
  INITIAL_MEDIA,
  INITIAL_PROFILE,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_TEAM,
  INITIAL_USERS,
} from '../src/data/seedData.ts';
import type {
  ActivityItem,
  AdminActivityLog,
  AdminUser,
  ArticleCategory,
  ArticleItem,
  ConsultationRequest,
  ContactInfo,
  LegalService,
  MediaAsset,
  OrganizationProfile,
  TeamMember,
  WebsiteSettings,
} from '../src/types/cms.ts';

export interface StoredCmsDatabase {
  profile: OrganizationProfile;
  services: LegalService[];
  team: TeamMember[];
  activities: ActivityItem[];
  articleCategories: ArticleCategory[];
  articles: ArticleItem[];
  consultations: ConsultationRequest[];
  media: MediaAsset[];
  contact: ContactInfo;
  settings: WebsiteSettings;
  users: AdminUser[];
  logs: AdminActivityLog[];
  adminName: string | null;
  adminEmail: string | null;
  adminPasswordHash: string | null;
}

export interface PublicCmsBootstrap {
  profile: OrganizationProfile;
  services: LegalService[];
  team: TeamMember[];
  activities: ActivityItem[];
  articleCategories: ArticleCategory[];
  articles: ArticleItem[];
  contact: ContactInfo;
  settings: WebsiteSettings;
}

export type AdminCmsBootstrap = Omit<
  StoredCmsDatabase,
  'adminName' | 'adminEmail' | 'adminPasswordHash'
>;

function resolveStoreFilePath(): string {
  const dataDir = path.resolve(process.cwd(), '.data');
  const filePath = path.resolve(dataDir, 'lbh_cms.json');
  if (!filePath.startsWith(`${dataDir}${path.sep}`)) {
    throw new Error('Invalid data storage path');
  }
  return filePath;
}

function createInitialDb(
  adminName: string | null = null,
  adminEmail: string | null = null,
  adminPasswordHash: string | null = null
): StoredCmsDatabase {
  return {
    profile: structuredClone(INITIAL_PROFILE),
    services: structuredClone(INITIAL_SERVICES),
    team: structuredClone(INITIAL_TEAM),
    activities: structuredClone(INITIAL_ACTIVITIES),
    articleCategories: structuredClone(INITIAL_ARTICLE_CATEGORIES),
    articles: structuredClone(INITIAL_ARTICLES),
    consultations: structuredClone(INITIAL_CONSULTATIONS),
    media: structuredClone(INITIAL_MEDIA),
    contact: structuredClone(INITIAL_CONTACT),
    settings: structuredClone(INITIAL_SETTINGS),
    users: structuredClone(INITIAL_USERS),
    logs: structuredClone(INITIAL_LOGS),
    adminName,
    adminEmail,
    adminPasswordHash,
  };
}

export class CmsStore {
  private readonly filePath: string;
  private db: StoredCmsDatabase;

  constructor(customFilePath?: string) {
    this.filePath = customFilePath ?? resolveStoreFilePath();
    this.db = this.loadOrSeed();
  }

  private loadOrSeed(): StoredCmsDatabase {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<StoredCmsDatabase>;
        return {
          ...createInitialDb(
            parsed.adminName ?? null,
            parsed.adminEmail ?? null,
            parsed.adminPasswordHash ?? null
          ),
          ...parsed,
          adminName: parsed.adminName ?? null,
          adminEmail: parsed.adminEmail ?? null,
          adminPasswordHash: parsed.adminPasswordHash ?? null,
        };
      } catch {
        const fallback = createInitialDb(null, null, null);
        this.persist(fallback);
        return fallback;
      }
    }

    const initial = createInitialDb(null, null, null);
    this.persist(initial);
    return initial;
  }

  private persist(nextDb: StoredCmsDatabase): void {
    const dir = path.dirname(this.filePath);
    const tmpPath = path.resolve(dir, `lbh_cms.${process.pid}.tmp`);
    fs.writeFileSync(tmpPath, JSON.stringify(nextDb, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  getState(): StoredCmsDatabase {
    return this.db;
  }

  mutate(updater: (draft: StoredCmsDatabase) => void): StoredCmsDatabase {
    const draft = structuredClone(this.db);
    updater(draft);
    this.db = draft;
    this.persist(this.db);
    return this.db;
  }

  resetDemoDataPreservingAuth(): AdminCmsBootstrap {
    const currentName = this.db.adminName;
    const currentEmail = this.db.adminEmail;
    const currentHash = this.db.adminPasswordHash;
    this.db = createInitialDb(currentName, currentEmail, currentHash);
    this.persist(this.db);
    return this.getAdminBootstrap();
  }

  appendLog(draft: StoredCmsDatabase, actor: string, action: string, target: string): void {
    const now = new Date();
    const formattedTime = `${now.toLocaleDateString('id-ID')} ${now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })} WIB`;
    draft.logs = [
      {
        id: `alog-${Date.now()}`,
        actor,
        action,
        target,
        timestamp: formattedTime,
      },
      ...draft.logs,
    ].slice(0, 25);
  }

  getPublicBootstrap(): PublicCmsBootstrap {
    return {
      profile: this.db.profile,
      services: this.db.services
        .filter((s) => s.isActive && s.status === 'published')
        .sort((a, b) => a.order - b.order),
      team: this.db.team
        .filter((t) => t.status === 'published')
        .sort((a, b) => a.order - b.order),
      activities: this.db.activities.filter((a) => a.status === 'published'),
      articleCategories: this.db.articleCategories,
      articles: this.db.articles.filter((art) => art.status === 'published'),
      contact: this.db.contact,
      settings: this.db.settings,
    };
  }

  getAdminBootstrap(): AdminCmsBootstrap {
    const {
      adminName: _omittedName,
      adminEmail: _omittedEmail,import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ARTICLE_CATEGORIES,
  INITIAL_ARTICLES,
  INITIAL_CONSULTATIONS,
  INITIAL_CONTACT,
  INITIAL_LOGS,
  INITIAL_MEDIA,
  INITIAL_PROFILE,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_TEAM,
  INITIAL_USERS,
} from '../src/data/seedData.ts';
import type {
  ActivityItem,
  AdminActivityLog,
  AdminUser,
  ArticleCategory,
  ArticleItem,
  ConsultationRequest,
  ContactInfo,
  LegalService,
  MediaAsset,
  OrganizationProfile,
  TeamMember,
  WebsiteSettings,
} from '../src/types/cms.ts';

export interface StoredCmsDatabase {
  profile: OrganizationProfile;
  services: LegalService[];
  team: TeamMember[];
  activities: ActivityItem[];
  articleCategories: ArticleCategory[];
  articles: ArticleItem[];
  consultations: ConsultationRequest[];
  media: MediaAsset[];
  contact: ContactInfo;
  settings: WebsiteSettings;
  users: AdminUser[];
  logs: AdminActivityLog[];
  adminName: string | null;
  adminEmail: string | null;
  adminPasswordHash: string | null;
}

export interface PublicCmsBootstrap {
  profile: OrganizationProfile;
  services: LegalService[];
  team: TeamMember[];
  activities: ActivityItem[];
  articleCategories: ArticleCategory[];
  articles: ArticleItem[];
  contact: ContactInfo;
  settings: WebsiteSettings;
}

export type AdminCmsBootstrap = Omit<
  StoredCmsDatabase,
  'adminName' | 'adminEmail' | 'adminPasswordHash'
>;

function resolveStoreFilePath(): string {
  const dataDir = path.resolve(process.cwd(), '.data');
  const filePath = path.resolve(dataDir, 'lbh_cms.json');
  if (!filePath.startsWith(`${dataDir}${path.sep}`)) {
    throw new Error('Invalid data storage path');
  }
  return filePath;
}

function createInitialDb(
  adminName: string | null = null,
  adminEmail: string | null = null,
  adminPasswordHash: string | null = null
): StoredCmsDatabase {
  return {
    profile: structuredClone(INITIAL_PROFILE),
    services: structuredClone(INITIAL_SERVICES),
    team: structuredClone(INITIAL_TEAM),
    activities: structuredClone(INITIAL_ACTIVITIES),
    articleCategories: structuredClone(INITIAL_ARTICLE_CATEGORIES),
    articles: structuredClone(INITIAL_ARTICLES),
    consultations: structuredClone(INITIAL_CONSULTATIONS),
    media: structuredClone(INITIAL_MEDIA),
    contact: structuredClone(INITIAL_CONTACT),
    settings: structuredClone(INITIAL_SETTINGS),
    users: structuredClone(INITIAL_USERS),
    logs: structuredClone(INITIAL_LOGS),
    adminName,
    adminEmail,
    adminPasswordHash,
  };
}

export class CmsStore {
  private readonly filePath: string;
  private db: StoredCmsDatabase;

  constructor(customFilePath?: string) {
    this.filePath = customFilePath ?? resolveStoreFilePath();
    this.db = this.loadOrSeed();
  }

  private loadOrSeed(): StoredCmsDatabase {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<StoredCmsDatabase>;
        return {
          ...createInitialDb(
            parsed.adminName ?? null,
            parsed.adminEmail ?? null,
            parsed.adminPasswordHash ?? null
          ),
          ...parsed,
          adminName: parsed.adminName ?? null,
          adminEmail: parsed.adminEmail ?? null,
          adminPasswordHash: parsed.adminPasswordHash ?? null,
        };
      } catch {
        const fallback = createInitialDb(null, null, null);
        this.persist(fallback);
        return fallback;
      }
    }

    const initial = createInitialDb(null, null, null);
    this.persist(initial);
    return initial;
  }

  private persist(nextDb: StoredCmsDatabase): void {
    const dir = path.dirname(this.filePath);
    const tmpPath = path.resolve(dir, `lbh_cms.${process.pid}.tmp`);
    fs.writeFileSync(tmpPath, JSON.stringify(nextDb, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  getState(): StoredCmsDatabase {
    return this.db;
  }

  mutate(updater: (draft: StoredCmsDatabase) => void): StoredCmsDatabase {
    const draft = structuredClone(this.db);
    updater(draft);
    this.db = draft;
    this.persist(this.db);
    return this.db;
  }

  resetDemoDataPreservingAuth(): AdminCmsBootstrap {
    const currentName = this.db.adminName;
    const currentEmail = this.db.adminEmail;
    const currentHash = this.db.adminPasswordHash;
    this.db = createInitialDb(currentName, currentEmail, currentHash);
    this.persist(this.db);
    return this.getAdminBootstrap();
  }

  appendLog(draft: StoredCmsDatabase, actor: string, action: string, target: string): void {
    const now = new Date();
    const formattedTime = `${now.toLocaleDateString('id-ID')} ${now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })} WIB`;
    draft.logs = [
      {
        id: `alog-${Date.now()}`,
        actor,
        action,
        target,
        timestamp: formattedTime,
      },
      ...draft.logs,
    ].slice(0, 25);
  }

  getPublicBootstrap(): PublicCmsBootstrap {
    return {
      profile: this.db.profile,
      services: this.db.services
        .filter((s) => s.isActive && s.status === 'published')
        .sort((a, b) => a.order - b.order),
      team: this.db.team
        .filter((t) => t.status === 'published')
        .sort((a, b) => a.order - b.order),
      activities: this.db.activities.filter((a) => a.status === 'published'),
      articleCategories: this.db.articleCategories,
      articles: this.db.articles.filter((art) => art.status === 'published'),
      contact: this.db.contact,
      settings: this.db.settings,
    };
  }

  getAdminBootstrap(): AdminCmsBootstrap {
    const {
      adminName: _omittedName,
      adminEmail: _omittedEmail,
      adminPasswordHash: _omittedHash,
      ...publicAndAdminModules
    } = this.db;
    return publicAndAdminModules;
  }

  isImageUrlReferenced(url: string, state: StoredCmsDatabase = this.db): boolean {
    const target = (url || '').trim();
    if (!target) return false;
    if (state.media.some((m) => m.url === target)) return true;
    if (state.articles.some((a) => a.imageUrl === target)) return true;
    if (state.team.some((t) => t.photoUrl === target)) return true;
    if (
      state.activities.some(
        (act) => act.imageUrl === target || (act.galleryUrls || []).includes(target)
      )
    ) {
      return true;
    }
    return false;
  }
}

      adminPasswordHash: _omittedHash,
      ...publicAndAdminModules
    } = this.db;
    return publicAndAdminModules;
  }
}
