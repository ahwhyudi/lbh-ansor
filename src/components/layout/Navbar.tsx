import { useEffect, useState } from 'react';
import { ChevronDown, Menu, Scale, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { getPublicServices } from '../../utils/validation';
import { buttonClasses, cx } from '../ui';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const { services } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const activeServices = getPublicServices(services).slice(0, 6);

  const navItems = [
    { label: 'Beranda', path: '/' },
    { label: 'Profil Kami', path: '/profil' },
    { label: 'Layanan Hukum', path: '/layanan', hasDropdown: true },
    { label: 'Tim Kami', path: '/tim' },
    { label: 'Kegiatan', path: '/kegiatan' },
    { label: 'Artikel & Berita', path: '/artikel' },
    { label: 'Kontak', path: '/kontak' },
  ];

  useEffect(() => {
    if (!mobileOpen && !servicesDropdownOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setServicesDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, servicesDropdownOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    setMobileServicesOpen(false);
    setServicesDropdownOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-8 h-16">
            {/* Brand Wordmark */}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/');
              }}
              className="flex items-center gap-2.5 min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154A14]"
            >
              <span className="w-9 h-9 rounded-lg bg-[#154A14] text-white flex items-center justify-center shrink-0">
                <Scale className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className="font-heading font-semibold text-[15px] sm:text-[16px] tracking-tight text-[#1F2421] truncate whitespace-nowrap">
                LBH Ansor Tangerang Selatan
              </span>
            </a>

            {/* Desktop Navigation */}
            <nav aria-label="Navigasi Utama" className="hidden xl:flex items-center gap-1 shrink-0">
              {navItems.map((item) => {
                const active = isActive(item.path);
                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.path}
                      className="relative"
                      onMouseEnter={() => setServicesDropdownOpen(true)}
                      onMouseLeave={() => setServicesDropdownOpen(false)}
                    >
                      <button
                        type="button"
                        aria-expanded={servicesDropdownOpen}
                        onClick={() => handleLinkClick(item.path)}
                        className={cx(
                          'inline-flex items-center gap-1 px-3 py-2 text-[14px] font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
                          active
                            ? 'text-[#154A14] bg-[#EAF1E8]/70'
                            : 'text-[#525B56] hover:text-[#1F2421] hover:bg-[#F7F9F6]'
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cx(
                            'w-3.5 h-3.5 transition-transform duration-150',
                            servicesDropdownOpen && 'rotate-180'
                          )}
                          aria-hidden="true"
                        />
                      </button>

                      {servicesDropdownOpen && (
                        <div className="absolute left-0 top-full pt-2 w-72 z-50">
                          <div className="bg-white border border-[#E3E8E3] rounded-xl shadow-[var(--shadow-md)] py-2">
                            <a
                              href="/layanan"
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick('/layanan');
                              }}
                              className="block px-4 py-2 text-[13px] font-semibold text-[#154A14] hover:bg-[#EAF1E8] transition-colors"
                            >
                              Lihat Semua Layanan Hukum
                            </a>
                            <div className="my-1.5 border-t border-[#E3E8E3]" />
                            {activeServices.map((srv) => (
                              <a
                                key={srv.id}
                                href={`/layanan/${srv.slug}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleLinkClick(`/layanan/${srv.slug}`);
                                }}
                                className="block px-4 py-2 text-[13.5px] text-[#1F2421] hover:bg-[#F7F9F6] hover:text-[#154A14] transition-colors"
                              >
                                {srv.name}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.path);
                    }}
                    className={cx(
                      'px-3 py-2 text-[14px] font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0',
                      active
                        ? 'text-[#154A14] bg-[#EAF1E8]/70'
                        : 'text-[#525B56] hover:text-[#1F2421] hover:bg-[#F7F9F6]'
                    )}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            {/* Primary CTA + Mobile Menu Toggle */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:block">
                <a
                  href="/kontak"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('/kontak');
                  }}
                  className={buttonClasses('primary', 'md', 'text-[13.5px]')}
                >
                  Konsultasi Hukum
                </a>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-label="Buka menu navigasi"
                className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E3E8E3] text-[#1F2421] hover:bg-[#F7F9F6] transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Off-Canvas Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#1F2421]/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Navigasi Seluler"
            className="relative z-10 w-[min(320px,88vw)] h-full bg-white border-l border-[#E3E8E3] shadow-[var(--shadow-md)] flex flex-col"
          >
            <div className="h-16 px-4 border-b border-[#E3E8E3] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#154A14] text-white flex items-center justify-center shrink-0">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="font-heading font-semibold text-[14px] text-[#1F2421] truncate">
                  Menu Navigasi
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#525B56] hover:bg-[#F2F5F1] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const active = isActive(item.path);
                if (item.hasDropdown) {
                  return (
                    <div key={item.path} className="space-y-1">
                      <div className="flex items-center gap-1">
                        <a
                          href={item.path}
                          onClick={(e) => {
                            e.preventDefault();
                            handleLinkClick(item.path);
                          }}
                          className={cx(
                            'flex-1 px-3.5 min-h-[44px] flex items-center rounded-lg text-[14px] font-medium transition-colors',
                            active
                              ? 'bg-[#EAF1E8] text-[#154A14] font-semibold'
                              : 'text-[#1F2421] hover:bg-[#F7F9F6]'
                          )}
                        >
                          {item.label}
                        </a>
                        <button
                          type="button"
                          aria-expanded={mobileServicesOpen}
                          aria-label="Tampilkan daftar layanan hukum"
                          onClick={() => setMobileServicesOpen((prev) => !prev)}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-[#525B56] hover:bg-[#F7F9F6] cursor-pointer"
                        >
                          <ChevronDown
                            className={cx(
                              'w-4 h-4 transition-transform duration-150',
                              mobileServicesOpen && 'rotate-180'
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      {mobileServicesOpen && (
                        <div className="pl-3 space-y-0.5 pb-1">
                          {activeServices.map((srv) => (
                            <a
                              key={srv.id}
                              href={`/layanan/${srv.slug}`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick(`/layanan/${srv.slug}`);
                              }}
                              className="block px-3.5 py-2.5 rounded-lg text-[13.5px] text-[#525B56] hover:bg-[#F7F9F6] hover:text-[#154A14]"
                            >
                              {srv.name}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.path);
                    }}
                    className={cx(
                      'px-3.5 min-h-[44px] flex items-center rounded-lg text-[14px] font-medium transition-colors',
                      active
                        ? 'bg-[#EAF1E8] text-[#154A14] font-semibold'
                        : 'text-[#1F2421] hover:bg-[#F7F9F6]'
                    )}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#E3E8E3] bg-[#F7F9F6] shrink-0">
              <a
                href="/kontak"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('/kontak');
                }}
                className={buttonClasses('primary', 'lg', 'w-full')}
              >
                Konsultasi Hukum
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
