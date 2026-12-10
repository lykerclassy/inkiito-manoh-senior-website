import { useEffect } from 'react';
import { X } from 'lucide-react';
import { resolveNewsImage } from '../data/schoolData';
import type { SchoolNewsPost } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface NewsArticleModalProps {
  post: SchoolNewsPost | null;
  titleId?: string;
  onClose: () => void;
}

export function NewsArticleModal({
  post,
  titleId = 'news-reader-title',
  onClose,
}: NewsArticleModalProps) {
  useEffect(() => {
    if (!post) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#08162B]/75 p-2.5 backdrop-blur-xs sm:items-center sm:p-6"
    >
      <article className="relative flex max-h-[calc(100dvh-1.25rem)] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]">
        {/* Sticky Top Bar so Close stays reachable at any scroll depth */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E4DFD5] bg-[#FAF8F5] px-4 py-3 sm:px-6">
          <p className="min-w-0 truncate text-xs font-medium text-[#4E5968]">
            <span className="font-semibold text-[#7D1D25]">{post.category}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={post.isoDate} className="tabular-nums">
              {post.publishedDate}
            </time>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{post.readTime}</span>
          </p>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close news article"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[#0E233F] transition-colors hover:bg-[#E4DFD5]/60"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#F2EFE9]">
            <ImageWithFallback
              src={resolveNewsImage(post)}
              alt={post.imageAlt}
              fallbackTitle={post.title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-8">
            <h3
              id={titleId}
              className="font-serif text-xl leading-snug font-bold text-[#0E233F] sm:text-3xl"
            >
              {post.title}
            </h3>

            <p className="mt-3 border-b border-[#E4DFD5] pb-4 text-xs text-[#4E5968] sm:pb-5">
              By <span className="font-semibold text-[#0E233F]">{post.author}</span> ·{' '}
              {post.authorRole}
            </p>

            <div className="mt-5 space-y-4 text-sm leading-[1.75] text-[#1E242B] sm:mt-6 sm:text-base">
              {post.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 border-t border-[#E4DFD5] pt-5 sm:mt-8 sm:text-right">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0E233F] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#16355E] sm:w-auto"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
