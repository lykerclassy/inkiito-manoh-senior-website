import { useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { INITIAL_NEWS_POSTS, resolveNewsImage } from '../data/schoolData';
import type { PageRoute, SchoolNewsPost } from '../types/school';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface NewsPageProps {
  posts?: SchoolNewsPost[];
  onNavigate: (route: PageRoute) => void;
}

type NewsFilter = 'All' | 'Student Life' | 'Staff Achievements';

export function NewsPage({ posts = INITIAL_NEWS_POSTS, onNavigate }: NewsPageProps) {
  const [filter, setFilter] = useState<NewsFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<SchoolNewsPost | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const matchesCategory = filter === 'All' || post.category === filter;
    const matchesSearch =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.author.toLowerCase().includes(normalizedQuery) ||
      (post.seoKeywords?.toLowerCase().includes(normalizedQuery) ?? false);
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <PageHeader
        kicker="School News & Editorial Dispatch"
        title="Stories from Student Life, Innovation & Faculty Leadership"
        description="Read full dispatches on campus sustainability projects, student governance, academic mentorship, and staff honours across Inkiito Manoh Senior School."
        currentPageLabel="School News"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search & Topic Filter Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label="Filter news archive by topic"
              className="inline-flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F1F5F9] p-1"
            >
              {(['All', 'Student Life', 'Staff Achievements'] as const).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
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
                  aria-label="Search school news articles"
                  placeholder="Search articles or authors..."
                  className="block min-h-[44px] w-full rounded-md border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-[#0B1F3A] placeholder:text-slate-400"
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
              >
                <span>Publish in CMS</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('announcements')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7A1C24] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E131A]"
              >
                <span>Notices &amp; Adverts</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Empty Search State */}
          {filteredPosts.length === 0 && (
            <div className="mt-10 rounded-lg border border-slate-200 bg-[#F8FAFC] p-8 text-center">
              <p className="font-serif text-lg font-bold text-[#0B1F3A]">
                No matching news stories found
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Try clearing your search filter or switching to All Dispatches.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('All');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-md border border-[#0B1F3A] bg-white px-5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Full News Grid */}
          {filteredPosts.length > 0 && (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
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
                      <p className="text-xs font-medium text-slate-500">
                        <span className="font-semibold text-[#7A1C24]">{post.category}</span>
                        <span aria-hidden="true"> · </span>
                        <time dateTime={post.isoDate} className="tabular-nums">
                          {post.publishedDate}
                        </time>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{post.readTime}</span>
                      </p>
                      <h2 className="mt-3 font-serif text-2xl leading-snug font-bold text-[#0B1F3A]">
                        {post.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-[#0B1F3A]">{post.author}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{post.authorRole}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7A1C24] hover:text-[#5E131A]"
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

      {/* Full Article Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-page-reader-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/75 p-4 backdrop-blur-xs"
        >
          <article className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close news article"
              className="absolute top-4 right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-md bg-white/90 text-[#0B1F3A] shadow-xs hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
              <ImageWithFallback
                src={resolveNewsImage(activePost)}
                alt={activePost.imageAlt}
                fallbackTitle={activePost.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-500">
                <span className="font-semibold text-[#7A1C24]">{activePost.category}</span>
                <span aria-hidden="true"> · </span>
                <time dateTime={activePost.isoDate} className="tabular-nums">
                  {activePost.publishedDate}
                </time>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{activePost.readTime}</span>
              </p>

              <h3
                id="news-page-reader-title"
                className="mt-3 font-serif text-2xl leading-snug font-bold text-[#0B1F3A] sm:text-3xl"
              >
                {activePost.title}
              </h3>

              <p className="mt-3 border-b border-slate-200 pb-5 text-xs text-slate-600">
                By <span className="font-semibold text-[#0B1F3A]">{activePost.author}</span> ·{' '}
                {activePost.authorRole}
              </p>

              <div className="mt-6 space-y-4 text-base leading-[1.75] text-slate-700">
                {activePost.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 border-t border-slate-200 pt-5 text-right">
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#132D54]"
                >
                  Close Article
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
