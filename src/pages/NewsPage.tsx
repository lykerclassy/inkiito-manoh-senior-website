import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { NEWS_CATEGORIES, resolveNewsImage } from '../data/schoolData';
import type { NewsCategory, PageRoute, SchoolNewsPost } from '../types/school';
import {
  findNewsPostBySlug,
  getNewsPostSlug,
  sortNewsPostsForDisplay,
} from '../utils/schoolUtils';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { NewsArticleModal } from '../components/NewsArticleModal';
import { PageHeader } from '../components/PageHeader';

interface NewsPageProps {
  posts: SchoolNewsPost[];
  schoolName: string;
  activeSlug?: string | null;
  onSelectSlug?: (slug: string | null) => void;
  onNavigate: (route: PageRoute) => void;
}

type NewsFilter = 'All' | NewsCategory;

export function NewsPage({
  posts,
  schoolName,
  activeSlug,
  onSelectSlug,
  onNavigate,
}: NewsPageProps) {
  const [filter, setFilter] = useState<NewsFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [localActivePost, setLocalActivePost] = useState<SchoolNewsPost | null>(null);

  const orderedPosts = sortNewsPostsForDisplay(posts);
  const extraCategories = Array.from(
    new Set(orderedPosts.map((p) => p.category))
  ).filter((cat) => !NEWS_CATEGORIES.includes(cat));
  const filterTabs: NewsFilter[] = [
    'All',
    ...[...NEWS_CATEGORIES, ...extraCategories].filter((cat) =>
      orderedPosts.some((p) => p.category === cat)
    ),
  ];

  const effectiveFilter = filterTabs.includes(filter) ? filter : 'All';
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPosts = orderedPosts.filter((post) => {
    const matchesCategory = effectiveFilter === 'All' || post.category === effectiveFilter;
    const matchesSearch =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery) ||
      post.author.toLowerCase().includes(normalizedQuery) ||
      (post.sourceName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (post.seoKeywords?.toLowerCase().includes(normalizedQuery) ?? false) ||
      post.body.some((paragraph) => paragraph.toLowerCase().includes(normalizedQuery));
    return matchesCategory && matchesSearch;
  });

  const activePost =
    onSelectSlug && activeSlug
      ? findNewsPostBySlug(orderedPosts, activeSlug)
      : localActivePost;

  const openPost = (post: SchoolNewsPost) => {
    if (onSelectSlug) {
      onSelectSlug(getNewsPostSlug(post));
    } else {
      setLocalActivePost(post);
    }
  };

  const closePost = () => {
    if (onSelectSlug) {
      onSelectSlug(null);
    } else {
      setLocalActivePost(null);
    }
  };

  return (
    <div>
      <PageHeader
        kicker="Education News, KJSEA & Campus Stories"
        title="Kenya Education Updates, Placement Guidance & School Dispatches"
        description={`Follow timely national CBE, KJSEA results, and Senior School selection updates alongside student innovation and staff honours at ${schoolName}.`}
        currentPageLabel="News & Education Hub"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-6 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label="Filter news archive by topic"
              className="inline-flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F2EFE9] p-1"
            >
              {filterTabs.map((tab) => {
                const active = effectiveFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
                    }`}
                  >
                    {tab === 'All' ? 'All Dispatches' : tab}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search school and education news articles"
                  placeholder="Search KJSEA, CBE, or articles..."
                  className="block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white pr-3.5 pl-10 text-sm text-[#0E233F] placeholder:text-slate-400"
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white"
              >
                <span>Events &amp; Honours</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('announcements')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
              >
                <span>Official Notices</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {filteredPosts.length === 0 && (
            <div className="mt-10 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-8 text-center">
              <p className="font-serif text-lg font-bold text-[#0E233F]">
                No matching news stories found
              </p>
              <p className="mt-2 text-sm text-[#4E5968]">
                Try clearing your search filter or switching to All Dispatches.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('All');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-md border border-[#0E233F] bg-white px-5 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#0E233F] hover:text-white"
              >
                Reset Filters
              </button>
            </div>
          )}

          {filteredPosts.length > 0 && (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#F2EFE9]">
                    <ImageWithFallback
                      src={resolveNewsImage(post)}
                      alt={post.imageAlt}
                      fallbackTitle={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                    <div>
                      <p className="text-xs font-medium text-[#4E5968]">
                        <span className="font-semibold text-[#7D1D25]">{post.category}</span>
                        <span aria-hidden="true"> · </span>
                        <time dateTime={post.isoDate} className="tabular-nums">
                          {post.publishedDate}
                        </time>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{post.readTime}</span>
                      </p>
                      <h2 className="mt-3 font-serif text-2xl leading-snug font-bold text-[#0E233F]">
                        {post.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#4E5968] sm:text-base">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DFD5] pt-5">
                      <div className="text-xs text-[#4E5968]">
                        <span className="font-semibold text-[#0E233F]">{post.author}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{post.sourceName || post.authorRole}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openPost(post)}
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7D1D25] hover:text-[#5F1319]"
                      >
                        <span>Read Full Story</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <NewsArticleModal
        post={activePost}
        titleId="news-page-reader-title"
        onClose={closePost}
      />
    </div>
  );
}
