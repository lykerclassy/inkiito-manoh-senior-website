import stemHeroImg from '../assets/images/hero_stem_achievement_1794694119229.jpg';
import culturalHeroImg from '../assets/images/hero_cultural_event_1794694119476.jpg';
import athleticsHeroImg from '../assets/images/hero_athletics_champions_1794694119606.jpg';
import campusHeroImg from '../assets/images/hero_campus_admissions_1794694119777.jpg';
import libraryGalleryImg from '../assets/images/gallery_library_study_1794694861789.jpg';
import chemistryLabImg from '../assets/images/gallery_chemistry_lab_1794694861817.jpg';
import computerLabImg from '../assets/images/gallery_computer_lab_1794694862102.jpg';
import trackAthleticsImg from '../assets/images/gallery_track_athletics_1794694862801.jpg';
import type {
  AcademicDepartment,
  AcademicPathway,
  AcademicsPageSettings,
  AchievementItem,
  AdmissionsFaqItem,
  BoardingHouseItem,
  CampusGalleryItem,
  CampusShowcaseItem,
  CloudinaryConfig,
  CoreValueItem,
  DepartmentContact,
  ExternalPortalLink,
  FeeStructureRow,
  GalleryCategory,
  HeroSlide,
  LeadershipMember,
  MediaPreset,
  MediaPresetKey,
  NewsCategory,
  PageRoute,
  PageSEOConfig,
  SchoolAnnouncement,
  SchoolEvent,
  SchoolHistory,
  SchoolNewsPost,
  SchoolPartner,
  SchoolProfile,
  StudentSocietyItem,
  SubjectTeacher,
  TermDateItem,
  TestimonialItem,
  TimetableSlot,
} from '../types/school';

export const SCHOOL_LOGO_PATH = '/assets/aistudio/school_logo_7fa854e5.jpg';
export const CAMPUS_GPS_PLUS_CODE = '7QWH+QH, Olooloitikosh';
export const CAMPUS_MAPS_SEARCH_URL =
  'https://www.google.com/maps/search/?api=1&query=7QWH%2BQH%2C+Olooloitikosh%2C+Kenya';
export const PRIVACY_POLICY_VERSION = '2026-12';
export const PRIVACY_EFFECTIVE_DATE = '12 December 2026';

export const SCHOOL_PROFILE: SchoolProfile = {
  name: 'Inkiito Manoh Senior School',
  shortName: 'Inkiito Manoh',
  category: 'C3 Subcounty Mixed Boarding School',
  curriculum: 'CBE Senior School (Grades 10–12)',
  motto: 'From Here I Arise',
  mottoLocal: 'Inyuat',
  mottoDisplay: 'From Here I Arise - Inyuat',
  mission:
    'To provide a conducive environment for effective learning, teaching and character molding.',
  vision: 'To be a model and center of excellence in Kenya and beyond.',
  welcomeTitle: 'Raising Disciplined Thinkers & Stewards of Tomorrow',
  welcomeAuthor: 'Dr. Samuel ole Nkaissery',
  welcomeRole: 'Chief Principal · Inkiito Manoh Senior School',
  welcomeParagraphs: [
    'Welcome to Inkiito Manoh Senior School in Kajiado West. Since the landmark completion of our foundational campus on September 4, 2018, our school has grown into a structured mixed boarding community anchored by disciplined scholarship and genuine pastoral care.',
    'Under Kenya’s Competency-Based Education (CBE) framework, we prepare Grade 10–12 learners across STEM, Social Sciences, and Arts & Sports Science. Every learner is mentored not only toward university and TVET transition, but toward integrity, service, and enduring confidence.',
  ],
  established: '2018',
  milestoneDate: 'September 4, 2018',
  location: 'Kajiado West, Kajiado County, Kenya',
  postalAddress: 'P.O. Box 418 – 01100, Kajiado, Kenya',
  phone: '+254 712 480 920',
  whatsappNumber: '+254712480920',
  whatsappUrl:
    'https://wa.me/254712480920?text=Hello%20Inkiito%20Manoh%20Senior%20School%2C%20I%20would%20like%20to%20inquire%20about%20admissions%20and%20school%20information.',
  admissionsEmail: 'admissions@inkiitomanoh.sc.ke',
  generalEmail: 'info@inkiitomanoh.sc.ke',
  officeHours: 'Monday – Friday, 8:00 AM – 4:30 PM EAT',
  intakeLabel: '2027 Grade 10 Placement & Reporting',
  directionsSummary:
    'Located in Olooloitikosh, Kajiado West Subcounty (GPS Plus Code: 7QWH+QH, Olooloitikosh), off the Magadi–Kiserian / Kisaju corridor and accessible via Kiserian Town and Ongata Rongai.',
  mapsUrl: CAMPUS_MAPS_SEARCH_URL,
  joiningChecklist: [
    'Official Ministry of Education Grade 10 placement notification / joining letter',
    'Official KJSEA result slip or recent terminal school academic transcript',
    'Photocopy of learner’s Birth Certificate with Ministry NEMIS UPI reference',
    'Two recent colour passport photographs and parent/guardian National ID copy',
    'Signed Medical Declaration & immunisation record for campus infirmary clearance',
    'Transfer clearance letter from previous institution (for Grade 11/continuing transfers)',
    'Full school uniform, boarding bedding, and official school Paybill/bank fee deposit slip',
  ],
  metrics: [
    { label: 'University & TVET Transition', value: '91.4%', detail: 'Class of 2025 Cohort' },
    { label: 'CBE Pathways Offered', value: '3 Pathways', detail: '11 Subject Combinations' },
    { label: 'Residential Dormitories', value: '3 Dorms', detail: 'Isavo · Mara · Amboseli' },
    { label: 'Foundational Milestone', value: '2018', detail: 'Kajiado West, Kenya' },
  ],
  socialLinks: {
    facebook: 'https://www.facebook.com/inkiitomanohseniorschool',
    instagram: 'https://www.instagram.com/inkiitomanohseniorschool',
    x: 'https://x.com/inkiitomanoh',
    youtube: 'https://www.youtube.com/@inkiitomanohseniorschool',
  },
};

// Backwards-compatible alias for legacy component references
export const SCHOOL_INFO = SCHOOL_PROFILE;

export const SCHOOL_HISTORY: SchoolHistory = {
  milestoneDate: 'September 4, 2018',
  category: 'C3 Subcounty Mixed Boarding School',
  subcounty: 'Kajiado West',
  keyLeader: 'Hon. Sunkuyia',
  paragraphs: [
    'On September 4, 2018, students, parents, and local leaders led by Hon. Sunkuyia gathered on campus to mark the completion of our foundational classroom and boarding facilities—inaugurating a new chapter for secondary education in the subcounty.',
    'What began with core academic blocks has grown into a structured mixed boarding senior school featuring wet science laboratories, an ICT studio, three residential dormitories (Isavo, Mara, and Amboseli), and competitive athletics and cultural programmes.',
  ],
  imageAlt: 'Inkiito Manoh Senior School academic and administration block',
  imageCaption: 'Main academic courtyard and stone classroom complex',
};

export const CORE_VALUES: CoreValueItem[] = [
  { index: '01', name: 'Team Work' },
  { index: '02', name: 'Discipline' },
  { index: '03', name: 'Hard Work' },
  { index: '04', name: 'Efficiency' },
  { index: '05', name: 'Integrity' },
  { index: '06', name: 'Fear of God' },
  { index: '07', name: 'Commitment' },
];

export const TERM_DATES: TermDateItem[] = [
  {
    id: 'term-1-2027',
    term: 'Term 1 · 2027',
    openingDate: 'Tue, 5 January 2027',
    halfTermBreak: '19 Feb – 28 Feb 2027 (9 days)',
    closingDate: 'Fri, 9 April 2027',
    duration: '14 Weeks',
    holidayBreak: 'April Holiday: 10 Apr – 2 May 2027 (3 Weeks)',
    notes:
      'Ministry of Education calendar begins 4 Jan 2027; Inkiito Manoh Senior School opens on Tuesday, 5 January 2027. April Holiday runs 10 April – 2 May 2027 (3 weeks).',
  },
  {
    id: 'term-2-2027',
    term: 'Term 2 · 2027',
    openingDate: 'Mon, 3 May 2027',
    halfTermBreak: '9 Jun – 20 Jun 2027 (11 days)',
    closingDate: 'Fri, 30 July 2027',
    duration: '13 Weeks',
    holidayBreak: 'August Holiday: 31 Jul – 29 Aug 2027 (4 Weeks)',
    notes:
      'Ministry 13-week term including KSSSA ball games and Parent Visiting Day. August Holiday runs 31 July – 29 August 2027 (4 weeks).',
  },
  {
    id: 'term-3-2027',
    term: 'Term 3 · 2027',
    openingDate: 'Mon, 30 August 2027',
    halfTermBreak: 'No Half-Term Break',
    closingDate: 'Fri, 5 November 2027',
    duration: '10 Weeks',
    holidayBreak: 'December Holiday: 8 Nov 2027 – 3 Jan 2028 (8 Weeks)',
    notes:
      'Ministry 10-week term. KPSEA / KILEA / KJSEA / KPLEA (KNEC Assessments): 1 – 5 November 2027 (5 days). December Holiday runs 8 November 2027 – 3 January 2028 (8 weeks).',
  },
];

export const PAGE_SEO: Record<PageRoute, PageSEOConfig> = {
  home: {
    title: 'Inkiito Manoh Senior School | From Here I Arise – Kenya',
    description:
      'Inkiito Manoh Senior School is a C3 Subcounty Mixed Boarding School in Kajiado West, Kenya offering CBE pathways in STEM, Social Sciences, and Arts & Sports.',
    path: '/',
  },
  about: {
    title: 'About Us, History, Mission & Values | Inkiito Manoh Senior School',
    description:
      'Explore the history from September 4, 2018, Mission, Vision, Motto ("From Here I Arise - Inyuat"), and Core Values of Inkiito Manoh Senior School, a C3 Subcounty Mixed Boarding School in Kajiado West.',
    path: '/about',
  },
  academics: {
    title: 'Academic Pathways & Term Calendar | Inkiito Manoh Senior School',
    description:
      'Explore Kenya CBE Senior School pathways at Inkiito Manoh: STEM, Social Sciences, and Arts & Sports Science alongside term dates and daily schedule.',
    path: '/academics',
  },
  events: {
    title: 'Student Achievements & Events | Inkiito Manoh Senior School',
    description:
      'Celebrate national KSEF STEM finalists, regional sports champions, and upcoming cultural and academic events at Inkiito Manoh Senior School.',
    path: '/events',
  },
  admissions: {
    title: 'Grade 10 Selection, Revision, Placement & Fees | Inkiito Manoh',
    description:
      'Choose Inkiito Manoh Senior School during Grade 10 selection or KEMIS revision, and review Ministry placement, Term 1 reporting dates, boarding fees, and transfer guidelines.',
    path: '/admissions',
  },
  news: {
    title: 'Education News, KJSEA & Campus Stories | Inkiito Manoh',
    description:
      'Latest Kenya education news, KJSEA results and Grade 10 Senior School selection guides, CBE updates, and Inkiito Manoh Senior School stories.',
    path: '/news',
  },
  'campus-life': {
    title: 'Campus Life, Labs & Mixed Boarding | Inkiito Manoh Senior School',
    description:
      'Explore Inkiito Manoh Senior School facilities, chemistry and ICT labs, athletics grounds, and mixed boarding houses in Kajiado West.',
    path: '/campus-life',
  },
  gallery: {
    title: 'Photo Gallery | Inkiito Manoh Senior School Kenya',
    description:
      'Browse campus photographs of Inkiito Manoh Senior School facilities, student science and ICT labs, sports pitches, and cultural events.',
    path: '/gallery',
  },
  announcements: {
    title: 'Official Notices, Adverts & Bulletins | Inkiito Manoh Senior School',
    description:
      'View official school announcements, admissions adverts, tender notices, and parent bulletins for Inkiito Manoh Senior School.',
    path: '/announcements',
  },
  contact: {
    title: 'Contact & Directions | Inkiito Manoh Senior School Kenya',
    description:
      'Reach the Principal, Admissions Registrar, or Bursar at Inkiito Manoh Senior School in Kajiado West via our online inquiry form or direct lines.',
    path: '/contact',
  },
  privacy: {
    title: 'Privacy & Data Protection Policy | Inkiito Manoh Senior School',
    description:
      'How Inkiito Manoh Senior School collects, safeguards, and processes parent, learner, and visitor information under Kenya Data Protection Act, 2019.',
    path: '/privacy',
  },
  cookies: {
    title: 'Cookie & Storage Notice | Inkiito Manoh Senior School',
    description:
      'Review and manage cookie, browser storage, and consent preferences on the official Inkiito Manoh Senior School website.',
    path: '/cookies',
  },
  terms: {
    title: 'Website Terms of Use & Disclaimers | Inkiito Manoh',
    description:
      'Official website terms of use, Ministry of Education Grade 10 placement notice, and verified fee payment channels for Inkiito Manoh Senior School.',
    path: '/terms',
  },
  admin: {
    title: 'Admin Content & SEO CMS | Inkiito Manoh Senior School',
    description:
      'Manage live website content, edit school details, publish news articles, and respond to admissions inquiries for Inkiito Manoh Senior School.',
    path: '/admin',
  },
};

export const CAMPUS_GALLERY_PHOTO = campusHeroImg;
export const STEM_PHOTO = stemHeroImg;
export const CULTURAL_PHOTO = culturalHeroImg;
export const ATHLETICS_PHOTO = athleticsHeroImg;

export const MEDIA_PRESETS: Record<MediaPresetKey, MediaPreset> = {
  stem: {
    key: 'stem',
    label: 'STEM Innovation & KSEF Lab',
    image: stemHeroImg,
    defaultAlt:
      'Inkiito Manoh Senior School students in navy and maroon blazers presenting a solar engineering project',
  },
  cultural: {
    key: 'cultural',
    label: 'Cultural Day & Choral Verse',
    image: culturalHeroImg,
    defaultAlt:
      'Students performing choral songs in traditional beadwork and navy uniforms on the school quadrangle',
  },
  athletics: {
    key: 'athletics',
    label: 'Varsity Football & Regional Trophy',
    image: athleticsHeroImg,
    defaultAlt:
      'Inkiito Manoh Senior School varsity squad celebrating with their regional championship trophy',
  },
  campus: {
    key: 'campus',
    label: 'Main Campus & Classroom Wings',
    image: campusHeroImg,
    defaultAlt:
      'Inkiito Manoh Senior School stone and maroon-roofed classroom blocks with landscaped walkways',
  },
  library: {
    key: 'library',
    label: 'Academic Library & Reading Hall',
    image: libraryGalleryImg,
    defaultAlt: 'Students studying quietly at oak tables inside the Inkiito Manoh academic library',
  },
  chemistry: {
    key: 'chemistry',
    label: 'Senior Chemistry Titration Lab',
    image: chemistryLabImg,
    defaultAlt: 'Students in lab coats and safety goggles performing titration practicals',
  },
  computer: {
    key: 'computer',
    label: 'ICT, Coding & Robotics Studio',
    image: computerLabImg,
    defaultAlt: 'Students collaborating at desktop computers and robotics kits in the ICT studio',
  },
  track: {
    key: 'track',
    label: '400m Athletics Track & Oval',
    image: trackAthleticsImg,
    defaultAlt: 'Senior school track athletes sprinting on the campus athletics oval',
  },
};

export function resolveNewsImage(post: SchoolNewsPost): string {
  if (post.customImage && post.customImage.trim().length > 0) {
    return post.customImage;
  }
  return MEDIA_PRESETS[post.imageKey]?.image ?? campusHeroImg;
}

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Student Life',
  'Staff Achievements',
  'KJSEA & Placement',
  'National Education & CBE',
  'Policy & Ministry Updates',
];

export const INITIAL_NEWS_POSTS: SchoolNewsPost[] = [
  {
    id: 'news-kjsea-2026-school-selection-guide',
    slug: 'kjsea-2026-results-grade-10-senior-school-selection-guide',
    title: 'KJSEA Results Released: Parent & Learner Guide to Grade 10 Senior School Selection',
    category: 'KJSEA & Placement',
    publishedDate: '9 Dec 2026',
    isoDate: '2026-12-09',
    readTime: '4 min read',
    author: 'Inkiito Manoh Admissions & Career Guidance Desk',
    authorRole: 'CBE Transition Advisory',
    sourceName: 'Ministry of Education & KNEC Guidelines',
    sourceUrl: 'https://www.education.go.ke',
    excerpt:
      'With the Kenya Junior School Education Assessment (KJSEA) results released and Grade 10 Senior School selection opening, here is how families can align learner pathways, cluster choices, and boarding preferences.',
    body: [
      'Following the release of the Kenya Junior School Education Assessment (KJSEA) results, Grade 9 learners, parents, and junior school heads are entering the Senior School selection and placement window for the 2027 academic year.',
      'Under Kenya’s Competency-Based Education (CBE) transition, Senior School placement considers a learner’s assessed strengths, career interests, and preferred learning pathway across three core pillars: STEM (Science, Technology, Engineering & Mathematics), Social Sciences, and Arts & Sports Science.',
      'Before locking in school choices, families are encouraged to review the learner’s Grade 7–9 continuous assessment profile alongside KJSEA performance bands, verify whether a target institution is accredited for their chosen pathway, and confirm boarding accommodation and regional proximity.',
      'As a C3 Subcounty Mixed Boarding Senior School in Kajiado West, Inkiito Manoh Senior School offers all three CBE pathways within an accredited residential campus—guiding incoming Grade 10 learners from placement through orientation and subject selection.',
    ],
    imageKey: 'campus',
    imageAlt:
      'Inkiito Manoh Senior School academic complex welcoming incoming Grade 10 Senior School learners after KJSEA',
    seoKeywords:
      'KJSEA results 2026, Senior School selection Kenya, Grade 10 CBE placement, Inkiito Manoh Senior School, Kajiado West boarding school',
    featured: true,
  },
  {
    id: 'news-cbe-senior-school-pathways-update',
    slug: 'cbe-senior-school-pathways-stem-social-sciences-arts-guide',
    title: 'Understanding CBE Senior School Pathways Before Submitting Grade 10 Choices',
    category: 'National Education & CBE',
    publishedDate: '4 Dec 2026',
    isoDate: '2026-12-04',
    readTime: '4 min read',
    author: 'Mrs. Grace Wambui Kariuki',
    authorRole: 'Deputy Principal, Academics',
    sourceName: 'Kenya Institute of Curriculum Development (KICD)',
    sourceUrl: 'https://kicd.ac.ke',
    excerpt:
      'A clear breakdown of Kenya’s three Senior School pathways—STEM, Social Sciences, and Arts & Sports Science—to help KJSEA candidates make informed subject combinations.',
    body: [
      'Choosing a Senior School track is one of the most consequential academic milestones for Kenyan families under the Competency-Based Education (CBE) framework.',
      'In the STEM pathway, learners pursue Pure Sciences, Applied Sciences, or Technical & Engineering subjects preparing for medicine, engineering, agronomy, software development, and laboratory technology.',
      'The Social Sciences pathway develops analytical, linguistic, legal, and civic foundations through Humanities, Languages & Literature, and Business Studies, while Arts & Sports Science nurtures Visual Arts, Performing Arts, and Sports Science alongside core academic literacy.',
      'Our Admissions & Career Guidance Desk remains open throughout the Senior School selection period to advise parents and Junior School teachers on pathway suitability and Grade 10 subject combinations.',
    ],
    imageKey: 'library',
    imageAlt:
      'Kenyan senior school learners reviewing CBE pathway resources in the academic library',
    seoKeywords:
      'CBE Senior School pathways, STEM Social Sciences Arts Kenya, KJSEA school selection, Grade 10 Kenya curriculum',
    featured: false,
  },
  {
    id: 'news-drip-irrigation-pilot',
    title: 'Grade 11 Robotics & Agriculture Clubs Launch Solar Drip-Irrigation Pilot on Campus',
    category: 'Student Life',
    publishedDate: '12 Nov 2026',
    isoDate: '2026-11-12',
    readTime: '4 min read',
    author: 'Mr. Josephat Kipkemoi',
    authorRole: 'Agriculture & STEM Club Patron',
    excerpt:
      'Working across applied biology and computing labs, 18 senior learners built a moisture-sensing irrigation system serving our school kitchen garden during dry Kajiado months.',
    body: [
      'Over the past six weeks, learners from our Applied Sciences track and Robotics Club joined forces to address a familiar challenge across Kajiado County: maintaining reliable vegetable harvests when seasonal rains arrive late.',
      'Guided by our Physics and Agriculture departments, the student team installed low-voltage soil moisture sensors connected to a solar-charged pump and gravity-fed drip lines across the quarter-acre demonstration plot behind the Science Wing.',
      'Early measurements show a 42% reduction in daily water draw compared with manual watering, while kale, spinach, and indigenous amaranth yields supplied the school dining hall twice this month.',
      'The project now doubles as a living classroom for Grade 10 learners entering the STEM pathway in 2027, demonstrating how classroom science translates directly into practical community resilience.',
    ],
    imageKey: 'stem',
    imageAlt:
      'Inkiito Manoh Senior School students presenting a solar-powered water engineering project in the laboratory',
    seoKeywords: 'Kajiado STEM school, Kenyan CBE Applied Sciences, student robotics Kenya',
    featured: true,
  },
  {
    id: 'news-cbe-curriculum-panel',
    title:
      'Deputy Principal Grace Kariuki Appointed to Rift Valley CBE Senior School Curriculum Panel',
    category: 'Staff Achievements',
    publishedDate: '8 Nov 2026',
    isoDate: '2026-11-08',
    readTime: '3 min read',
    author: 'Inkiito Manoh Editorial Desk',
    authorRole: 'School Communications',
    excerpt:
      'Mrs. Grace Wambui Kariuki has been named to the regional advisory panel reviewing laboratory assessment rubrics for Grades 10 through 12.',
    body: [
      'We are proud to announce that Mrs. Grace Wambui Kariuki, our Deputy Principal for Academics, has been appointed to the Rift Valley Regional CBE Senior School Curriculum Implementation Panel.',
      'Drawing on over fifteen years of Chemistry and Mathematics leadership, Mrs. Kariuki will collaborate with county directors and national examiners to refine practical assessment standards across STEM and Applied Sciences.',
      'At Inkiito Manoh Senior School, her leadership has already transformed continuous assessment portfolios, raising student university transition rates to 91.4% in the most recent national cohort.',
      'The Board of Management congratulates Mrs. Kariuki on representing Kajiado County educators at the regional policy table.',
    ],
    imageKey: 'campus',
    imageAlt: 'Inkiito Manoh Senior School main academic administration block and landscaped walkways',
    seoKeywords: 'CBE Senior School Kenya, Kajiado academic leadership, Inkiito Manoh staff',
    featured: false,
  },
  {
    id: 'news-prefects-leadership-camp',
    title: 'Inside House Prefects Leadership Camp: Preparing 2027 Student Council Stewards',
    category: 'Student Life',
    publishedDate: '2 Nov 2026',
    isoDate: '2026-11-02',
    readTime: '5 min read',
    author: 'Mr. Daniel Kiprono Mutai',
    authorRole: 'Deputy Principal, Administration & Boarding',
    excerpt:
      'Thirty-two newly elected dormitory captains from Isavo, Mara, and Amboseli Dormitories completed a three-day seminar on peer mediation and service leadership.',
    body: [
      'Student governance is central to daily life at Inkiito Manoh Senior School. Following democratic house elections held in October, thirty-two incoming prefects and club captains gathered for our annual Student Leadership Camp.',
      'Sessions focused on conflict resolution, peer mentorship for incoming Grade 10 learners, dining hall stewardship, and balancing co-curricular leadership with evening study discipline.',
      'Alumni speakers from the Class of 2021 returned to lead evening fireside conversations on living our motto, From Here I Arise (Inyuat), through empathy and accountability rather than authority alone.',
      'The 2027 Student Council will officially take oath during the Cultural Day assembly on 28 November 2026.',
    ],
    imageKey: 'cultural',
    imageAlt:
      'Inkiito Manoh Senior School students gathered on the campus quadrangle during a community event',
    seoKeywords: 'Kenyan boarding school life, student prefects leadership, Inkiito Manoh houses',
    featured: false,
  },
  {
    id: 'news-stem-staff-citation',
    title: 'Science & Mathematics Faculty Receives Kajiado County STEM Mentorship Citation',
    category: 'Staff Achievements',
    publishedDate: '24 Oct 2026',
    isoDate: '2026-10-24',
    readTime: '3 min read',
    author: 'Dr. Samuel ole Nkaissery',
    authorRole: 'Chief Principal',
    excerpt:
      'Our seven-member Science and Mathematics department was recognised for coaching three consecutive regional KSEF finalists and hosting free Saturday clinics for neighbouring junior schools.',
    body: [
      'During the 2026 Kajiado County Education Excellence Awards, the Inkiito Manoh Senior School Science and Mathematics faculty received the County STEM Mentorship Citation.',
      'Beyond guiding our own learners to the Kenya Science and Engineering Fair national stage, our teachers voluntarily host monthly Saturday laboratory clinics for Grade 8 and Grade 9 pupils from six nearby junior schools.',
      'These outreach sessions give younger learners their first hands-on experience with microscopes, titration apparatus, and introductory solar circuits.',
      "This recognition reflects our staff's enduring commitment to lifting educational standards across the entire Kajiado community.",
    ],
    imageKey: 'athletics',
    imageAlt:
      'Inkiito Manoh Senior School staff and student teams celebrating institutional excellence on the school grounds',
    seoKeywords: 'KSEF finalists Kenya, Kajiado County science teachers, STEM mentorship',
    featured: false,
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-stem-ksef',
    kind: 'achievement',
    kicker: 'Student Achievement · National KSEF Finals 2026',
    dateOrYear: '2026 National Finalists',
    title: 'Solar Water Filtration Project Advances to KSEF Nationals',
    summary:
      'Three Grade 11 innovators engineered a low-cost solar-powered water purification unit serving arid pastoral communities, earning Top 3 Regional Honours in Environmental Engineering.',
    metricOrVenue: '98.4% Turbidity Reduction · Nairobi Nationals',
    image: stemHeroImg,
    imageAlt:
      'Inkiito Manoh Senior School students in navy and maroon blazers presenting their solar water filtration engineering project',
    ctaLabel: 'View Achievements',
    targetRoute: 'events',
    tabLabel: '01 · KSEF STEM Finals',
  },
  {
    id: 'slide-cultural-day',
    kind: 'event',
    kicker: 'Upcoming School Event · 28 November 2026',
    dateOrYear: '28 Nov 2026 · 9:00 AM',
    title: 'Annual Cultural Day & Inter-House Heritage Festival',
    summary:
      'Join learners, parents, and community elders on the Main Quadrangle as we celebrate Maasai heritage ("Inyuat"), choral verse, beadwork exhibitions, and contemporary drama.',
    metricOrVenue: 'Main Quadrangle · Open to Parents & Alumni',
    image: culturalHeroImg,
    imageAlt:
      'Students performing choral songs in traditional beadwork and navy uniforms on the Inkiito Manoh Senior School quadrangle',
    ctaLabel: 'RSVP for Event',
    targetRoute: 'events',
    tabLabel: '02 · Cultural Day Nov 28',
  },
  {
    id: 'slide-athletics-champions',
    kind: 'achievement',
    kicker: 'Student Achievement · KSSSA Regional Champions 2026',
    dateOrYear: '2026 Regional Title',
    title: 'Senior Football & Track Squads Claim Rift Valley Trophy',
    summary:
      'Unbeaten through six regional knockout fixtures, our varsity squad and 1500m medley relay athletes secured gold medals and national tournament qualification.',
    metricOrVenue: '14 Gold & Silver Medals · KSSSA Regionals',
    image: athleticsHeroImg,
    imageAlt:
      'Inkiito Manoh Senior School football and athletics team celebrating with their championship trophy on the school pitch',
    ctaLabel: 'Explore Academics & Sports',
    targetRoute: 'academics',
    tabLabel: '03 · Sports Champions',
  },
  {
    id: 'slide-grade10-reporting',
    kind: 'event',
    kicker: 'Ministry Placement & Term 1 Reporting · January 2027',
    dateOrYear: 'Expected Jan 2027',
    title: '2027 Grade 10 Placement, Boarding & CBE Pathways',
    summary:
      'Learners placed at Inkiito Manoh Senior School by the Ministry of Education pursue STEM, Social Sciences, or Arts & Sports Science across our Kajiado West mixed boarding campus.',
    metricOrVenue: 'Kajiado West · C3 Mixed Boarding',
    image: campusHeroImg,
    imageAlt:
      'Inkiito Manoh Senior School stone and maroon-roofed classroom blocks with students walking across landscaped pathways',
    ctaLabel: 'Placement & Fee Guide',
    targetRoute: 'admissions',
    tabLabel: '04 · Grade 10 Guide',
  },
];

export const ACADEMIC_PATHWAYS: AcademicPathway[] = [
  {
    id: 'stem',
    index: '01',
    name: 'Science, Technology, Engineering & Mathematics',
    shortTitle: 'STEM Pathway',
    description:
      'Offers three official Senior School combinations across Pure Sciences (ST1048), Applied Sciences (ST2086), and Technical Studies (ST3006), paired with compulsory Core and Support subjects.',
    tracks: [
      'Pure Sciences (ST1048)',
      'Applied Sciences (ST2086)',
      'Technical Studies (ST3006)',
    ],
    coreSubjects: [
      'Biology · Chemistry · Physics (ST1048)',
      'Agriculture · Chemistry · Home Science (ST2086)',
      'Computer Studies · Electricity · Geography (ST3006)',
    ],
    combinations: [
      {
        code: 'ST1048',
        track: 'Pure Sciences',
        subjects: ['Biology', 'Chemistry', 'Physics'],
      },
      {
        code: 'ST2086',
        track: 'Applied Sciences',
        subjects: ['Agriculture', 'Chemistry', 'Home Science'],
      },
      {
        code: 'ST3006',
        track: 'Technical Studies',
        subjects: ['Computer Studies', 'Electricity', 'Geography'],
      },
    ],
    careerDirections: [
      'Medicine, Pharmacy & Health Sciences',
      'Electrical, Civil & Energy Engineering',
      'Computer Science & Information Technology',
      'Agriculture, Home Science & Environmental Studies',
    ],
    highlightMetric: '3 Official Combinations · Pure, Applied & Technical',
  },
  {
    id: 'social-sciences',
    index: '02',
    name: 'Social Sciences',
    shortTitle: 'Social Sciences',
    description:
      'Offers six official Senior School combinations spanning Humanities & Business Studies (SS2019, SS2025, SS2035, SS2073) and Languages & Literature (SS1080, SS1081), paired with compulsory Core and Support subjects.',
    tracks: [
      'Humanities & Business Studies (SS2019–SS2073)',
      'Languages & Literature (SS1080–SS1081)',
    ],
    coreSubjects: [
      'Business Studies & Geography',
      'History & Citizenship',
      'Christian Religious Education (CRE)',
      'Fasihi ya Kiswahili & Literature in English',
    ],
    combinations: [
      {
        code: 'SS2025',
        track: 'Humanities & Business Studies',
        subjects: ['Business Studies', 'Geography', 'History & Citizenship'],
      },
      {
        code: 'SS2035',
        track: 'Humanities & Business Studies',
        subjects: ['Christian Religious Education', 'Fasihi ya Kiswahili', 'Geography'],
      },
      {
        code: 'SS2073',
        track: 'Humanities & Business Studies',
        subjects: ['Business Studies', 'Fasihi ya Kiswahili', 'Geography'],
      },
      {
        code: 'SS2019',
        track: 'Humanities & Business Studies',
        subjects: ['Christian Religious Education', 'Geography', 'History & Citizenship'],
      },
      {
        code: 'SS1080',
        track: 'Languages & Literature',
        subjects: ['Business Studies', 'Fasihi ya Kiswahili', 'Literature in English'],
      },
      {
        code: 'SS1081',
        track: 'Languages & Literature',
        subjects: ['Fasihi ya Kiswahili', 'History & Citizenship', 'Literature in English'],
      },
    ],
    careerDirections: [
      'Law, Governance & Public Policy',
      'Business, Economics & Accountancy',
      'Journalism, Literature & Kiswahili Studies',
      'Education, Social Work & Diplomacy',
    ],
    highlightMetric: '6 Official Combinations · Humanities, Business & Languages',
  },
  {
    id: 'arts-sports',
    index: '03',
    name: 'Arts & Sports Science',
    shortTitle: 'Arts & Sports Science',
    description:
      'Offers two official Sports track combinations—AS2038 (with Theatre & Film) and AS2044 (with Fine Arts)—alongside General Science, Sports & Recreation, and compulsory Core and Support subjects.',
    tracks: [
      'Sports (AS2038 · AS2044)',
    ],
    coreSubjects: [
      'General Science · Sports & Recreation · Theatre & Film (AS2038)',
      'Fine Arts · General Science · Sports & Recreation (AS2044)',
    ],
    combinations: [
      {
        code: 'AS2038',
        track: 'Sports',
        subjects: ['General Science', 'Sports & Recreation', 'Theatre & Film'],
      },
      {
        code: 'AS2044',
        track: 'Sports',
        subjects: ['Fine Arts', 'General Science', 'Sports & Recreation'],
      },
    ],
    careerDirections: [
      'Sports Management, Coaching & Recreation',
      'Theatre, Film & Media Production',
      'Fine Arts, Design & Visual Communication',
      'Physical Education & Allied Health',
    ],
    highlightMetric: '2 Official Combinations · Sports Track',
  },
];

export interface WeeklyCurriculumSubjectRow {
  subject: string;
  lessonsPerWeek: number;
  notes: string;
}

export interface WeeklyCurriculumCategory {
  id: 'core' | 'electives' | 'support';
  index: string;
  title: string;
  totalLessons: number;
  summary: string;
  items: WeeklyCurriculumSubjectRow[];
}

export const SENIOR_SCHOOL_TIMETABLE_SUMMARY = {
  lessonsPerWeek: 40,
  lessonsPerDay: 8,
  lessonDurationMinutes: 40,
  reportingWindow: '8:00 AM – 8:20 AM',
  instructionWindow: '8:20 AM – 3:20 PM',
  instructionNote: '8 lessons of 40 minutes each (may extend to 3:30 PM per MoE directives)',
  breaksSummary: 'Health breaks after every 2 lessons: 10-min first break, 30-min second break, and 1-hr lunch',
  coCurricularWindow: 'After 3:20 PM: Non-formal & co-curricular programmes',
};

export const SENIOR_SCHOOL_WEEKLY_CURRICULUM: WeeklyCurriculumCategory[] = [
  {
    id: 'core',
    index: '01',
    title: 'Core Subjects',
    totalLessons: 18,
    summary: 'Compulsory national foundation taken by every Grade 10–12 learner across all pathways.',
    items: [
      {
        subject: 'English',
        lessonsPerWeek: 5,
        notes: 'Academic communication, grammar, and comprehension',
      },
      {
        subject: 'Kiswahili / Kenyan Sign Language (KSL)',
        lessonsPerWeek: 5,
        notes: 'National language mastery and inclusive KSL fluency',
      },
      {
        subject: 'Core / Essential Mathematics',
        lessonsPerWeek: 5,
        notes: 'Quantitative reasoning aligned to the learner’s pathway',
      },
      {
        subject: 'Community Service Learning (CSL)',
        lessonsPerWeek: 3,
        notes: 'Applied civic projects, citizenship, and community impact',
      },
    ],
  },
  {
    id: 'electives',
    index: '02',
    title: 'Elective Subjects',
    totalLessons: 15,
    summary: 'Three chosen pathway specialization subjects allocated five lessons each per week.',
    items: [
      {
        subject: 'Chosen Pathway Elective 1',
        lessonsPerWeek: 5,
        notes: 'Primary specialization within STEM, Social Sciences, or Arts & Sports',
      },
      {
        subject: 'Chosen Pathway Elective 2',
        lessonsPerWeek: 5,
        notes: 'Complementary track subject for university & career preparation',
      },
      {
        subject: 'Chosen Pathway Elective 3',
        lessonsPerWeek: 5,
        notes: 'Third selected option completing the learner’s Senior School cluster',
      },
    ],
  },
  {
    id: 'support',
    index: '03',
    title: 'Support Subjects',
    totalLessons: 7,
    summary: 'Holistic physical wellness, digital fluency, values formation, and independent study.',
    items: [
      {
        subject: 'Physical Education (PE)',
        lessonsPerWeek: 3,
        notes: 'Fitness, conditioning, and structured movement practice',
      },
      {
        subject: 'Information & Communications Technology (ICT)',
        lessonsPerWeek: 2,
        notes: 'Digital productivity, coding literacy, and responsible computing',
      },
      {
        subject: 'Pastoral / Religious Instruction (PPI)',
        lessonsPerWeek: 1,
        notes: 'Values formation, spiritual guidance, and ethical reflection',
      },
      {
        subject: 'Learner Personal / Group Study',
        lessonsPerWeek: 1,
        notes: 'Guided research, portfolio curation, and peer revision',
      },
    ],
  },
];

export const ACADEMIC_DEPARTMENTS: AcademicDepartment[] = [
  {
    id: 'dept-sciences',
    name: 'Department of Sciences & Applied Agriculture',
    shortName: 'Sciences & Applied Studies',
    pathwayId: 'stem',
    pathwayLabel: 'STEM & Sports Science',
    hodName: 'Mr. Peter Kiptoo Korir',
    officeLocation: 'Science Complex · Preparation Room 01',
    summary:
      'Coordinates Pure Sciences (Biology, Chemistry, Physics), Applied Sciences (Agriculture, Home Science), and General Science across STEM and Arts & Sports Science combinations.',
    subjects: [
      'Biology',
      'Chemistry',
      'Physics',
      'Agriculture',
      'Home Science',
      'General Science',
    ],
  },
  {
    id: 'dept-mathematics-ict',
    name: 'Department of Mathematics & Technical Studies',
    shortName: 'Mathematics & Technical',
    pathwayId: 'stem',
    pathwayLabel: 'Core, STEM Technical & Support ICT',
    hodName: 'Ms. Purity Wanjiru Mwangi',
    officeLocation: 'Technology Pavilion · Lab 01',
    summary:
      'Delivers compulsory Core/Essential Mathematics and Support ICT across all Grade 10–12 classes alongside the Technical Studies electives Computer Studies and Electricity (ST3006).',
    subjects: [
      'Core / Essential Mathematics',
      'ICT (Support Subject)',
      'Computer Studies',
      'Electricity',
    ],
  },
  {
    id: 'dept-languages',
    name: 'Department of Languages & Literature',
    shortName: 'Languages & Literature',
    pathwayId: 'social-sciences',
    pathwayLabel: 'Core & Languages Track',
    hodName: 'Mr. Hassan Abdullahi Noor',
    officeLocation: 'North Academic Wing · Staffroom B',
    summary:
      'Delivers compulsory English and Kiswahili / Kenyan Sign Language (KSL) alongside Languages & Literature elective combinations in Literature in English and Fasihi ya Kiswahili.',
    subjects: [
      'English',
      'Kiswahili / Kenyan Sign Language (KSL)',
      'Literature in English',
      'Fasihi ya Kiswahili',
    ],
  },
  {
    id: 'dept-humanities',
    name: 'Department of Humanities, CSL & Business Studies',
    shortName: 'Humanities & Business',
    pathwayId: 'social-sciences',
    pathwayLabel: 'Core CSL & Social Sciences',
    hodName: 'Mrs. Esther Chebet Sang',
    officeLocation: 'Classroom Block B · Office 03',
    summary:
      'Leads compulsory Community Service Learning (CSL) and Pastoral / Religious Instruction (PPI) alongside Business Studies, Geography, History & Citizenship, and Christian Religious Education.',
    subjects: [
      'Community Service Learning (CSL)',
      'Business Studies',
      'Geography',
      'History & Citizenship',
      'Christian Religious Education',
      'Pastoral / Religious Instruction (PPI)',
    ],
  },
  {
    id: 'dept-arts-sports',
    name: 'Department of Creative Arts & Sports Science',
    shortName: 'Arts & Sports',
    pathwayId: 'arts-sports',
    pathwayLabel: 'Support PE & Sports Track',
    hodName: 'Ms. Beatrice Naserian Lekishon',
    officeLocation: 'Stadium & Cultural Pavilion',
    summary:
      'Coordinates compulsory Physical Education (PE) and Sports track combinations uniting Sports & Recreation, Theatre & Film (AS2038), and Fine Arts (AS2044).',
    subjects: [
      'Sports & Recreation',
      'Physical Education (PE)',
      'Theatre & Film',
      'Fine Arts',
    ],
  },
];

export const SUBJECT_TEACHERS: SubjectTeacher[] = [
  {
    id: 'tch-korir',
    name: 'Mr. Peter Kiptoo Korir',
    departmentId: 'dept-sciences',
    role: 'Head of Department · Chemistry & Physics',
    subjects: ['Chemistry', 'Physics'],
    qualifications: 'M.Sc Applied Chemistry · B.Ed (Science), Egerton University',
    responsibility: 'KSEF Science & Engineering Patron · Isavo Dormitory Mentor',
    isHod: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'tch-moraa',
    name: 'Mrs. Hellen Moraa Onsongo',
    departmentId: 'dept-sciences',
    role: 'Senior Subject Teacher · Biology, Agriculture & Home Science',
    subjects: ['Biology', 'Agriculture', 'Home Science'],
    qualifications: 'B.Ed (Science — Biology & Agriculture), University of Eldoret',
    responsibility: 'Applied Sciences Coordinator · Amboseli Dormitory',
    isHod: false,
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: 'tch-ole-tinka',
    name: 'Mr. Joshua ole Tinka',
    departmentId: 'dept-sciences',
    role: 'Subject Teacher · Physics, Chemistry & General Science',
    subjects: ['Physics', 'Chemistry', 'General Science'],
    qualifications: 'B.Ed (Science), Kenyatta University',
    responsibility: 'Laboratory Safety Coordinator · STEM & Sports Science Liaison',
    isHod: false,
    isVisible: true,
    displayOrder: 3,
  },
  {
    id: 'tch-mwangi',
    name: 'Ms. Purity Wanjiru Mwangi',
    departmentId: 'dept-mathematics-ict',
    role: 'Head of Department · Mathematics',
    subjects: ['Core / Essential Mathematics'],
    qualifications: 'M.Ed Mathematics Education · B.Ed (Science), Moi University',
    responsibility: 'Mathematics Coordinator · Isavo Dormitory Patron',
    isHod: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'tch-otieno',
    name: 'Mr. Kevin Ochieng Otieno',
    departmentId: 'dept-mathematics-ict',
    role: 'Subject Teacher · Computer Studies, Electricity & Support ICT',
    subjects: ['Computer Studies', 'Electricity', 'ICT (Support Subject)'],
    qualifications: 'B.Sc Computer Science · PGDE, Maseno University',
    responsibility: 'Technical Studies (ST3006) & ICT Lab Coordinator',
    isHod: false,
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: 'tch-noor',
    name: 'Mr. Hassan Abdullahi Noor',
    departmentId: 'dept-languages',
    role: 'Head of Department · English & Literature',
    subjects: ['English', 'Literature in English'],
    qualifications: 'M.A. Literature · B.Ed (Arts), University of Nairobi',
    responsibility: 'Journalism & Debate Society Patron · Editorial Desk',
    isHod: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'tch-nyambura',
    name: 'Mrs. Faith Nyambura Kamau',
    departmentId: 'dept-languages',
    role: 'Subject Teacher · Kiswahili / KSL & Fasihi ya Kiswahili',
    subjects: ['Kiswahili / Kenyan Sign Language (KSL)', 'Fasihi ya Kiswahili'],
    qualifications: 'B.Ed (Arts — Kiswahili & Literature), Kenyatta University',
    responsibility: 'Choral Verse & Kenya Drama Festival Coach · Mara Dormitory',
    isHod: false,
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: 'tch-sang',
    name: 'Mrs. Esther Chebet Sang',
    departmentId: 'dept-humanities',
    role: 'Head of Department · History & Citizenship, CRE & CSL',
    subjects: ['History & Citizenship', 'Christian Religious Education', 'Community Service Learning (CSL)'],
    qualifications: 'B.Ed (Arts — History & CRE), Moi University',
    responsibility: 'CSL & Guidance Committee Coordinator',
    isHod: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'tch-mutiso',
    name: 'Mr. Benson Mutiso Nzioka',
    departmentId: 'dept-humanities',
    role: 'Subject Teacher · Business Studies & Geography',
    subjects: ['Business Studies', 'Geography'],
    qualifications: 'B.Ed (Arts — Economics & Geography), South Eastern Kenya University',
    responsibility: 'Young Entrepreneurs Club Patron · Timetabling Committee',
    isHod: false,
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: 'tch-lekishon',
    name: 'Ms. Beatrice Naserian Lekishon',
    departmentId: 'dept-arts-sports',
    role: 'Head of Department · Sports & Recreation & Physical Education',
    subjects: ['Sports & Recreation', 'Physical Education (PE)'],
    qualifications: 'B.Sc Sports Science · KSSSA Certified Coach',
    responsibility: 'Dean of Co-Curriculars · Varsity Track & Football Lead',
    isHod: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'tch-mwendwa',
    name: 'Mr. Caleb Mwendwa Mutua',
    departmentId: 'dept-arts-sports',
    role: 'Subject Teacher · Fine Arts & Theatre & Film',
    subjects: ['Fine Arts', 'Theatre & Film', 'Sports & Recreation'],
    qualifications: 'B.Ed (Fine Art & Theatre Arts), Kenyatta University',
    responsibility: 'Arts & Sports Track Studio Coordinator',
    isHod: false,
    isVisible: true,
    displayOrder: 2,
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-ksef-2026',
    title: 'KSEF National Finals — Solar Water Filtration System',
    category: 'Academics & STEM',
    year: '2026',
    level: 'National Level · Top 10 Finalist',
    description:
      'Grade 11 learners Brian Ole Saitoti, Faith Naserian, and Mercy Wanjiku designed a multi-stage biosand and solar UV water purifier tailored for rural schools in Kajiado.',
    outcome: '3rd Place Regional Engineering · National Certificate of Merit',
    image: stemHeroImg,
    imageAlt: 'Students standing beside their solar-powered water purification apparatus',
  },
  {
    id: 'ach-ksssa-2026',
    title: 'KSSSA Regional Football & 1500m Athletics Gold',
    category: 'Sports & Athletics',
    year: '2026',
    level: 'Rift Valley Regional Champions',
    description:
      'Our Senior Boys Football XI lifted the regional trophy undefeated across 6 matches, while our middle-distance track squad captured 4 gold and 10 silver medals.',
    outcome: 'Qualified for KSSSA National Games · 14 Regional Medals',
    image: athleticsHeroImg,
    imageAlt: 'Senior school football squad lifting the regional championship trophy',
  },
  {
    id: 'ach-drama-2026',
    title: 'Kenya National Drama & Film Festival — Choral Verse Honours',
    category: 'Arts & Culture',
    year: '2026',
    level: 'National Gala Presentation',
    description:
      'The Inkiito Manoh Cultural Troupe earned Best Original Composition in Maa & Kiswahili Choral Verse for "Voices of the Savannah", highlighting climate stewardship.',
    outcome: 'Best Costuming & Cultural Authenticity Award',
    image: culturalHeroImg,
    imageAlt: 'Choral verse performers in traditional East African beadwork and navy uniforms',
  },
  {
    id: 'ach-kcse-2025',
    title: '91.4% Direct University & TVET STEM Transition Rate',
    category: 'Academics & STEM',
    year: '2025 Cohort',
    level: 'National Examinations',
    description:
      'Class of 2025 recorded a mean score improvement of +1.18 points over three years, with 42 candidates qualifying directly for competitive degree programmes.',
    outcome: 'Mean Grade B- (7.84 pts) · 100% Post-Secondary Placement',
  },
  {
    id: 'ach-debate-2026',
    title: 'Kajiado County Inter-School Parliamentary Debate Winners',
    category: 'Academics & STEM',
    year: '2026',
    level: 'County Champions',
    description:
      'Our Humanities & Civic Society defended motions on youth agri-tech financing and constitutional literacy against 28 participating secondary schools.',
    outcome: 'Best Speaker Trophy & County Shield Retained',
  },
  {
    id: 'ach-cross-country',
    title: 'East Africa Secondary School Cross-Country Trials Qualifier',
    category: 'Sports & Athletics',
    year: '2026',
    level: 'National Trials',
    description:
      'Two Grade 11 distance runners clocked personal bests under 14:40 (5000m) and 4:18 (1500m) during high-altitude trials on campus.',
    outcome: '2 Athletes Selected for Regional Athletics Camp',
  },
];

export const UPCOMING_EVENTS: SchoolEvent[] = [
  {
    id: 'evt-cultural-day',
    title: 'Annual Cultural Day & Inter-House Heritage Festival',
    category: 'Cultural',
    date: 'Saturday, 28 November 2026',
    isoDate: '2026-11-28',
    time: '9:00 AM – 4:30 PM',
    venue: 'Main Quadrangle & Amphitheatre',
    audience: 'Students, Parents, Alumni & Local Community',
    description:
      'A full-day celebration of Maa and Kenyan heritage featuring inter-house folk music, traditional attire showcases, choral verse, and student art exhibitions.',
    rsvpAvailable: true,
    allowedRsvpRoles: ['Parent / Guardian', 'Prospective Family', 'Alumni', 'Community Guest'],
    rsvpEligibilityNote:
      'Open to enrolled parents, alumni, prospective families, and local community guests.',
  },
  {
    id: 'evt-stem-symposium',
    title: 'Kajiado West Junior–Senior STEM & Innovation Clinic',
    category: 'Academic',
    date: 'Friday, 15 January 2027',
    isoDate: '2027-01-15',
    time: '9:30 AM – 2:00 PM',
    venue: 'Inkiito Science & Computing Complex',
    audience: 'Grade 9 & Grade 10 STEM Learners (with Parents/Teachers)',
    description:
      'Hands-on robotics, solar engineering, and environmental biology workshops hosted by our KSEF national finalist mentors and partner university lecturers.',
    rsvpAvailable: true,
    allowedRsvpRoles: ['Parent / Guardian', 'Prospective Family'],
    rsvpEligibilityNote:
      'Restricted exclusively to Grade 9 & Grade 10 STEM learners accompanied by a parent, guardian, or science teacher.',
  },
  {
    id: 'evt-academic-day',
    title: 'Term 1 Academic Clinics & Parents-Teachers Conference',
    category: 'Academic',
    date: 'Saturday, 13 February 2027',
    isoDate: '2027-02-13',
    time: '8:00 AM – 3:30 PM',
    venue: 'Senior Classroom Wings A & B',
    audience: 'Enrolled Parents & Guardians Only',
    description:
      'Individual learner progress reviews across continuous assessment portfolios, pathway subject selection check-ins, and university career advising.',
    rsvpAvailable: false,
    allowedRsvpRoles: ['Parent / Guardian'],
    rsvpEligibilityNote:
      'Strictly for enrolled Inkiito Manoh Senior School parents and legal guardians only.',
  },
  {
    id: 'evt-athletics-gala',
    title: 'Inter-House Athletics & Founders Cup Finals',
    category: 'Sports',
    date: 'Friday, 26 February 2027',
    isoDate: '2027-02-26',
    time: '10:00 AM – 5:00 PM',
    venue: 'Inkiito Manoh Stadium Pitch',
    audience: 'Entire School, Parents, Alumni & Visiting Schools',
    description:
      'Annual track, field, football, and netball finals competing for the Founders Shield across our three dormitories: Isavo, Mara, and Amboseli.',
    rsvpAvailable: true,
    allowedRsvpRoles: ['Parent / Guardian', 'Prospective Family', 'Alumni', 'Community Guest'],
    rsvpEligibilityNote:
      'Open to school parents, alumni, visiting school delegations, and community supporters.',
  },
];

export const STUDENT_SOCIETIES: StudentSocietyItem[] = [
  {
    id: 'society-ksef-robotics',
    name: 'KSEF Science & Robotics Club',
    schedule: 'Tuesdays & Thursdays · 4:00 PM',
    description:
      'Designs solar energy, water purification, and agri-tech prototypes for regional and national science fairs.',
  },
  {
    id: 'society-debate-mun',
    name: 'Parliamentary Debate & Model UN',
    schedule: 'Wednesdays · 4:00 PM',
    description:
      'Builds persuasive public speaking, constitutional literacy, and current-affairs analysis across English and Kiswahili.',
  },
  {
    id: 'society-cultural-choir',
    name: 'Inkiito Cultural Troupe & Choir',
    schedule: 'Fridays · 3:45 PM',
    description:
      'Preserves Maa folk songs, choral verse, and original theatre for the Kenya National Drama & Music Festivals.',
  },
  {
    id: 'society-athletics-academy',
    name: 'Athletics, Football & Netball Academy',
    schedule: 'Monday – Friday · 4:15 PM',
    description:
      'Structured coaching on our 400m track and varsity turf preparing teams for KSSSA county and regional championships.',
  },
];

export const LEADERSHIP_TEAM: LeadershipMember[] = [
  {
    id: 'lead-principal',
    name: 'Dr. Samuel ole Nkaissery',
    role: 'Chief Principal',
    department: 'Executive Leadership',
    credentials: 'PhD Educational Leadership · M.Ed · B.Ed (Science)',
    bio: 'Over 22 years leading Kenyan national and county secondary schools, spearheading Inkiito Manoh’s transition into a premier 3-pathway CBE Senior School.',
  },
  {
    id: 'lead-dp-academics',
    name: 'Mrs. Grace Wambui Kariuki',
    role: 'Deputy Principal, Academics',
    department: 'Curriculum & CBE Pathways',
    credentials: 'M.Ed Curriculum Studies · B.Ed (Mathematics & Chemistry)',
    bio: 'Oversees timetable architecture, continuous assessment portfolios, and university placement mentorship across Grades 10–12.',
  },
  {
    id: 'lead-dp-admin',
    name: 'Mr. Daniel Kiprono Mutai',
    role: 'Deputy Principal, Administration & Boarding',
    department: 'Student Welfare & Campus Life',
    credentials: 'M.A. Counselling Psychology · B.Ed (Arts)',
    bio: 'Leads pastoral care, residential house leadership, and student council governance ensuring a safe, orderly, and supportive boarding community.',
  },
  {
    id: 'lead-dean',
    name: 'Ms. Beatrice Naserian Lekishon',
    role: 'Dean of Student Affairs & Co-Curriculars',
    department: 'Sports, Culture & Clubs',
    credentials: 'B.Sc Sports Science · KSSSA Certified Coach',
    bio: 'Coordinates athletics, cultural festivals, community service learning, and alumni mentorship programmes across Kajiado County.',
  },
];

export const FEE_SCHEDULE: FeeStructureRow[] = [
  {
    id: 'fee-bes',
    votehead: '1. BES',
    term1Kes: '10,693',
    term2Kes: '6,476',
    term3Kes: '4,217',
    boardingKes: '21,385',
    notes: 'Boarding Equipment & Stores — student meals, kitchen operations, and boarding supplies.',
  },
  {
    id: 'fee-activity',
    votehead: '2. ACTIVITY',
    term1Kes: '125',
    term2Kes: '75',
    term3Kes: '50',
    boardingKes: '250',
    notes: 'Sports, athletics, KSSSA fixtures, music, drama, and co-curricular student activities.',
  },
  {
    id: 'fee-ewc',
    votehead: '3. EWC',
    term1Kes: '1,201',
    term2Kes: '721',
    term3Kes: '480',
    boardingKes: '2,402',
    notes: 'Electricity, Water & Conservancy across classrooms, laboratories, and dormitories.',
  },
  {
    id: 'fee-ltt',
    votehead: '4. LT&T',
    term1Kes: '1,779',
    term2Kes: '1,067',
    term3Kes: '711',
    boardingKes: '3,557',
    notes: 'Local Transport & Travelling for academic clinics, school errands, and official trips.',
  },
  {
    id: 'fee-rmi',
    votehead: '5. RMI',
    term1Kes: '1,000',
    term2Kes: '600',
    term3Kes: '400',
    boardingKes: '2,000',
    notes: 'Repairs, Maintenance & Improvement of classrooms, dormitories, and campus utilities.',
  },
  {
    id: 'fee-pe',
    votehead: '6. PE',
    term1Kes: '3,340',
    term2Kes: '2,004',
    term3Kes: '1,336',
    boardingKes: '6,680',
    notes: 'Personal Emoluments for BOM support staff, matrons, cooks, laboratory, and security team.',
  },
  {
    id: 'fee-admin',
    votehead: '7. ADMIN',
    term1Kes: '2,131',
    term2Kes: '1,278',
    term3Kes: '852',
    boardingKes: '4,261',
    notes: 'Administration costs, office stationery, and school operational support.',
  },
  {
    id: 'fee-total',
    votehead: 'GRAND TOTAL',
    term1Kes: '20,218',
    term2Kes: '12,260',
    term3Kes: '8,057',
    boardingKes: '40,535',
    notes: 'Official annual boarding fee (KES 40,535). Payable strictly via Equity Bank or M-Pesa Paybill 247247.',
  },
];

export const DAILY_TIMETABLE: TimetableSlot[] = [
  {
    id: 'slot-morning-prep',
    time: '06:00 – 07:45',
    activity: 'Morning Boarding Preps & Breakfast',
    details: 'Quiet supervised morning study for boarders followed by breakfast and campus inspection.',
  },
  {
    id: 'slot-reporting',
    time: '08:00 – 08:20',
    activity: 'Learner Reporting, Roll Call & Assembly',
    details: 'Mandatory 8:00 AM reporting, daily roll call, school assembly, and class or dormitory house meetings.',
  },
  {
    id: 'slot-lessons-1-2',
    time: '08:20 – 09:40',
    activity: 'Lessons 1 & 2 (Academic Instruction)',
    details: 'First two 40-minute lessons across Core, Pathway Elective, and Support subjects.',
  },
  {
    id: 'slot-break-1',
    time: '09:40 – 09:50',
    activity: 'First Health Break (10 Minutes)',
    details: 'Short health break after the first two 40-minute lessons.',
  },
  {
    id: 'slot-lessons-3-4',
    time: '09:50 – 11:10',
    activity: 'Lessons 3 & 4 (Academic Instruction)',
    details: 'Two 40-minute curriculum blocks including wet-lab practicals and ICT sessions.',
  },
  {
    id: 'slot-break-2',
    time: '11:10 – 11:40',
    activity: 'Second Health Break (30 Minutes)',
    details: 'Mid-morning 30-minute health break following Lessons 3 and 4.',
  },
  {
    id: 'slot-lessons-5-6',
    time: '11:40 – 13:00',
    activity: 'Lessons 5 & 6 (Academic Instruction)',
    details: 'Two 40-minute academic lessons preceding the midday lunch break.',
  },
  {
    id: 'slot-lunch',
    time: '13:00 – 14:00',
    activity: 'Midday Lunch Break (1 Hour)',
    details: 'One-hour lunch and health break served across the main school dining hall.',
  },
  {
    id: 'slot-lessons-7-8',
    time: '14:00 – 15:20',
    activity: 'Lessons 7 & 8 (Academic Instruction)',
    details: 'Final two 40-minute lessons completing the 8-lesson daily timetable (up to 3:30 PM per MoE directives).',
  },
  {
    id: 'slot-clubs',
    time: '15:20 – 17:30',
    activity: 'Non-Formal & Co-Curricular Programmes',
    details: 'Sports, athletics, KSEF science club, debate, choral verse, CSL outreach, and societies after 3:20 PM.',
  },
  {
    id: 'slot-evening-prep',
    time: '19:15 – 21:30',
    activity: 'Evening Boarding Prep & Lights Out',
    details: 'Structured quiet study and personal/group revision before dormitory roll call at 21:45.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-pareiyo',
    quote:
      'Before joining Inkiito Manoh, my daughter was uncertain whether to pursue engineering or environmental studies. Within two terms of hands-on laboratory mentorship and our KSEF project coaching, she gained the confidence to lead her regional finalist team.',
    author: 'Martha Nalangu Pareiyo',
    role: 'Parent Representative, Grade 11 STEM',
    context: 'Kajiado North · Parent since 2024',
  },
  {
    id: 'test-tipape',
    quote:
      'The discipline we learned—waking at dawn, balancing athletics training with mathematics prep, and living our motto Inyuat—prepared me seamlessly for civil engineering studies at the University of Nairobi.',
    author: 'Eng. Kelvin Tipape',
    role: 'Class of 2021 Alumnus',
    context: 'B.Sc Civil Engineering Graduate',
  },
  {
    id: 'test-kariuki',
    quote:
      'As teachers, we measure success not only by mean scores but by how every young person discovers their voice—whether defending a policy motion in debate or scoring the winning goal at regionals.',
    author: 'Mrs. Grace Wambui Kariuki',
    role: 'Deputy Principal, Academics',
    context: 'Inkiito Manoh Senior School',
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Campus Grounds & Architecture',
  'Academic Blocks & Classrooms',
  'Science & Chemistry Labs',
  'ICT, Coding & Robotics',
  'Library & Reading Rooms',
  'Student Life & Mentorship',
  'Boarding & Residential Houses',
  'Dining & Campus Welfare',
  'Sports, Football & Athletics',
  'Clubs, Debate & Model UN',
  'Music, Drama & Cultural Day',
  'Ceremonies & Graduation',
  'Agriculture & Environmental Care',
  'Student Leadership & Honours',
];

export const CAMPUS_SHOWCASE_ITEMS: CampusShowcaseItem[] = [
  {
    id: 'campus-library',
    title: 'Main Academic Library & Quiet Reading Room',
    category: 'School Facilities',
    location: 'North Academic Wing',
    caption:
      'Daylit timber and stone reading hall stocked with CBE reference texts, past papers, and silent evening prep desks.',
    description:
      'Open daily from 6:30 AM through supervised evening prep, our central library gives Grade 10–12 learners quiet individual study booths, curriculum textbooks across all three CBE pathways, and guided research tables.',
    image: libraryGalleryImg,
    imageAlt: 'Inkiito Manoh Senior School students studying quietly at oak tables in the main library',
  },
  {
    id: 'campus-chemistry-lab',
    title: 'Senior Chemistry & Analytical Titration Lab',
    category: 'Student Labs',
    location: 'Science Complex · Lab 02',
    caption:
      'Dedicated wet-bench workstations supporting practical Chemistry investigations, titration trials, and safety-certified science sessions.',
    description:
      'Equipped with fume extraction, digital balances, and individual titration burette stations, Lab 02 hosts weekly hands-on Chemistry practicals that train learners in careful observation and laboratory safety.',
    image: chemistryLabImg,
    imageAlt: 'Senior school students in white lab coats and safety goggles performing chemistry titration experiments',
  },
  {
    id: 'campus-computer-lab',
    title: 'ICT, Coding & Robotics Studio',
    category: 'Student Labs',
    location: 'Technology Pavilion',
    caption:
      '48-seat computing studio equipped for Python programming, microcontroller prototyping, and digital literacy.',
    description:
      'Students build software logic, sensor circuits, and solar automation prototypes during timetabled Computer Science lessons and afternoon Robotics Club clinics under faculty supervision.',
    image: computerLabImg,
    imageAlt: 'Students collaborating at desktop computers and robotics kits in the school ICT studio',
  },
  {
    id: 'campus-track',
    title: 'High-Altitude Track & Field Oval',
    category: 'Sports & Activities',
    location: 'Inkiito Stadium Grounds',
    caption:
      '400-metre athletics circuit where our regional medalists train daily for KSSSA sprints, relays, and cross-country championships.',
    description:
      'Every afternoon at 4:15 PM, varsity track squads and residential house teams gather on our red-earth oval for structured speed conditioning, middle-distance interval runs, and inter-house athletics trials.',
    image: trackAthleticsImg,
    imageAlt: 'Kenyan senior school track athletes in navy and maroon vests sprinting on the campus athletics track',
  },
  {
    id: 'campus-quad',
    title: 'Main Administration & Classroom Quadrangle',
    category: 'School Facilities',
    location: 'Central Campus',
    caption:
      'Masonry classroom wings shaded by indigenous acacia trees linking the administration offices, staffroom, and senior lecture blocks.',
    description:
      'Constructed during our September 4, 2018 foundational milestone, the central stone quadrangle anchors daily morning assemblies, mentor check-ins, and calm transitions between lessons.',
    image: campusHeroImg,
    imageAlt: 'Inkiito Manoh Senior School stone and maroon-roofed classroom blocks with students walking between classes',
  },
  {
    id: 'campus-stem-fair',
    title: 'KSEF Renewable Engineering Workshop',
    category: 'Student Labs',
    location: 'Applied Physics Bay',
    caption:
      'Student innovators testing solar-powered filtration prototypes ahead of the Kenya Science and Engineering Fair national finals.',
    description:
      'Applied Sciences learners partner with Physics and Agriculture teachers to design practical water purification and dryland drip-irrigation solutions tailored for Kajiado communities.',
    image: stemHeroImg,
    imageAlt: 'Three student finalists presenting their solar water purification prototype in the school lab',
  },
  {
    id: 'campus-football',
    title: 'Varsity Football Pitch & Team Training',
    category: 'Sports & Activities',
    location: 'Main Sports Field',
    caption:
      'Home turf of our 2026 KSSSA Rift Valley Regional Champions, hosting inter-house tournaments and weekend fixtures.',
    description:
      'Balancing disciplined academic prep with competitive teamwork, our football and netball academies nurture sportsmanship across Isavo, Mara, and Amboseli dormitories.',
    image: athleticsHeroImg,
    imageAlt: 'Senior school football squad celebrating on the grass pitch with their championship trophy',
  },
  {
    id: 'campus-cultural',
    title: 'Amphitheatre & Annual Cultural Festival',
    category: 'Boarding & Student Life',
    location: 'Main Quadrangle Lawn',
    caption:
      'Open-air gathering lawn hosting choral verse, traditional Maa beadwork showcases, and inter-dormitory performing arts.',
    description:
      'Students across all three residential dormitories (Isavo, Mara, and Amboseli) come together each term for choral verse rehearsals, Kenya Drama Festival staging, and Maasai heritage celebrations reflecting our motto From Here I Arise — Inyuat.',
    image: culturalHeroImg,
    imageAlt: 'Students in navy uniforms and traditional beadwork performing choral songs on the school quadrangle',
  },
];

export const CAMPUS_GALLERY_ITEMS: CampusGalleryItem[] = [
  {
    id: 'gal-campus-quad',
    category: 'Campus Grounds & Architecture',
    image: campusHeroImg,
    imageAlt: 'Inkiito Manoh Senior School stone classroom complex and landscaped walkways',
  },
  {
    id: 'gal-library',
    category: 'Library & Reading Rooms',
    image: libraryGalleryImg,
    imageAlt: 'Students reading inside the Inkiito Manoh academic library',
  },
  {
    id: 'gal-chemistry-lab',
    category: 'Science & Chemistry Labs',
    image: chemistryLabImg,
    imageAlt: 'Senior school learners conducting chemistry titration experiments in the lab',
  },
  {
    id: 'gal-computer-lab',
    category: 'ICT, Coding & Robotics',
    image: computerLabImg,
    imageAlt: 'Students working at computers and robotics benches in the ICT studio',
  },
  {
    id: 'gal-stem-fair',
    category: 'Clubs, Debate & Model UN',
    image: stemHeroImg,
    imageAlt: 'KSEF student innovators presenting a solar engineering project',
  },
  {
    id: 'gal-track',
    category: 'Sports, Football & Athletics',
    image: trackAthleticsImg,
    imageAlt: 'Student track athletes sprinting on the campus 400m athletics oval',
  },
  {
    id: 'gal-football',
    category: 'Student Leadership & Honours',
    image: athleticsHeroImg,
    imageAlt: 'Inkiito Manoh varsity squad celebrating with their regional trophy',
  },
  {
    id: 'gal-cultural',
    category: 'Music, Drama & Cultural Day',
    image: culturalHeroImg,
    imageAlt: 'Students in traditional beadwork and navy uniforms during Cultural Day choral performance',
  },
];

export const INITIAL_ANNOUNCEMENTS: SchoolAnnouncement[] = [
  {
    id: 'ann-2027-reporting-notice',
    kind: 'Admissions Notice',
    title: '2027 Grade 10 Ministry Placement & Term 1 Reporting Guidance',
    audience: 'Placed Grade 10 Learners, Parents & Guardians',
    publishedDate: '10 Dec 2026',
    effectiveDate: 'Expected Reporting: Jan 2027',
    body: 'Grade 10 placement is handled exclusively by the Ministry of Education following KJSEA results—not by individual schools. Learners placed at Inkiito Manoh Senior School should report with the documents stated in their official placement notification and must not pay any "admission" fee to secure a Grade 10 place.',
    posterImage: campusHeroImg,
    posterAlt:
      'Inkiito Manoh Senior School campus buildings — 2027 Grade 10 Ministry Placement & Reporting Guidance',
    ctaLabel: 'Placement & Fee Guide',
    targetRoute: 'admissions',
    pinned: true,
    closingIsoDate: '2027-01-11',
    closingTime: '08:00',
  },
  {
    id: 'ann-tender-lab-supply',
    kind: 'Tender / Recruitment',
    title: 'Invitation to Tender: Supply of Science Reagents & CBE Reference Textbooks',
    audience: 'Registered Kenyan Suppliers & Publishers',
    publishedDate: '1 Dec 2026',
    effectiveDate: 'Closes 18 Dec 2026 · 10:00 AM',
    body: 'Inkiito Manoh Senior School invites sealed bids from KRA-compliant suppliers for 2027 Chemistry/Physics laboratory consumables and Senior School curriculum texts. Tender documents are obtainable from the Bursar’s Office on weekdays between 8:30 AM and 4:00 PM.',
    ctaLabel: 'Contact Procurement Desk',
    targetRoute: 'contact',
    pinned: false,
    tenderRef: 'IMSS/TEND/2027/01',
    tenderCategory: 'Supply of Goods',
    closingIsoDate: '2026-12-18',
    closingTime: '10:00',
    submissionPlace: 'Tender Box · Administration & Bursar Block',
    tenderClosed: false,
  },
  {
    id: 'ann-tender-solar-ict',
    kind: 'Tender / Recruitment',
    title: 'Tender Notice: Servicing of Campus Solar Backup & ICT Lab Workstations',
    audience: 'Licensed Electrical & ICT Contractors (AGPO Encouraged)',
    publishedDate: '4 Dec 2026',
    effectiveDate: 'Closes 8 Jan 2027 · 12:00 PM',
    body: 'Sealed quotations are invited from NCA/EPRA-licensed technical firms for preventative maintenance of our solar inverter arrays and 48-seat ICT & Robotics Studio workstations ahead of Term 1 opening. Youth, Women, and PWD-owned enterprises are encouraged to apply.',
    ctaLabel: 'Contact Procurement Desk',
    targetRoute: 'contact',
    pinned: false,
    tenderRef: 'IMSS/TEND/2027/02',
    tenderCategory: 'Services & Consultancy',
    closingIsoDate: '2027-01-08',
    closingTime: '12:00',
    submissionPlace: 'Tender Box · Administration & Bursar Block',
    tenderClosed: false,
  },
  {
    id: 'ann-cultural-day-notice',
    kind: 'Announcement',
    title: 'Annual Cultural Day & 2027 Student Council Oath Ceremony',
    audience: 'Students, Parents & Alumni',
    publishedDate: '10 Nov 2026',
    effectiveDate: 'Saturday, 28 Nov 2026',
    body: 'Parents and community guests are reminded to arrive by 8:45 AM for the Cultural Day opening parade and Student Council swearing-in on the Main Quadrangle. Light refreshments will be served at noon.',
    posterImage: culturalHeroImg,
    posterAlt:
      'Inkiito Manoh Senior School students performing choral music during Cultural Day celebrations',
    ctaLabel: 'RSVP on Events Page',
    targetRoute: 'events',
    pinned: false,
    closingIsoDate: '2026-11-28',
    closingTime: '16:30',
  },
  {
    id: 'ann-term-closing',
    kind: 'Admissions Notice',
    title: 'Term 3 Closing Schedule & Fee Clearance Guidelines',
    audience: 'Enrolled Parents & Guardians',
    publishedDate: '1 Nov 2026',
    effectiveDate: 'Term Closes 27 Nov 2026',
    body: 'Learners break for the December holiday following the closing assembly on 27 November 2026 at 10:00 AM. Parents may collect continuous assessment transcripts directly from class mentors.',
    ctaLabel: 'View Fee Schedule',
    targetRoute: 'admissions',
    pinned: false,
    closingIsoDate: '2026-11-27',
    closingTime: '10:00',
  },
];

export const BOARDING_HOUSES: BoardingHouseItem[] = [
  {
    id: 'house-isavo',
    name: 'Isavo Dormitory',
    colour: 'Dormitory 01 · Navy Banner',
    motto: 'Steadfast in Purpose',
    description:
      'Provides supervised boarding accommodation with dedicated prep mentorship, locker storage, and full-time pastoral care.',
  },
  {
    id: 'house-mara',
    name: 'Mara Dormitory',
    colour: 'Dormitory 02 · White & Maroon Banner',
    motto: 'Guardians of Heritage',
    description:
      'Well-ventilated residential wing led by resident dormitory matrons and patrons, anchoring evening roll call and student welfare.',
  },
  {
    id: 'house-amboseli',
    name: 'Amboseli Dormitory',
    colour: 'Dormitory 03 · Maroon Banner',
    motto: 'Strength Through Unity',
    description:
      'Structured residential dormitory renowned for inter-dormitory athletics spirit, cleanliness inspections, and peer mentorship.',
  },
];

export const DEPARTMENT_CONTACTS: DepartmentContact[] = [
  {
    id: 'dept-principal',
    office: 'Office of the Chief Principal',
    contactPerson: 'Dr. Samuel ole Nkaissery',
    hours: 'Mon – Fri · 8:00 AM – 4:00 PM',
    phone: '+254 712 480 920',
    email: 'principal@inkiitomanoh.sc.ke',
  },
  {
    id: 'dept-admissions',
    office: 'Admissions & Placement Registrar',
    contactPerson: 'Mrs. Grace Wambui Kariuki',
    hours: 'Mon – Sat · 8:30 AM – 3:30 PM',
    phone: '+254 712 480 921',
    email: 'admissions@inkiitomanoh.sc.ke',
  },
  {
    id: 'dept-bursar',
    office: 'Accounts, Fees & Procurement Bursar',
    contactPerson: 'Mr. Francis Kiprop',
    hours: 'Mon – Fri · 8:00 AM – 4:30 PM',
    phone: '+254 712 480 922',
    email: 'accounts@inkiitomanoh.sc.ke',
  },
  {
    id: 'dept-welfare',
    office: 'Boarding, Welfare & Infirmary Desk',
    contactPerson: 'Mr. Daniel Kiprono Mutai',
    hours: 'Daily · 24/7 Boarding Duty Line',
    phone: '+254 712 480 923',
    email: 'welfare@inkiitomanoh.sc.ke',
  },
];

export const ADMISSIONS_FAQS: AdmissionsFaqItem[] = [
  {
    id: 'faq-grade10-placement',
    category: 'Enrollment Process',
    question: 'How do Grade 10 school selection and Ministry placement work?',
    answer:
      'Learners, parents/guardians, and Junior School heads actively participate by selecting preferred Senior Schools before final Ministry of Education placement. We encourage Grade 9 learners and families to select Inkiito Manoh Senior School across our accredited STEM, Social Sciences, and Arts & Sports Science pathways.\n\nAfter the Junior School assessment (KJSEA), KNEC issues three Pathway Performance Index scores (STEM, Social Sciences, and Arts & Sports Science). Final placement is conducted by the Ministry of Education—not individual schools—based on learner choices, competencies, government policy, and school capacity. Please follow official Ministry channels and never pay any "admission" fees to secure a Grade 10 place.',
  },
  {
    id: 'faq-grade10-revision',
    category: 'Enrollment Process',
    question:
      'What if my child is not placed in the first round—how do we revise Grade 10 selection?',
    answer:
      'If a learner is not placed in the first round—or wishes to switch to Inkiito Manoh Senior School or change their CBE pathway/subject combination—the Ministry of Education opens an official Grade 10 Selection Revision window.\n\nParents cannot submit revisions from personal accounts; revisions must be processed through the learner’s Junior School on the KEMIS Selection and Placement Portal (selection-placement.kemis.go.ke). Parents visit the Junior School so the Head/Administrator logs into KEMIS, searches the learner, acknowledges the parent/guardian request, selects Inkiito Manoh Senior School and the matching pathway/combination, submits before the deadline, and verifies the green "REVISED" badge under Revisions > Revised Learners.',
  },
  {
    id: 'faq-transfers-continuing',
    category: 'Enrollment Process',
    question: 'Can my child transfer into Grade 11 or a later class?',
    answer:
      'Transfer requests for continuing learners are reviewed at the start of each school term. Approval depends on available boarding spaces and on the school’s transfer guidelines. Parents should apply through the school office.',
  },
  {
    id: 'faq-reporting-dates',
    category: 'Enrollment Process',
    question: 'When do learners report?',
    answer:
      'Under the Ministry of Education 2027 calendar (which opens on 4 January 2027), Inkiito Manoh Senior School opens for Term 1 on Tuesday, 5 January 2027. Any updates to reporting dates or requirements will be shared through the Ministry’s placement communication and the school’s official notices.',
  },
  {
    id: 'faq-campus-visit',
    category: 'Enrollment Process',
    question: 'Can parents and placed learners visit the school before reporting?',
    answer:
      'Yes. Families may arrange a weekday campus visit between 8:30 AM and 3:30 PM through the inquiry form below or via our school office. Visits cover science and ICT laboratories, the library, dining hall, and residential boarding houses.',
  },
  {
    id: 'faq-required-docs',
    category: 'Documents Required',
    question: 'Which original and photocopied documents must accompany reporting learners?',
    answer:
      'Placed learners reporting to school must present their official Ministry placement notification, a copy of their KJSEA result slip or recent terminal school report, a copy of the learner’s Birth Certificate with NEMIS UPI reference, two recent colour passport photographs, and a signed medical declaration form. Transferring learners must also provide an official transfer clearance letter from their previous senior school.',
  },
  {
    id: 'faq-nemis-medical',
    category: 'Documents Required',
    question: 'Why is the NEMIS UPI number and medical declaration mandatory before reporting?',
    answer:
      'The Ministry of Education requires every Senior School learner’s Unique Personal Identifier (UPI) for official NEMIS registration, capitation, and national examination entries. The medical declaration helps our campus infirmary nurse and house matrons support learners with allergies, asthma, or ongoing prescriptions safely.',
  },
  {
    id: 'faq-fees-bursaries',
    category: 'School Policies',
    question: 'What is the official fee structure, how is it paid, and are bursaries accepted?',
    answer:
      'The official annual boarding fee is KES 40,535 (Term 1: KES 20,218 · Term 2: KES 12,260 · Term 3: KES 8,057). Payments must be made strictly through Equity Bank – Kajiado Branch (Account Name: INKIITO MANOH SECONDARY SCHOOL - BOARDING, Account No. 0860276075894) or via M-Pesa Paybill 247247 (Account No: 456011#ADM NO., e.g. 456011#1)—never cash at the gate. County Bursary and NG-CDF cheques are accepted through the Bursar’s Office.',
  },
  {
    id: 'faq-boarding-visiting',
    category: 'School Policies',
    question: 'What are the dormitory supervision, uniform, and visiting-day policies?',
    answer:
      'Our three dormitories—Isavo, Mara, and Amboseli—have resident dormitory masters and matrons on 24/7 duty. Full school uniform—white shirts/blouses, navy skirts or trousers, and maroon school blazers or pullovers—is mandatory. Official Parent Visiting Days and Half-Term breaks are published in the termly school calendar.',
  },
  {
    id: 'faq-phones-devices',
    category: 'School Policies',
    question: 'Are personal laptops or mobile phones permitted for Senior School learners?',
    answer:
      'Yes, personal laptops are allowed at Inkiito Manoh Senior School to support CBE research, digital assignments, and computing coursework, subject to registration with the school office and supervised use guidelines. Personal mobile phones are not permitted in classrooms or dormitories; learners who need to contact parents use the supervised Dormitory Office or Dean of Students telephone lines.',
  },
];

export const EXTERNAL_PORTALS: ExternalPortalLink[] = [
  {
    id: 'portal-student-fees',
    label: 'Student & Parent Portal',
    category: 'Student & Parent Portal',
    url: 'https://portal.inkiitomanoh.sc.ke',
    description:
      'View termly fee statements, M-Pesa Paybill receipts, and learner academic progress reports.',
    openInNewTab: true,
    featuredOnHome: true,
  },
  {
    id: 'portal-digital-library',
    label: 'Digital E-Library & OPAC',
    category: 'Library & Resources',
    url: 'https://library.inkiitomanoh.sc.ke',
    description:
      'Browse the school book catalogue, KICD-approved e-texts, and senior school STEM past papers.',
    openInNewTab: true,
    featuredOnHome: true,
  },
  {
    id: 'portal-cbe-lms',
    label: 'CBE E-Learning (LMS)',
    category: 'E-Learning & LMS',
    url: 'https://lms.inkiitomanoh.sc.ke',
    description:
      'Access holiday coursework, laboratory manuals, and teacher-shared classroom revision packs.',
    openInNewTab: true,
    featuredOnHome: true,
  },
  {
    id: 'portal-kemis-moe',
    label: 'KEMIS Ministry Portal',
    category: 'Staff & Administration',
    url: 'https://kemis.education.go.ke',
    description:
      'Official Ministry of Education national learner registry, UPI verification, and placement portal.',
    openInNewTab: true,
    featuredOnHome: true,
  },
];

export const INITIAL_SCHOOL_PARTNERS: SchoolPartner[] = [
  {
    id: 'partner-camfed',
    name: 'CAMFED',
    partnershipRole: 'Girls’ Education & Bursary Partner',
    description:
      'Campaign for Female Education partners with our school to support vulnerable and deserving girls through bursaries, mentorship, and senior school transition.',
    logoUrl: '',
    logoAlt: 'CAMFED logo',
    websiteUrl: 'https://camfed.org',
    featuredOnHome: true,
  },
  {
    id: 'partner-moe-kajiado',
    name: 'Ministry of Education · Kajiado West',
    partnershipRole: 'CBE Curriculum & Placement Partner',
    description:
      'Oversees Senior School accreditation, KJSEA-to-Grade 10 placement & KEMIS revisions, and national quality assurance.',
    logoUrl: '',
    logoAlt: 'Ministry of Education Kenya emblem',
    websiteUrl: 'https://www.education.go.ke',
    featuredOnHome: true,
  },
  {
    id: 'partner-equity-foundation',
    name: 'Equity Group Foundation',
    partnershipRole: 'Wings to Fly & Elimu Scholarship Partner',
    description:
      'Supports high-achieving learners across Kajiado County with secondary scholarships, leadership camps, and tertiary mentorship.',
    logoUrl: '',
    logoAlt: 'Equity Group Foundation logo',
    websiteUrl: 'https://equitygroupfoundation.com',
    featuredOnHome: true,
  },
  {
    id: 'partner-ngcdf-kajiado-west',
    name: 'Kajiado West NG-CDF & County Bursary',
    partnershipRole: 'Campus Infrastructure & Student Bursaries',
    description:
      'Collaborates on classroom and laboratory expansion projects alongside annual student tuition bursaries for resident families.',
    logoUrl: '',
    logoAlt: 'Kajiado West NG-CDF emblem',
    websiteUrl: '',
    featuredOnHome: true,
  },
];

export const DEFAULT_ACADEMICS_SETTINGS: AcademicsPageSettings = {
  pathwaysHeader: {
    kicker: 'CBE Senior School Curriculum',
    title: 'Senior School Pathways & Subject Combinations',
    description:
      'Inkiito Manoh Senior School delivers Kenya’s three Competency-Based Education pathways across Grades 10–12 with dedicated laboratories, computing studios, and structured mentorship.',
    breadcrumbLabel: 'Academics · CBE Pathways',
  },
  departmentsHeader: {
    kicker: 'Academic Faculty & Departmental Directory',
    title: 'Academic Departments & Subject Teachers',
    description:
      'Meet our Heads of Department and subject specialists teaching across Sciences, Mathematics & ICT, Languages, Humanities, and Creative Arts & Sports Science.',
    breadcrumbLabel: 'Academics · Departments & Teachers',
  },
  calendarHeader: {
    kicker: 'Academic Year & Daily Routine',
    title: 'Term Dates & Daily School Timetable',
    description:
      'Official Ministry-aligned Senior School opening dates, half-term breaks, closing schedules, and the structured daily boarding school timetable.',
    breadcrumbLabel: 'Academics · Term Dates & Routine',
  },
  advisoryTitle: 'Looking for Subject Advisories or Academic Clinics?',
  advisoryDescription:
    'Contact the Deputy Principal (Academics) or review our termly Parent-Teacher consultation dates.',
};

export const DEFAULT_CLOUDINARY_CONFIG: CloudinaryConfig = {
  cloudName: (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined)?.trim() || '',
  uploadPreset:
    (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined)?.trim() || '',
  folder:
    (import.meta.env.VITE_CLOUDINARY_FOLDER as string | undefined)?.trim() || 'inkiito-manoh',
};

export const DEFAULT_SITE_AVAILABILITY = {
  maintenanceMode: false,
  scope: 'entire-site' as const,
  headline: 'Official School Website Under Scheduled Update',
  message:
    'We are currently updating our academic schedules, official gallery photographs, and admissions information. Please check back shortly or contact the school administration office directly.',
  expectedReturn: 'Back online shortly',
};

