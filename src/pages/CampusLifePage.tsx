import { ArrowRight } from 'lucide-react';
import type {
  BoardingHouseItem,
  CampusShowcaseItem,
  PageRoute,
  StudentSocietyItem,
} from '../types/school';
import { CampusLifeGallery } from '../components/CampusLifeGallery';
import { PageHeader } from '../components/PageHeader';

interface CampusLifePageProps {
  boardingHouses: BoardingHouseItem[];
  studentSocieties: StudentSocietyItem[];
  campusShowcaseItems: CampusShowcaseItem[];
  onNavigate: (route: PageRoute) => void;
}

export function CampusLifePage({
  boardingHouses,
  studentSocieties,
  campusShowcaseItems,
  onNavigate,
}: CampusLifePageProps) {
  return (
    <div>
      <PageHeader
        kicker="Campus Life, Boarding & Co-Curriculars"
        title="A Purpose-Built Mixed Boarding Senior School in Kajiado West"
        description="Explore our student life highlights, supervised residential boarding houses, academic facilities, and afternoon clubs where boys and girls thrive daily."
        currentPageLabel="Campus Life"
        onNavigate={onNavigate}
      />

      {/* Residential Boarding Houses */}
      {boardingHouses.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Mixed Boarding &amp; Residential Dormitories
                </p>
                <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                  {(() => {
                    const houseNames = boardingHouses
                      .map((h) => h.name.replace(/\s+Dormitory$/i, '').trim())
                      .filter(Boolean);
                    if (houseNames.length >= 2 && houseNames.length <= 4) {
                      const formatted = `${houseNames.slice(0, -1).join(', ')} & ${
                        houseNames[houseNames.length - 1]
                      }`;
                      return `Residential Dormitories: ${formatted}`;
                    }
                    if (houseNames.length === 1) {
                      return `Residential Dormitory: ${houseNames[0]}`;
                    }
                    return 'Residential Dormitories Fostering Brotherhood, Sisterhood & Care';
                  })()}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-semibold text-[#7D1D25] hover:text-[#5F1319] sm:self-auto"
              >
                <span>Review Boarding Fee Guidelines</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              className={`mt-10 grid gap-6 ${
                boardingHouses.length === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {boardingHouses.map((house) => (
                <article
                  key={house.id}
                  className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6"
                >
                  <p className="text-xs font-semibold text-[#7D1D25] uppercase">
                    {house.colour}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                    {house.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium italic text-[#4E5968]">
                    “{house.motto}”
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#4E5968]">
                    {house.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Student Life Photo Showcase (with Titles, Captions & Descriptions) */}
      <CampusLifeGallery
        items={campusShowcaseItems}
        kickerLabel="Student Life & Campus Showcase"
        headingTitle="Daily Campus Spaces, Student Labs & Co-Curricular Life"
        ctaLabel="View Categorised Photo Gallery"
        onExploreMore={() => onNavigate('gallery')}
        showFullDescription
      />

      {/* Clubs & Co-Curricular Societies */}
      {studentSocieties.length > 0 && (
        <section className="border-t border-[#E4DFD5] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Student Societies &amp; Athletics
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                Afternoon Clubs &amp; Competitive Teams
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {studentSocieties.map((club) => (
                <div
                  key={club.id}
                  className="min-w-0 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:p-7"
                >
                  <p className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                    {club.schedule}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                    {club.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4E5968]">
                    {club.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
