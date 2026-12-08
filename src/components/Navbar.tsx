import { useState } from 'react';
import { Megaphone, Menu, X } from 'lucide-react';
import { SCHOOL_LOGO_PATH } from '../data/schoolData';
import type { PageRoute, SchoolAnnouncement } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  featuredAnnouncement?: SchoolAnnouncement;
  onOpenAnnouncement?: (announcement: SchoolAnnouncement) => void;
}

const PRIMARY_NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About' },
  { route: 'academics', label: 'Academics' },
  { route: 'events', label: 'Events' },
  { route: 'admissions', label: 'Admissions' },
];

const SECONDARY_NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'news', label: 'School News' },
  { route: 'campus-life', label: 'Campus Life' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'announcements', label: 'Notices & Adverts' },
  { route: 'contact', label: 'Contact Us' },
  { route: 'admin', label: 'Admin CMS' },
];

export function Navbar({
  currentRoute,
  onNavigate,
  featuredAnnouncement,
  onOpenAnnouncement,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Two-line Brand Wordmark + Crest */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
            className="flex shrink-0 items-center gap-3 focus-visible:rounded-sm"
          >
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt="Inkiito Manoh Senior School crest"
              className="h-11 w-11 shrink-0 rounded-full border border-slate-200 bg-white object-contain p-0.5"
            />
            <span className="flex flex-col leading-[1.12]">
              <span className="font-serif text-base font-bold tracking-tight whitespace-nowrap text-[#0B1F3A] sm:text-lg">
                Inkiito Manoh
              </span>
              <span className="font-serif text-xs font-bold tracking-wide whitespace-nowrap text-[#7A1C24] sm:text-sm">
                Senior School
              </span>
            </span>
          </a>

          {/* Zone 2: 5 Single-Line Primary Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={`#/${item.route === 'home' ? '' : item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.route);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-[#7A1C24]'
                      : 'text-[#1E293B] hover:text-[#0B1F3A]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#7A1C24]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => handleSelect('admissions')}
              className="hidden shrink-0 whitespace-nowrap rounded-md bg-[#7A1C24] px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors duration-150 hover:bg-[#5E131A] md:inline-flex"
            >
              Apply Now
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 text-[#0B1F3A] transition-colors hover:bg-slate-50 md:hidden"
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
            className="max-h-[80vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 md:hidden"
          >
            <p className="px-3 pb-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              School Portal
            </p>
            <div className="flex flex-col gap-1">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={`#/${item.route === 'home' ? '' : item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(item.route);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F8FAFC] text-[#7A1C24]'
                        : 'text-[#0B1F3A] hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-6 rounded-full bg-[#7A1C24]" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
            </div>

            <p className="mt-4 border-t border-slate-100 px-3 pt-4 pb-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Community &amp; Notices
            </p>
            <div className="flex flex-col gap-1">
              {SECONDARY_NAV_ITEMS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={`#/${item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(item.route);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F8FAFC] text-[#7A1C24]'
                        : 'text-[#0B1F3A] hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-6 rounded-full bg-[#7A1C24]" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => handleSelect('admissions')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
              >
                Apply for 2027 Intake
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Secondary Sub-Navbar: Community Pages & Live Featured Notice (Non-sticky to preserve viewport space) */}
      <div className="border-b border-[#132D54] bg-[#0B1F3A] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Campus life, news, and announcements navigation"
            className="flex items-center gap-6 overflow-x-auto py-2.5"
          >
            {SECONDARY_NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={`#/${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.route);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-xs font-medium tracking-wide transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#93232D]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {featuredAnnouncement && (
            <div className="hidden items-center gap-3 lg:flex shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (onOpenAnnouncement) {
                    onOpenAnnouncement(featuredAnnouncement);
                  } else {
                    handleSelect('announcements');
                  }
                }}
                className="inline-flex max-w-sm items-center gap-2 truncate text-xs text-slate-200 transition-colors hover:text-white"
              >
                <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#E2E8F0]" aria-hidden="true" />
                <span className="truncate">
                  <span className="font-semibold text-white">{featuredAnnouncement.kind}:</span>{' '}
                  {featuredAnnouncement.title}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
