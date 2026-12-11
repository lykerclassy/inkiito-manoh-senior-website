import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { NEWS_CATEGORIES, resolveNewsImage } from '../data/schoolData';
import type { NewsCategory, SchoolNewsPost } from '../types/school';
import { sortNewsPostsForDisplay } from '../utils/schoolUtils';
import { ImageWithFallback } from './ImageWithFallback';
import { NewsArticleModal } from './NewsArticleModal';
import { ScrollReveal } from './ScrollReveal';

type NewsCategoryFilter = 'All' | NewsCategory;

interface SchoolNewsSectionProps {
  posts: SchoolNewsPost[];
  onExploreMore?: () => void;
}

export function SchoolNewsSection({
  posts,
  onExploreMore,
}: SchoolNewsSectionProps) {
  const [filter, setFilter] = useState<NewsCategoryFilter>('All');
  const [activePost, setActivePost] = useState<SchoolNewsPost | null>(null);

  const orderedPosts = sortNewsPostsForDisplay(posts);
  const extraCategories = Array.from(
    new Set(orderedPosts.map((p) => p.category))
  ).filter((cat) => !NEWS_CATEGORIES.includes(cat));
  const filterTabs: NewsCategoryFilter[] = [
    'All',
    ...[...NEWS_CATEGORIES, ...extraCategories].filter((cat) =>
      orderedPosts.some((p) => p.category === cat)
    ),
  ];

  const effectiveFilter = filterTabs.includes(filter) ? filter : 'All';
  const filteredPosts =
    effectiveFilter === 'All'
      ? orderedPosts
      : orderedPosts.filter((post) => post.category === effectiveFilter);

  const leadPost = filteredPosts[0];
  const secondaryPosts = filteredPosts.slice(1, 5);

  return (
    <section
      id="school-news"
      aria-labelledby="school-news-heading"
      className="border-t border-[#E4DFD5] bg-[#FAF8F5] py-16 sm:py-20 lg:py-24"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              News &amp; Education Dispatch
            </p>
            <h2
              id="school-news-heading"
              className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0E233F]"
            >
              Campus Stories &amp; Kenya Education Updates
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter school and education news posts by topic"
              className="inline-flex flex-wrap gap-1 self-start rounded-lg bg-[#F2EFE9] p-1"
            >
              {filterTabs.map((tab) => {
                const isSelected = effectiveFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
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
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white"
              >
                <span>All News Archive</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {filteredPosts.length === 0 && (
          <div className="mt-10 rounded-lg border border-[#E4DFD5] bg-white p-8 text-center">
            <p className="font-serif text-lg font-bold text-[#0E233F]">
              No news updates in this category yet
            </p>
            <p className="mt-2 text-sm text-[#4E5968]">
              Select “All News” or check back soon for campus and national education dispatches.
            </p>
          </div>
        )}

        {leadPost && (
          <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
            <article className="flex flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white lg:col-span-7">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#F2EFE9]">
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
                  <p className="text-xs font-medium text-[#4E5968]">
                    <span className="font-semibold text-[#7D1D25]">{leadPost.category}</span>
                    <span aria-hidden="true"> · </span>
                    <time dateTime={leadPost.isoDate} className="tabular-nums">
                      {leadPost.publishedDate}
                    </time>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{leadPost.readTime}</span>
                  </p>

                  <h3 className="mt-3 font-serif text-2xl leading-snug font-bold text-[#0E233F]">
                    {leadPost.title}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-[#4E5968]">
                    {leadPost.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DFD5] pt-5">
                  <div className="text-xs text-[#4E5968]">
                    <span className="font-semibold text-[#0E233F]">{leadPost.author}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{leadPost.sourceName || leadPost.authorRole}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePost(leadPost)}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            <div className="flex flex-col divide-y divide-[#E4DFD5] rounded-lg border border-[#E4DFD5] bg-white lg:col-span-5">
              {secondaryPosts.length === 0 ? (
                <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-[#4E5968]">
                  Additional school and education dispatches will appear here when published.
                </div>
              ) : (
                secondaryPosts.map((post) => (
                  <article
                    key={post.id}
                    className="flex flex-1 flex-col justify-between p-6 transition-colors hover:bg-[#FAF8F5]"
                  >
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
                      <h3 className="mt-2 font-serif text-lg leading-snug font-bold text-[#0E233F]">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4E5968]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                      <span className="truncate text-xs text-[#4E5968]">
                        {post.sourceName || post.author}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0E233F] transition-colors hover:text-[#7D1D25]"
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

      <NewsArticleModal
        post={activePost}
        titleId="news-reader-title"
        onClose={() => setActivePost(null)}
      />
    </section>
  );
}
