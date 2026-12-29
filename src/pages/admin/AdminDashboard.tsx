import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Phone,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useInteraction } from '../../context/InteractionContext';
import { Alert, Button, Field, Input, cx } from '../../components/ui';
import { AdminConsultations } from './AdminConsultations';
import {
  AdminActivitiesManager,
  AdminArticleCategoriesManager,
  AdminArticlesManager,
  AdminServicesManager,
  AdminTeamManager,
} from './AdminContentManagers';
import { AdminOverview } from './AdminOverview';
import {
  AdminContactManager,
  AdminMediaManager,
  AdminProfileManager,
  AdminSettingsManager,
  AdminUsersManager,
} from './AdminSiteConfig';

export type AdminTab =
  | 'dashboard'
  | 'profil'
  | 'layanan'
  | 'tim'
  | 'kegiatan'
  | 'artikel'
  | 'kategori'
  | 'konsultasi'
  | 'media'
  | 'kontak'
  | 'pengaturan'
  | 'users';

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
}

interface MenuItem {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
  group: string;
}

const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Utama',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Utama' },
      { id: 'konsultasi', label: 'Permohonan Konsultasi', icon: Inbox, group: 'Utama' },
    ],
  },
  {
    title: 'Konten Website',
    items: [
      { id: 'profil', label: 'Profil Organisasi', icon: Building2, group: 'Konten Website' },
      { id: 'layanan', label: 'Layanan Hukum', icon: Briefcase, group: 'Konten Website' },
      { id: 'tim', label: 'Tim Kami', icon: Users, group: 'Konten Website' },
      { id: 'kegiatan', label: 'Kegiatan', icon: Calendar, group: 'Konten Website' },
    ],
  },
  {
    title: 'Publikasi & Media',
    items: [
      { id: 'artikel', label: 'Artikel & Berita', icon: FileText, group: 'Publikasi & Media' },
      { id: 'kategori', label: 'Kategori Artikel', icon: FolderOpen, group: 'Publikasi & Media' },
      { id: 'media', label: 'Media / Galeri', icon: ImageIcon, group: 'Publikasi & Media' },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { id: 'kontak', label: 'Kontak & Informasi', icon: Phone, group: 'Sistem' },
      { id: 'pengaturan', label: 'Pengaturan Website', icon: Settings, group: 'Sistem' },
      { id: 'users', label: 'User Management', icon: UserCog, group: 'Sistem' },
    ],
  },
];

const ALL_MENU_ITEMS = MENU_GROUPS.flatMap((g) => g.items);
const VALID_TABS = new Set<AdminTab>(ALL_MENU_ITEMS.map((item) => item.id));

function readInitialAdminTab(): AdminTab {
  if (typeof window === 'undefined') return 'dashboard';
  const param = new URLSearchParams(window.location.search).get('tab');
  return param && VALID_TABS.has(param as AdminTab) ? (param as AdminTab) : 'dashboard';
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const {
    authStatus,
    isAdminAuthenticated,
    adminUser,
    consultations,
    setupAdminAccount,
    loginAdmin,
    logoutAdmin,
  } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTab>(readInitialAdminTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');

  const { withLoading, toast } = useInteraction();
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFieldErrors, setAuthFieldErrors] = useState<Record<string, string>>({});
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const pendingConsultations = useMemo(
    () =>
      consultations.filter(
        (c) => c.status === 'Baru Masuk' || c.status === 'Dalam Peninjauan'
      ).length,
    [consultations]
  );

  const filteredGroups = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return MENU_GROUPS;
    return MENU_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((item) => item.label.toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0);
  }, [menuQuery]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sidebarOpen]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);

    const nextErrors: Record<string, string> = {};
    if (!authStatus.configured && !name.trim()) {
      nextErrors.name = 'Nama lengkap administrator wajib diisi.';
    }
    if (!identifier.trim()) {
      nextErrors.identifier = authStatus.configured
        ? 'Email atau username wajib diisi.'
        : 'Email admin wajib diisi.';
    } else if (
      !authStatus.configured &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())
    ) {
      nextErrors.identifier = 'Format email tidak valid.';
    }
    if (!password) {
      nextErrors.password = 'Kata sandi wajib diisi.';
    } else if (!authStatus.configured && password.length < 8) {
      nextErrors.password = 'Kata sandi minimal 8 karakter.';
    }
    if (!authStatus.configured && password !== passwordConfirm) {
      nextErrors.passwordConfirm = 'Konfirmasi kata sandi tidak cocok.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setAuthFieldErrors(nextErrors);
      return;
    }

    setAuthFieldErrors({});
    setAuthSubmitting(true);

    try {
      const result = await withLoading(
        authStatus.configured ? 'Memverifikasi akun admin...' : 'Mengaktifkan akun admin...',
        () =>
          authStatus.configured
            ? loginAdmin(identifier, password)
            : setupAdminAccount(name, identifier, password, passwordConfirm)
      );

      if (!result.ok) {
        const msg = result.error || 'Autentikasi gagal. Periksa kembali data Anda.';
        setAuthError(msg);
        toast.error(msg, 'Gagal Masuk');
        return;
      }
      setPassword('');
      setPasswordConfirm('');
      toast.success(
        authStatus.configured
          ? 'Berhasil masuk ke Dashboard CMS.'
          : 'Akun Super Admin berhasil diaktifkan.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await withLoading('Mengakhiri sesi admin...', () => logoutAdmin());
    toast.info('Anda telah keluar dari Dashboard CMS.');
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F9F6] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-[#E3E8E3] rounded-xl shadow-[var(--shadow-sm)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-lg bg-[#154A14] text-white flex items-center justify-center shrink-0">
              {authStatus.configured ? (
                <Lock className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h1 className="font-heading font-semibold text-[18px] text-[#1F2421] leading-tight">
                {!authStatus.checked
                  ? 'Memeriksa Keamanan CMS...'
                  : authStatus.configured
                    ? 'Masuk Admin CMS'
                    : 'Aktivasi Awal Admin CMS'}
              </h1>
              <p className="text-[13px] text-[#525B56] mt-0.5">
                LBH Ansor Tangerang Selatan
              </p>
            </div>
          </div>

          {!authStatus.checked ? (
            <div className="flex items-center gap-3 py-4 text-[14px] text-[#525B56]">
              <Loader2 className="w-5 h-5 animate-spin text-[#154A14] shrink-0" aria-hidden="true" />
              <span>Memeriksa sesi login...</span>
            </div>
          ) : (
            <>
              <p className="text-[14px] text-[#525B56] leading-relaxed">
                {authStatus.configured
                  ? 'Masukkan email atau username dan kata sandi Anda untuk membuka Dashboard CMS.'
                  : 'Belum ada akun admin di server ini. Buat akun Super Admin pertama untuk mulai mengelola konten CMS.'}
              </p>

              {authError && <Alert tone="error">{authError}</Alert>}

              <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
                {!authStatus.configured && (
                  <Field
                    id="admin-name"
                    label="Nama Lengkap Administrator"
                    required
                    error={authFieldErrors.name}
                  >
                    <Input
                      id="admin-name"
                      type="text"
                      required
                      maxLength={150}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (authFieldErrors.name) {
                          setAuthFieldErrors((prev) => ({ ...prev, name: '' }));
                        }
                      }}
                      placeholder="Contoh: Admin LBH Ansor Tangsel"
                      aria-invalid={Boolean(authFieldErrors.name)}
                    />
                  </Field>
                )}

                <Field
                  id="admin-identifier"
                  label={authStatus.configured ? 'Email atau Username' : 'Email Admin'}
                  required
                  error={authFieldErrors.identifier}
                >
                  <Input
                    id="admin-identifier"
                    type={authStatus.configured ? 'text' : 'email'}
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (authFieldErrors.identifier) {
                        setAuthFieldErrors((prev) => ({ ...prev, identifier: '' }));
                      }
                    }}
                    placeholder={
                      authStatus.configured
                        ? 'admin@lbhansortangsel.or.id atau username'
                        : 'admin@lbhansortangsel.or.id'
                    }
                    aria-invalid={Boolean(authFieldErrors.identifier)}
                  />
                </Field>

                <Field
                  id="admin-password"
                  label={authStatus.configured ? 'Kata Sandi' : 'Buat Kata Sandi Admin Baru'}
                  required
                  error={authFieldErrors.password}
                >
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={authStatus.configured ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (authFieldErrors.password) {
                          setAuthFieldErrors((prev) => ({ ...prev, password: '' }));
                        }
                      }}
                      placeholder={
                        authStatus.configured ? 'Masukkan kata sandi' : 'Minimal 8 karakter'
                      }
                      className="pr-10"
                      aria-invalid={Boolean(authFieldErrors.password)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-md text-[#66706A] hover:text-[#1F2421] hover:bg-[#F2F5F1] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </Field>

                {!authStatus.configured && (
                  <Field
                    id="admin-password-confirm"
                    label="Konfirmasi Kata Sandi"
                    required
                    error={authFieldErrors.passwordConfirm}
                  >
                    <Input
                      id="admin-password-confirm"
                      type="password"
                      required
                      minLength={8}
                      value={passwordConfirm}
                      onChange={(e) => {
                        setPasswordConfirm(e.target.value);
                        if (authFieldErrors.passwordConfirm) {
                          setAuthFieldErrors((prev) => ({ ...prev, passwordConfirm: '' }));
                        }
                      }}
                      placeholder="Ulangi kata sandi"
                      aria-invalid={Boolean(authFieldErrors.passwordConfirm)}
                    />
                  </Field>
                )}

                <Button type="submit" size="lg" disabled={authSubmitting} className="w-full">
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {authSubmitting
                      ? 'Memproses...'
                      : authStatus.configured
                        ? 'Masuk ke Dashboard CMS'
                        : 'Aktifkan & Masuk ke CMS'}
                  </span>
                </Button>
              </form>
            </>
          )}

          <div className="pt-4 border-t border-[#E3E8E3] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 font-medium text-[#154A14] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali ke Website Publik</span>
            </button>
            <span className="text-[#66706A]">Akses Terproteksi Server</span>
          </div>
        </div>
      </div>
    );
  }

  const activeItem = ALL_MENU_ITEMS.find((m) => m.id === activeTab);
  const activeLabel = activeItem?.label || 'Dashboard';

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    const nextUrl = tab === 'dashboard' ? '/admin' : `/admin?tab=${encodeURIComponent(tab)}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarNav = () => (
    <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-3 space-y-3">
      <div className="relative px-0.5">
        <label htmlFor="admin-menu-search" className="sr-only">
          Cari menu CMS
        </label>
        <Search
          className="w-4 h-4 text-[#66706A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="admin-menu-search"
          type="search"
          value={menuQuery}
          onChange={(e) => setMenuQuery(e.target.value)}
          placeholder="Cari menu..."
          className="w-full h-9 pl-9 pr-3 text-[13px] bg-[#F7F9F6] border border-[#E3E8E3] rounded-lg text-[#1F2421] placeholder:text-[#66706A] focus:outline-none focus:bg-white focus:border-[#154A14] focus:ring-2 focus:ring-[#154A14]/15"
        />
      </div>

      {filteredGroups.length === 0 ? (
        <p className="px-3 text-[13px] text-[#66706A]">Menu tidak ditemukan.</p>
      ) : (
        filteredGroups.map((group) => (
          <div key={group.title} className="space-y-0.5">
            <p className="px-3 text-[11.5px] font-semibold tracking-wide text-[#66706A] mb-1">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'w-full flex items-center justify-between gap-2 px-3 min-h-[36px] text-[13px] rounded-lg transition-colors duration-150 text-left cursor-pointer',
                    active
                      ? 'bg-[#EAF1E8] text-[#154A14] font-semibold'
                      : 'text-[#525B56] font-medium hover:bg-[#F7F9F6] hover:text-[#1F2421]'
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cx(
                        'w-4 h-4 shrink-0',
                        active ? 'text-[#154A14]' : 'text-[#66706A]'
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'konsultasi' && pendingConsultations > 0 && (
                    <span className="font-mono-tabular text-[12px] font-semibold px-1.5 py-0.5 rounded bg-[#154A14] text-white shrink-0">
                      {pendingConsultations}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminOverview onOpenTab={handleSelectTab} />;
      case 'profil':
        return <AdminProfileManager />;
      case 'layanan':
        return <AdminServicesManager />;
      case 'tim':
        return <AdminTeamManager />;
      case 'kegiatan':
        return <AdminActivitiesManager />;
      case 'artikel':
        return <AdminArticlesManager />;
      case 'kategori':
        return <AdminArticleCategoriesManager />;
      case 'konsultasi':
        return <AdminConsultations />;
      case 'media':
        return <AdminMediaManager />;
      case 'kontak':
        return <AdminContactManager />;
      case 'pengaturan':
        return <AdminSettingsManager />;
      case 'users':
        return <AdminUsersManager />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 w-64 h-dvh max-h-dvh overflow-hidden bg-white border-r border-[#E3E8E3]">
        <div className="h-16 px-4 border-b border-[#E3E8E3] flex items-center gap-2.5 shrink-0">
          <span className="w-8 h-8 rounded-lg bg-[#154A14] text-white flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading font-semibold text-[14px] text-[#1F2421] truncate leading-tight">
              LBH Ansor Tangsel
            </p>
            <p className="text-[12px] text-[#66706A] truncate">Portal Admin CMS</p>
          </div>
        </div>

        <nav aria-label="Menu Admin CMS" className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {renderSidebarNav()}
        </nav>

        <div className="p-3 border-t border-[#E3E8E3] space-y-2 shrink-0 bg-white">
          <Button
            variant="soft"
            size="sm"
            onClick={() => onNavigate('/')}
            className="w-full"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Situs Publik</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleLogout()}
            className="w-full hover:text-[#991B1B] hover:border-[#F5C2C2] hover:bg-[#FEF1F1]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar Sesi</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F2421]/45 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[min(288px,86vw)] bg-white h-full flex flex-col border-r border-[#E3E8E3] shadow-[var(--shadow-md)]">
            <div className="h-16 px-4 border-b border-[#E3E8E3] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#154A14] text-white flex items-center justify-center shrink-0">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="font-heading font-semibold text-[14px] text-[#1F2421] truncate">
                  Menu Admin CMS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup menu admin"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#525B56] hover:bg-[#F2F5F1] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Menu Admin Seluler" className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {renderSidebarNav()}
            </nav>
            <div className="p-3 border-t border-[#E3E8E3] space-y-2 shrink-0 bg-[#F7F9F6]">
              <Button
                variant="soft"
                size="sm"
                onClick={() => {
                  setSidebarOpen(false);
                  onNavigate('/');
                }}
                className="w-full"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Situs Publik</span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setSidebarOpen(false);
                  void handleLogout();
                }}
                className="w-full"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keluar Sesi</span>
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E3E8E3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka sidebar admin"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E3E8E3] text-[#1F2421] hover:bg-[#F7F9F6] shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="text-[13px] text-[#66706A] truncate flex items-center gap-1.5">
              <span className="hidden sm:inline">Admin CMS</span>
              <span className="hidden sm:inline text-[#CBD3CB]">/</span>
              <span className="font-semibold text-[#1F2421] truncate">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {pendingConsultations > 0 && (
              <button
                type="button"
                onClick={() => handleSelectTab('konsultasi')}
                aria-label={`${pendingConsultations} permohonan konsultasi menunggu diproses`}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#FEF6E6] border border-[#F5D99D] text-[#8A4F08] text-[12.5px] font-medium hover:bg-[#FCECC8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Inbox className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono-tabular font-semibold">{pendingConsultations}</span>
                <span className="hidden md:inline">Menunggu</span>
              </button>
            )}

            <div className="hidden md:flex flex-col items-end leading-tight pl-2 border-l border-[#E3E8E3]">
              <span className="text-[13px] font-semibold text-[#1F2421]">
                {adminUser?.name || 'Administrator'}
              </span>
              <span className="text-[12px] text-[#66706A]">
                {adminUser?.email ? `${adminUser.email} · ` : ''}
                {adminUser?.role}
              </span>
            </div>

            <Button variant="secondary" size="sm" onClick={() => onNavigate('/')}>
              Lihat Situs
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto min-w-0">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
