import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, Megaphone, Menu, X } from 'lucide-react';
import { EXTERNAL_PORTALS, SCHOOL_LOGO_PATH, SCHOOL_PROFILE } from '../data/schoolData';
import type {
  AcademicsSubpage,
  AnnouncementKind,
  ExternalPortalLink,
  PageRoute,
  SchoolAnnouncement,
  SchoolProfile,
} from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface NavbarProps {
  currentRoute: PageRoute;
  schoolProfile?: SchoolProfile;
  externalPortals?: ExternalPortalLink[];
  pinnedAnnouncement?: SchoolAnnouncement;
  onOpenAnnouncement?: (item: SchoolAnnouncement) => void;
  onNavigate: (
    route: PageRoute,
    options?: {
      announcementFilter?: 'All' | AnnouncementKind;
      academicsSubpage?: AcademicsSubpage;
    }
  ) => void;
}

interface SubMenuItem {
  route: PageRoute;
  label: string;
  description: string;
  announcementFilter?: 'All' | AnnouncementKind;
  academicsSubpage?: AcademicsSubpage;
}

function getSafeHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return rawUrl;
  }
}

const ACADEMICS_SUBMENU: SubMenuItem[] = [
  {
    route: 'academics',
    label: 'CBE Pathways & Curriculum',
    description: 'STEM, Social Sciences & Arts tracks for Grades 10–12',
    academicsSubpage: 'pathways',
  },
  {
    route: 'academics',
    label: 'Departments & Subject Teachers',
    description: 'Heads of Department & subject specialists directory',
    academicsSubpage: 'departments',
  },
  {
    route: 'academics',
    label: 'Term Dates & Daily Routine',
    description: 'Official school terms, breaks & daily timetable',
    academicsSubpage: 'calendar',
  },
];

const BULLETIN_SUBMENU: SubMenuItem[] = [
  {
    route: 'announcements',
    label: 'Official Notices & Circulars',
    description: 'Admissions bulletins, term dates & parent circulars',
    announcementFilter: 'All',
  },
  {
    route: 'announcements',
    label: 'Tenders & Procurement',
    description: 'Open RFQs, supplier bids & staff recruitment',
    announcementFilter: 'Tender / Recruitment',
  },
  {
    route: 'events',
    label: 'Events Calendar & Honours',
    description: 'Upcoming school dates, RSVPs & student awards',
  },
  {
    route: 'news',
    label: 'School News & Dispatches',
    description: 'Stories from STEM, sports, culture & faculty',
  },
];

const MOBILE_ALL_ROUTES: {
  route: PageRoute;
  label: string;
  announcementFilter?: 'All' | AnnouncementKind;
  academicsSubpage?: AcademicsSubpage;
}[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About & History' },
  { route: 'academics', label: 'Academics · CBE Pathways', academicsSubpage: 'pathways' },
  {
    route: 'academics',
    label: 'Departments & Subject Teachers',
    academicsSubpage: 'departments',
  },
  { route: 'academics', label: 'Term Dates & Daily Timetable', academicsSubpage: 'calendar' },
  { route: 'admissions', label: 'Placement, Admissions & Fees' },
  { route: 'announcements', label: 'Official Notices & Circulars', announcementFilter: 'All' },
  {
    route: 'announcements',
    label: 'Tenders & Procurement',
    announcementFilter: 'Tender / Recruitment',
  },
  { route: 'events', label: 'Events & Honours' },
  { route: 'news', label: 'School News' },
  { route: 'campus-life', label: 'Campus Life & Houses' },
  { route: 'gallery', label: 'Photo Gallery' },
  { route: 'contact', label: 'Contact & Directions' },
];

export function Navbar({
  currentRoute,
  schoolProfile = SCHOOL_PROFILE,
  externalPortals = EXTERNAL_PORTALS,
  pinnedAnnouncement,
  onOpenAnnouncement,
  onNavigate,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [academicsMenuOpen, setAcademicsMenuOpen] = useState(false);
  const [bulletinMenuOpen, setBulletinMenuOpen] = useState(false);
  const [portalsMenuOpen, setPortalsMenuOpen] = useState(false);
  const [mobilePortalsOpen, setMobilePortalsOpen] = useState(false);
  const [alertDismissedId, setAlertDismissedId] = useState<string | null>(null);
  const academicsDropdownRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const portalsDropdownRef = useRef<HTMLDivElement | null>(null);

  const safePortals = externalPortals.filter((p) => /^https?:\/\//i.test(p.url.trim()));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAcademicsMenuOpen(false);
        setBulletinMenuOpen(false);
        setPortalsMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        academicsDropdownRef.current &&
        !academicsDropdownRef.current.contains(e.target as Node)
      ) {
        setAcademicsMenuOpen(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBulletinMenuOpen(false);
      }
      if (
        portalsDropdownRef.current &&
        !portalsDropdownRef.current.contains(e.target as Node)
      ) {
        setPortalsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (
    route: PageRoute,
    options?: {
      announcementFilter?: 'All' | AnnouncementKind;
      academicsSubpage?: AcademicsSubpage;
    }
  ) => {
    setMobileMenuOpen(false);
    setAcademicsMenuOpen(false);
    setBulletinMenuOpen(false);
    setPortalsMenuOpen(false);
    setMobilePortalsOpen(false);
    onNavigate(route, options);
  };

  const showPinnedBar = Boolean(pinnedAnnouncement && alertDismissedId !== pinnedAnnouncement.id);
  const isBulletinActive = ['news', 'events', 'announcements'].includes(currentRoute);

  return (
    <div className="no-print sticky top-0 z-40">
      {showPinnedBar && pinnedAnnouncement && (
        <div
          role="region"
          aria-label="Pinned school announcement"
          className="border-b border-white/15 bg-[#0E233F] text-white"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 text-xs">
              <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#E5C17B]" aria-hidden="true" />
              <span className="hidden shrink-0 font-semibold text-[#E5C17B] uppercase sm:inline">
                {pinnedAnnouncement.kind}
              </span>
              <span className="hidden text-white/40 sm:inline" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() =>
                  onOpenAnnouncement
                    ? onOpenAnnouncement(pinnedAnnouncement)
                    : handleSelect('announcements', { announcementFilter: 'All' })
                }
                className="truncate text-left font-medium text-white underline-offset-2 hover:underline"
              >
                {pinnedAnnouncement.title}
              </button>
              <span className="hidden shrink-0 font-mono text-[11px] text-slate-300 tabular-nums md:inline">
                ({pinnedAnnouncement.effectiveDate})
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelect('announcements', { announcementFilter: 'All' })}
                className="whitespace-nowrap text-xs font-semibold text-[#E5C17B] hover:text-white"
              >
                <span className="sm:hidden">Notices →</span>
                <span className="hidden sm:inline">Notices &amp; Tenders →</span>
              </button>
              <button
                type="button"
                onClick={() => setAlertDismissedId(pinnedAnnouncement.id)}
                aria-label="Dismiss announcement bar"
                className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="border-b border-[#E4DFD5] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Crest & Institutional Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
            className="flex shrink-0 items-center gap-3 focus-visible:rounded-sm"
          >
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt={`${schoolProfile.name} crest`}
              className="h-11 w-11 shrink-0 rounded-full border border-[#D6CFC2] bg-white object-contain p-0.5"
            />
            <span className="flex flex-col leading-[1.12]">
              <span className="font-serif text-base font-bold tracking-tight whitespace-nowrap text-[#0E233F] sm:text-lg">
                {schoolProfile.shortName}
              </span>
              <span className="text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-[#7D1D25] uppercase">
                Senior School
              </span>
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation with Accessible Dropdowns */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex xl:gap-6">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('about');
              }}
              aria-current={currentRoute === 'about' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                currentRoute === 'about' ? 'text-[#7D1D25]' : 'text-[#1E242B] hover:text-[#0E233F]'
              }`}
            >
              About
              {currentRoute === 'about' && (
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7D1D25]" />
              )}
            </a>

            <div className="relative" ref={academicsDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setAcademicsMenuOpen((prev) => !prev);
                  setBulletinMenuOpen(false);
                  setPortalsMenuOpen(false);
                }}
                aria-expanded={academicsMenuOpen}
                aria-haspopup="menu"
                className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                  currentRoute === 'academics'
                    ? 'text-[#7D1D25]'
                    : 'text-[#1E242B] hover:text-[#0E233F]'
                }`}
              >
                <span>Academics</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    academicsMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                {currentRoute === 'academics' && (
                  <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7D1D25]" />
                )}
              </button>

              {academicsMenuOpen && (
                <div
                  role="menu"
                  aria-label="Academics, Departments, and Term Calendar"
                  className="absolute top-full left-0 mt-3 w-80 rounded-lg border border-[#E4DFD5] bg-white p-2 shadow-xl"
                >
                  {ACADEMICS_SUBMENU.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleSelect(sub.route, { academicsSubpage: sub.academicsSubpage })
                      }
                      className="flex w-full flex-col rounded-md px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF8F5]"
                    >
                      <span className="text-xs font-semibold text-[#0E233F] hover:text-[#7D1D25]">
                        {sub.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#4E5968]">
                        {sub.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setBulletinMenuOpen((prev) => !prev);
                  setAcademicsMenuOpen(false);
                  setPortalsMenuOpen(false);
                }}
                aria-expanded={bulletinMenuOpen}
                aria-haspopup="menu"
                className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                  isBulletinActive ? 'text-[#7D1D25]' : 'text-[#1E242B] hover:text-[#0E233F]'
                }`}
              >
                <span>Notices &amp; News</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    bulletinMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                {isBulletinActive && (
                  <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7D1D25]" />
                )}
              </button>

              {bulletinMenuOpen && (
                <div
                  role="menu"
                  aria-label="Notices, Tenders, Events, and News"
                  className="absolute top-full left-0 mt-3 w-80 rounded-lg border border-[#E4DFD5] bg-white p-2 shadow-xl"
                >
                  {BULLETIN_SUBMENU.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleSelect(sub.route, { announcementFilter: sub.announcementFilter })
                      }
                      className="flex w-full flex-col rounded-md px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF8F5]"
                    >
                      <span className="text-xs font-semibold text-[#0E233F] hover:text-[#7D1D25]">
                        {sub.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#4E5968]">
                        {sub.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/campus-life"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('campus-life');
              }}
              aria-current={currentRoute === 'campus-life' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                currentRoute === 'campus-life'
                  ? 'text-[#7D1D25]'
                  : 'text-[#1E242B] hover:text-[#0E233F]'
              }`}
            >
              Campus
              {currentRoute === 'campus-life' && (
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7D1D25]" />
              )}
            </a>

            <a
              href="/gallery"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('gallery');
              }}
              aria-current={currentRoute === 'gallery' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                currentRoute === 'gallery'
                  ? 'text-[#7D1D25]'
                  : 'text-[#1E242B] hover:text-[#0E233F]'
              }`}
            >
              Gallery
              {currentRoute === 'gallery' && (
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7D1D25]" />
              )}
            </a>

            {safePortals.length > 0 && (
              <div className="relative" ref={portalsDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setPortalsMenuOpen((prev) => !prev);
                    setAcademicsMenuOpen(false);
                    setBulletinMenuOpen(false);
                  }}
                  aria-expanded={portalsMenuOpen}
                  aria-haspopup="menu"
                  className="relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-sm font-medium text-[#1E242B] transition-colors duration-150 hover:text-[#0E233F]"
                >
                  <span>Portals</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      portalsMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {portalsMenuOpen && (
                  <div
                    role="menu"
                    aria-label="External School Portals and Systems"
                    className="absolute top-full right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-[#E4DFD5] bg-white p-2 shadow-xl"
                  >
                    {safePortals.map((portal) => (
                      <a
                        key={portal.id}
                        href={portal.url.trim()}
                        target={portal.openInNewTab ? '_blank' : undefined}
                        rel={portal.openInNewTab ? 'noopener noreferrer' : undefined}
                        role="menuitem"
                        onClick={() => setPortalsMenuOpen(false)}
                        className="group flex w-full flex-col rounded-md px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF8F5]"
                      >
                        <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0E233F] group-hover:text-[#7D1D25]">
                          <span className="truncate">{portal.label}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                        </span>
                        <span className="mt-0.5 truncate text-[11px] font-medium text-[#4E5968]">
                          {portal.category} · {getSafeHostname(portal.url.trim())}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('contact');
              }}
              aria-current={currentRoute === 'contact' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                currentRoute === 'contact'
                  ? 'text-[#7D1D25]'
                  : 'text-[#1E242B] hover:text-[#0E233F]'
              }`}
            >
              Contact
              {currentRoute === 'contact' && (
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7D1D25]" />
              )}
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => handleSelect('admissions')}
              className={`hidden min-h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-5 py-2 text-xs font-semibold tracking-wide transition-colors duration-150 lg:inline-flex ${
                currentRoute === 'admissions'
                  ? 'bg-[#0E233F] text-white'
                  : 'bg-[#7D1D25] text-white hover:bg-[#5F1319]'
              }`}
            >
              Admissions
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D6CFC2] bg-white text-[#0E233F] transition-colors hover:bg-[#F2EFE9] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="max-h-[82vh] overflow-y-auto border-t border-[#E4DFD5] bg-[#FAF8F5] px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {MOBILE_ALL_ROUTES.map((item) => {
                const isActive =
                  currentRoute === item.route &&
                  !item.announcementFilter &&
                  !item.academicsSubpage;
                return (
                  <a
                    key={item.label}
                    href={
                      item.route === 'home'
                        ? '/'
                        : item.route === 'academics' && item.academicsSubpage && item.academicsSubpage !== 'pathways'
                        ? `/academics/${item.academicsSubpage}`
                        : `/${item.route}`
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(item.route, {
                        announcementFilter: item.announcementFilter,
                        academicsSubpage: item.academicsSubpage,
                      });
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F2EFE9] font-semibold text-[#7D1D25]'
                        : 'text-[#0E233F] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-5 rounded-full bg-[#7D1D25]" aria-hidden="true" />
                    )}
                  </a>
                );
              })}

              {safePortals.length > 0 && (
                <div className="mt-1 border-t border-[#E4DFD5] pt-1">
                  <button
                    type="button"
                    onClick={() => setMobilePortalsOpen((prev) => !prev)}
                    aria-expanded={mobilePortalsOpen}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-md px-3 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                  >
                    <span>External Portals ({safePortals.length})</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#4E5968] transition-transform ${
                        mobilePortalsOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {mobilePortalsOpen && (
                    <div className="mt-1 space-y-1 pl-3">
                      {safePortals.map((portal) => (
                        <a
                          key={portal.id}
                          href={portal.url.trim()}
                          target={portal.openInNewTab ? '_blank' : undefined}
                          rel={portal.openInNewTab ? 'noopener noreferrer' : undefined}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-[44px] items-center justify-between gap-3 rounded-md px-3 py-2 text-xs text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-[#0E233F]">
                              {portal.label}
                            </span>
                            <span className="block truncate text-[11px] text-[#4E5968]">
                              {portal.category} · {getSafeHostname(portal.url.trim())}
                            </span>
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E4DFD5] pt-4">
              <button
                type="button"
                onClick={() => handleSelect('admissions')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319]"
              >
                {schoolProfile.intakeLabel}
              </button>
              <button
                type="button"
                onClick={() => handleSelect('admin')}
                className="flex min-h-[40px] w-full items-center justify-center rounded-md border border-[#D6CFC2] bg-white px-4 py-2 text-xs font-medium text-[#4E5968] hover:text-[#0E233F]"
              >
                Staff Admin Dashboard
              </button>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
