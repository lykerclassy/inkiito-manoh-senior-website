import { ArrowRight } from 'lucide-react';
import { BOARDING_HOUSES } from '../data/schoolData';
import type { CampusGalleryItem, PageRoute } from '../types/school';
import { CampusLifeGallery } from '../components/CampusLifeGallery';
import { PageHeader } from '../components/PageHeader';

interface CampusLifePageProps {
  galleryItems?: CampusGalleryItem[];
  onNavigate: (route: PageRoute) => void;
}

const STUDENT_SOCIETIES = [
  {
    name: 'KSEF Science & Robotics Club',
    schedule: 'Tuesdays & Thursdays · 4:00 PM',
    description:
      'Designs solar energy, water purification, and agri-tech prototypes for regional and national science fairs.',
  },
  {
    name: 'Parliamentary Debate & Model UN',
    schedule: 'Wednesdays · 4:00 PM',
    description:
      'Builds persuasive public speaking, constitutional literacy, and current-affairs analysis across English and Kiswahili.',
  },
  {
    name: 'Inkiito Cultural Troupe & Choir',
    schedule: 'Fridays · 3:45 PM',
    description:
      'Preserves Maa folk songs, choral verse, and original theatre for the Kenya National Drama & Music Festivals.',
  },
  {
    name: 'Athletics, Football & Netball Academy',
    schedule: 'Monday – Friday · 4:15 PM',
    description:
      'Structured coaching on our 400m track and varsity turf preparing teams for KSSSA county and regional championships.',
  },
];

export function CampusLifePage({ galleryItems, onNavigate }: CampusLifePageProps) {
  return (
    <div>
      <PageHeader
        kicker="Campus Life, Labs & Mixed Boarding"
        title="A Purpose-Built Mixed Boarding Senior School in Kajiado West"
        description="Tour our academic libraries, chemistry and ICT laboratories, sports fields, and separate supervised residential boarding houses where boys and girls thrive daily."
        currentPageLabel="Campus Life"
        onNavigate={onNavigate}
      />

      {/* Section 01: Interactive Lightbox Gallery */}
      <CampusLifeGallery
        items={galleryItems}
        kickerLabel="01. Campus Facilities & Activities Gallery"
      />

      {/* Section 02: Residential Boarding Houses */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                02. Mixed Boarding &amp; Pastoral Houses
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                Four Houses Fostering Brotherhood, Sisterhood &amp; Healthy Rivalry
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-semibold text-[#7A1C24] hover:text-[#5E131A] sm:self-auto"
            >
              <span>Review Boarding Fee Guidelines</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOARDING_HOUSES.map((house) => (
              <article
                key={house.name}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6"
              >
                <p className="text-xs font-semibold text-[#7A1C24] uppercase">
                  {house.colour}
                </p>
                <h3 className="mt-2 font-serif text-xl font-bold text-[#0B1F3A]">
                  {house.name}
                </h3>
                <p className="mt-1 text-xs font-medium italic text-slate-500">
                  “{house.motto}”
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {house.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03: Clubs & Co-Curricular Societies */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              03. Student Societies &amp; Athletics
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              Afternoon Clubs &amp; Competitive Teams
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {STUDENT_SOCIETIES.map((club) => (
              <div
                key={club.name}
                className="rounded-lg border border-slate-200 bg-white p-6 sm:p-7"
              >
                <p className="font-mono text-xs font-semibold text-[#7A1C24] tabular-nums">
                  {club.schedule}
                </p>
                <h3 className="mt-2 font-serif text-xl font-bold text-[#0B1F3A]">
                  {club.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {club.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
