import { useState } from 'react';
import { ArrowDown, ArrowRight, ChevronDown } from 'lucide-react';
import type { AdmissionsFaqCategory, AdmissionsFaqItem, PageRoute } from '../types/school';
import { ScrollReveal } from './ScrollReveal';

interface AdmissionsFaqSectionProps {
  faqs: AdmissionsFaqItem[];
  onNavigate: (route: PageRoute) => void;
  onJumpToInquiry?: () => void;
}

type FaqFilter = 'All' | AdmissionsFaqCategory;

const FAQ_CATEGORIES: FaqFilter[] = [
  'All',
  'Enrollment Process',
  'Documents Required',
  'School Policies',
];

export function AdmissionsFaqSection({
  faqs,
  onNavigate,
  onJumpToInquiry,
}: AdmissionsFaqSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<FaqFilter>('All');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const firstId = faqs[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });

  const filteredFaqs =
    selectedCategory === 'All'
      ? faqs
      : faqs.filter((item) => item.category === selectedCategory);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      id="admissions-faq"
      aria-labelledby="admissions-faq-heading"
      className="border-b border-[#E4DFD5] bg-white py-16 sm:py-20"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Parent Information Desk
            </p>
            <h2
              id="admissions-faq-heading"
              className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]"
            >
              Frequently Asked Admissions Questions
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4E5968]">
              Factual answers for parents and guardians regarding Ministry Grade 10 placement,
              transfers, reporting requirements, bursaries, and boarding life policies.
            </p>

            <div className="mt-7 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-5">
              <h3 className="font-serif text-base font-bold text-[#0E233F]">
                Transfers, Reporting or Fee Questions?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4E5968]">
                For Grade 11 transfer guidelines, reporting documents, or boarding inquiries,
                contact our school office directly.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {onJumpToInquiry && (
                  <button
                    type="button"
                    onClick={onJumpToInquiry}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
                  >
                    <span>Inquiry Form</span>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white"
                >
                  <span>Contact Office</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-5 sm:flex-row sm:items-center">
              <div
                role="group"
                aria-label="Filter admissions FAQs by topic"
                className="flex flex-wrap gap-1.5 rounded-lg bg-[#F2EFE9] p-1"
              >
                {FAQ_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#0E233F] text-white'
                          : 'text-[#4E5968] hover:text-[#0E233F]'
                      }`}
                    >
                      {category === 'All' ? 'All Topics' : category}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs font-medium text-[#4E5968] tabular-nums">
                Showing {filteredFaqs.length} {filteredFaqs.length === 1 ? 'answer' : 'answers'}
              </p>
            </div>

            {filteredFaqs.length === 0 ? (
              <p className="mt-6 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 text-sm text-[#4E5968]">
                No frequently asked questions found in this topic.
              </p>
            ) : (
              <div className="mt-6 divide-y divide-[#E4DFD5] rounded-lg border border-[#E4DFD5] bg-white">
                {filteredFaqs.map((item) => {
                  const isOpen = Boolean(openIds[item.id]);
                  const panelId = `faq-panel-${item.id}`;
                  const buttonId = `faq-btn-${item.id}`;

                  return (
                    <div key={item.id} className={isOpen ? 'bg-[#FAF8F5]' : 'bg-white'}>
                      <h3 className="m-0">
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(item.id)}
                          className="flex min-h-[56px] w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAF8F5] sm:px-6 sm:py-5"
                        >
                          <div>
                            <span className="block text-xs font-semibold text-[#7D1D25]">
                              {item.category}
                            </span>
                            <span className="mt-1 block font-serif text-base font-bold leading-snug text-[#0E233F] sm:text-lg">
                              {item.question}
                            </span>
                          </div>

                          <ChevronDown
                            aria-hidden="true"
                            className={`mt-1 h-5 w-5 shrink-0 text-[#0E233F] transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#7D1D25]' : ''
                            }`}
                          />
                        </button>
                      </h3>

                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        hidden={!isOpen}
                        className="px-5 pb-5 sm:px-6 sm:pb-6"
                      >
                        <div className="max-w-[68ch] space-y-3 border-t border-[#E4DFD5] pt-3.5 text-sm leading-[1.7] text-[#4E5968] sm:text-base">
                          {item.answer
                            .split(/\n\s*\n/)
                            .map((para) => para.trim())
                            .filter(Boolean)
                            .map((para, pIdx) => (
                              <p key={pIdx}>{para}</p>
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
