import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { INITIAL_NEWS_POSTS, resolveNewsImage } from '../data/schoolData';
import type { SchoolNewsPost } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';
import { ScrollReveal } from './ScrollReveal';

type NewsCategoryFilter = 'All' | 'Student Life' | 'Staff Achievements';

interface SchoolNewsSectionProps {
  posts?: SchoolNewsPost[];
  onExploreMore?: () => void;
}

export function SchoolNewsSection({
  posts = INITIAL_NEWS_POSTS,
  onExploreMore,
}: SchoolNewsSectionProps) {
  const [filter, setFilter] = useState<NewsCategoryFilter>('All');
  const [activePost, setActivePost] = useState<SchoolNewsPost | null>(null);

  const filteredPosts =
    filter === 'All' ? posts : posts.filter((post) => post.category === filter);

  const leadPost = filteredPosts[0];
  const secondaryPosts = filteredPosts.slice(1, 5);

  return (
    <section
      id="school-news"
      aria-labelledby="school-news-heading"
      className="border-t border-slate-200 bg-white py-16 sm:py-20 lg:py-24"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Filter */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              04. School News &amp; Dispatch
            </p>
            <h2
              id="school-news-heading"
              className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0B1F3A]"
            >
              Stories from Student Life &amp; Faculty Leadership
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter school news posts by topic"
              className="inline-flex self-start rounded-lg bg-[#F1F5F9] p-1"
            >
              {(['All', 'Student Life', 'Staff Achievements'] as const).map((tab) => {
                const isSelected = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {tab === 'All' ? 'All News' : tab}
                  </button>
                );
              })}
            </div>

            {onExploreMore && (
              <button
                type="button"
                onClick={onExploreMore}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
              >
                <span>All News Archive</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 && (
          <div className="mt-10 rounded-lg border border-slate-200 bg-[#F8FAFC] p-8 text-center">
            <p className="font-serif text-lg font-bold text-[#0B1F3A]">
              No news updates in this category yet
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Select “All News” to browse our latest student life and faculty dispatches.
            </p>
          </div>
        )}

        {/* Editorial Lead Story + Dispatch List */}
        {leadPost && (
          <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
            <article className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC] lg:col-span-7">
              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                <ImageWithFallback
                  src={resolveNewsImage(leadPost)}
                  alt={leadPost.imageAlt}
                  fallbackTitle={leadPost.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    <span className="font-semibold text-[#7A1C24]">{leadPost.category}</span>
                    <span aria-hidden="true"> · </span>
                    <time dateTime={leadPost.isoDate} className="tabular-nums">
                      {leadPost.publishedDate}
                    </time>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{leadPost.readTime}</span>
                  </p>

                  <h3 className="mt-3 font-serif text-2xl leading-snug font-bold text-[#0B1F3A]">
                    {leadPost.title}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-slate-600">
                    {leadPost.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-[#0B1F3A]">{leadPost.author}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{leadPost.authorRole}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePost(leadPost)}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7A1C24] transition-colors hover:text-[#5E131A]"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            {/* Secondary Dispatches Column */}
            <div className="flex flex-col divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:col-span-5">
              {secondaryPosts.length === 0 ? (
                <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">
                  More dispatches can be published anytime from the Admin CMS.
                </div>
              ) : (
                secondaryPosts.map((post) => (
                  <article
                    key={post.id}
                    className="flex flex-1 flex-col justify-between p-6 transition-colors hover:bg-[#F8FAFC]"
                  >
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
                      <h3 className="mt-2 font-serif text-lg leading-snug font-bold text-[#0B1F3A]">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                      <span className="truncate text-xs text-slate-500">{post.author}</span>
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:text-[#7A1C24]"
                      >
                        <span>Read Story</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        )}
      </ScrollReveal>

      {/* Accessible Full Story Reader Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-reader-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/75 p-4 backdrop-blur-xs"
        >
          <article className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close news article"
              className="absolute top-4 right-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-md bg-white/90 text-[#0B1F3A] shadow-xs transition-colors hover:bg-slate-100"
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
                id="news-reader-title"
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132D54]"
                >
                  Close Article
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
