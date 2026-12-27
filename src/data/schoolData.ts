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
  'https://maps.app.goo.gl/FiWjfoXnr2ag4mU77';
export const PRIVACY_POLICY_VERSION = '2026-12';
export const PRIVACY_EFFECTIVE_DATE = '12 December 2026';

export const SCHOOL_PROFILE: SchoolProfile = {
  name: 'Inkiito Manoh Senior School',
  shortName: 'Inkiito Manoh',
  category: 'C3 Mixed Boarding',
  curriculum: 'CBE Senior School (Grades 10–12)',
  motto: 'From Here I Arise',
  mottoLocal: 'Inyuat',
  mottoDisplay: 'From Here I Arise - Inyuat',
  mission:
    'To provide a conducive environment for effective learning, teaching and character molding.',
  vision: 'To be a model and center of excellence in Kenya and beyond.',
  welcomeTitle: "Principal's Welcome",
  welcomeAuthor: 'S.K Mbugua',
  welcomeRole: 'Principal · Inkiito Manoh Senior School',
  welcomeParagraphs: [
    'Welcome to Inkiito Manoh Senior School. Whether you are joining us for the first time or returning, we are glad to have you. Senior school is an important stage in your life. It is where you begin to shape your interests, build your character and prepare for the future you want.',
    'Our school is a community where every learner matters. We expect hard work, honesty and respect for one another, and we will support you with committed teachers, a safe environment and plenty of chances to grow in class, in sports, in clubs and in leadership. You will have challenges along the way, and that is normal. Ask for help when you need it, because our teachers and staff are here to guide you.',
    'To parents and guardians, thank you for trusting us with your children. We value working with you, because learners do best when school and home pull in the same direction. To our students, make the most of your time here, be kind to others and aim high. Together, we will make Inkiito Manoh Senior School a place we are proud of.',
  ],
  principalPhoto:
    'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797104237/Inkiito-Manoh/sdkp6zofib8unlcdjp7e.png',
  established: '2018',
  milestoneDate: 'September 4, 2018',
  location: 'Kajiado West, Kajiado County, Kenya',
  postalAddress: 'P.O. Box 456 – 01100, Kajiado, Kenya',
  phone: '+254 722 307 810',
  whatsappNumber: '+254722307810',
  whatsappUrl:
    'https://wa.me/254722307810?text=Hello%20Inkiito%20Manoh%20Senior%20School%2C%20I%20would%20like%20to%20inquire%20about%20admissions%20and%20school%20information.',
  admissionsEmail: '',
  generalEmail: 'inkiitomanohsec@gmail.com',
  officeHours: 'Monday – Friday, 8:00 AM – 4:30 PM EAT',
  intakeLabel: '2027 Grade 10 Placement & Reporting',
  directionsSummary:
    'Located in Kajiado West Subcounty off the Isinya–Kiserian road. GPS Coordinates: 7QWH+QH, Olooloitikosh',
  mapsUrl: CAMPUS_MAPS_SEARCH_URL,
  joiningChecklist: [
    'Official KJSEA result slip or recent terminal school academic transcript',
    'Photocopy of learner’s Birth Certificate with Ministry NEMIS UPI reference',
    'Two recent colour passport photographs and parent/guardian National ID copy',
    'Signed Medical Declaration & immunisation record for campus infirmary clearance',
    'Transfer clearance letter from previous institution (for Grade 11/continuing transfers)',
    'Full school uniform, bedding (for boarders), and bank/Paybill fee deposit slip',
  ],
  metrics: [
    { label: 'CBE Pathways Offered', value: '3 Pathways', detail: '11 Subject Combinations' },
    { label: 'Student Population', value: '200+', detail: 'Mixed Boarding Learners' },
    { label: 'Residential Dormitories', value: '3 Dorms', detail: 'Isavo · Mara · Amboseli' },
    { label: 'Foundational Milestone', value: '2018', detail: 'Kajiado West, Kenya' },
  ],
  socialLinks: {
    facebook: 'https://www.facebook.com/profile.php?id=61573601873316',
    instagram: '',
    x: '',
    youtube: 'https://youtube.com/@inkiitomanohsec?si=cPSwjbA4DH_9R9Ky',
  },
};

// Backwards-compatible alias for legacy component references
export const SCHOOL_INFO = SCHOOL_PROFILE;

export const SCHOOL_HISTORY: SchoolHistory = {
  milestoneDate: 'September 4, 2018',
  category: 'C3 Mixed Boarding',
  subcounty: 'Kajiado West',
  keyLeader: 'Hon. Sunkuyia',
  paragraphs: [
    "Inkiito Manoh Senior School, formerly Inkiito Manoh Secondary School, took a major step forward on September 4, 2018. On that day, the school community gathered with local leaders, including Hon. Sunkuyia, for the official completion ceremony of the school's foundational infrastructure.",
    'The ceremony marked the start of a new chapter for education in Kajiado County. It gave our students a well-equipped, welcoming place to learn. Since then, the school has grown steadily into a respected C3 mixed boarding senior school. We keep expanding our academic programmes and facilities to serve the community and prepare the next generation of leaders.',
  ],
  image:
    'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796997271/Inkiito-Manoh/mlmmf6y0yg2mwj8wzdyn.jpg',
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
      'Inkiito Manoh Senior School is a C3 Mixed Boarding school in Kajiado West, Kenya offering CBE pathways in STEM, Social Sciences, and Arts & Sports.',
    path: '/',
  },
  about: {
    title: 'About Us, History, Mission & Values | Inkiito Manoh Senior School',
    description:
      'Explore the history from September 4, 2018, Mission, Vision, Motto ("From Here I Arise - Inyuat"), and Core Values of Inkiito Manoh Senior School, a C3 Mixed Boarding school in Kajiado West.',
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

export const CAMPUS_GALLERY_PHOTO =
  'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796997271/Inkiito-Manoh/mlmmf6y0yg2mwj8wzdyn.jpg';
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
  'Academics & Study Tips',
  'Co-Curricular & Sports',
  'Guidance & Welfare',
  'Staff & School Updates',
];

export const INITIAL_NEWS_POSTS: SchoolNewsPost[] = [
  {
    id: 'news-kjsea-2026-school-selection-guide',
    slug: 'kjsea-2026-results-grade-10-senior-school-selection-guide',
    title: 'KJSEA Results Released: Parent & Learner Guide to Grade 10 Senior School Selection',
    category: 'Guidance & Welfare',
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
      'As a C3 Mixed Boarding senior school in Kajiado West, Inkiito Manoh Senior School offers all three CBE pathways within an accredited residential campus—guiding incoming Grade 10 learners from placement through orientation and subject selection.',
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
    category: 'Academics & Study Tips',
    publishedDate: '4 Dec 2026',
    isoDate: '2026-12-04',
    readTime: '4 min read',
    author: 'Inkiito Manoh Editorial Desk',
    authorRole: 'Admissions & Career Guidance Desk',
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
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-studio-welcome',
    kind: 'achievement',
    kicker: 'Inkiito Manoh Senior School · Kajiado West',
    dateOrYear: 'Grade 10 Admissions',
    title: 'From Here I Arise',
    summary:
      'A C3 Mixed Boarding senior school in Kajiado West offering STEM, Social Sciences, and Arts & Sports Science pathways.',
    metricOrVenue: 'Mixed Boarding · 3 CBE Pathways',
    image: '/assets/aistudio/main-hero_9643a1d8.jpeg',
    imageAlt:
      'Two Inkiito Manoh Senior School students standing in maroon fleece jackets with the school crest and royal blue uniforms',
    ctaLabel: 'Placement & Fee Guide',
    targetRoute: 'admissions',
    tabLabel: '01 · Welcome',
    layout: 'studio',
    cropBox: { x0: 0.61, x1: 0.95, y0: 0.05, y1: 0.98 },
  },
  {
    id: 'slide-studio-ict',
    kind: 'achievement',
    kicker: 'STEM & Digital Learning',
    dateOrYear: 'CBE Senior School',
    title: 'Hands-On Digital & Computing Skills',
    summary:
      'Learners build practical digital literacy, research habits, and computing foundations through collaborative laptop sessions tailored for senior school pathways.',
    metricOrVenue: 'Computing & Applied Sciences',
    image: '/assets/aistudio/ict_f2e0d3c1.jpeg',
    imageAlt:
      'Four Inkiito Manoh Senior School students working together on laptops at a white desk wearing maroon school sweaters and fleece jackets',
    ctaLabel: 'Explore CBE Pathways',
    targetRoute: 'academics',
    tabLabel: '02 · Digital Learning',
    layout: 'studio',
    cropBox: { x0: 0.32, x1: 1.0, y0: 0.2, y1: 1.0 },
  },
  {
    id: 'slide-studio-prefects',
    kind: 'achievement',
    kicker: 'Student Governance & Character',
    dateOrYear: '2026 / 2027',
    title: 'Discipline, Service & Student Leadership',
    summary:
      'Guided by our seven core values, student prefects model integrity, peer mentorship, and everyday responsibility across classrooms and boarding houses.',
    metricOrVenue: 'Student Council & Mentorship',
    image: '/assets/aistudio/prefects_ea0c52db.jpeg',
    imageAlt:
      'Three Inkiito Manoh Senior School prefects standing together in navy sweaters and a maroon leadership blazer with gold cuff stripes',
    ctaLabel: 'About Our School',
    targetRoute: 'about',
    tabLabel: '03 · Leadership',
    layout: 'studio',
    cropBox: { x0: 0.12, x1: 0.58, y0: 0.08, y1: 0.98 },
  },
  {
    id: 'slide-studio-pe',
    kind: 'event',
    kicker: 'Physical Education & Wellness',
    dateOrYear: 'Grade 10 P.E.',
    title: 'Active Wellness & Senior School Life',
    summary:
      'Structured weekly Physical Education sessions strengthen fitness, teamwork, and confidence alongside academic focus for every Grade 10 learner.',
    metricOrVenue: 'Grade 10 Curriculum',
    image: '/assets/aistudio/grade-10-p.e-lessons_332f5f47.jpeg',
    imageAlt:
      'Four Grade 10 Inkiito Manoh Senior School students standing in navy and white striped P.E. tracksuits bearing the school crest',
    ctaLabel: 'Explore Campus Life',
    targetRoute: 'campus-life',
    tabLabel: '04 · P.E. Lessons',
    layout: 'studio',
    cropBox: { x0: 0.39, x1: 1.0, y0: 0.1, y1: 0.99 },
  },
  {
    id: 'slide-studio-sports',
    kind: 'achievement',
    kicker: 'Arts & Sports Science',
    dateOrYear: 'Co-Curricular',
    title: 'Team Spirit Across Track & Court',
    summary:
      'Competitive ball games, athletics, and structured coaching help learners develop resilience, sportsmanship, and talent alongside classroom excellence.',
    metricOrVenue: 'School Sports & Games',
    image: '/assets/aistudio/sports-grade-10_43d50518.jpeg',
    imageAlt:
      'Four Inkiito Manoh Senior School athletes in maroon, sky-blue, and royal-blue sports kits with one student holding a basketball',
    ctaLabel: 'View Photo Gallery',
    targetRoute: 'gallery',
    tabLabel: '05 · Sports & Games',
    layout: 'studio',
    cropBox: { x0: 0.03, x1: 0.63, y0: 0.08, y1: 0.99 },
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
    id: 'dept-1797148286197',
    name: 'Technical Department',
    shortName: 'Technical',
    pathwayId: 'arts-sports',
    pathwayLabel: 'Arts & Sports Science Pathway',
    hodName: 'Md. Morrine',
    officeLocation: 'Office',
    summary: 'Nurturing competencies and enhancing talent and alignment with job market.',
    subjects: ['Fine Arts', 'Sports and Recreation', 'Theatre and Film'],
  },
  {
    id: 'dept-1797152106118',
    name: 'Languages Department',
    shortName: 'Languages',
    pathwayLabel: 'Core',
    hodName: 'Md. Stella',
    officeLocation: 'Office',
    summary:
      'The Languages Department helps learners speak, read and write with confidence in English and Kiswahili. We teach English, Literature in English, Kiswahili and Fasihi ya Kiswahili. Our lessons cover grammar, comprehension, composition, speaking and listening, and the study of novels, plays, poetry and oral literature.\n\nThrough debate, drama, public speaking, poetry and creative writing, we help students appreciate their language and culture and express their ideas clearly.',
    subjects: ['English', 'Kiswahili', 'Fasihi', 'Literature'],
  },
  {
    id: 'dept-1797156312080',
    name: 'Science Department',
    shortName: 'Sciences',
    pathwayId: 'stem',
    pathwayLabel: 'STEM Pathway',
    hodName: 'Mr. Sairo',
    officeLocation: 'Lab',
    summary:
      'The Science Department helps learners understand the world through observation, experiment and problem-solving. We teach Biology, Chemistry, Physics, Mathematics, General Science, Electricity, Home Science and Computer Studies. These subjects prepare students for careers in medicine, engineering, agriculture, technology, hospitality and research.\n\nLessons combine classroom theory with practical work in our science and computer laboratories. Students also take part in clubs such as robotics and AI, where they apply what they learn to real problems.',
    subjects: [
      'Biology',
      'Chemistry',
      'Physics',
      'General Science',
      'Computer Studies',
      'Home Science',
      'Electricity',
    ],
  },
  {
    id: 'dept-1797156806696',
    name: 'Humanities Department',
    shortName: 'Humanities',
    pathwayId: 'social-sciences',
    pathwayLabel: 'Social Sciences Pathway',
    hodName: "Mr. Morang'a",
    officeLocation: 'Office',
    summary:
      'The Humanities Department delivers the Social Sciences pathway through History and Citizenship, Geography, Religious Education (CRE, IRE, HRE), and Business Studies. Grounded in Kenya’s Competency-Based Education (CBE), we equip learners with critical thinking, ethical values, and civic competence for global citizenship and diverse career pathways.',
    subjects: ['History & Citizenship', 'CRE', 'Business'],
  },
];

export const SUBJECT_TEACHERS: SubjectTeacher[] = [
  {
    id: 'tch-1797148687958',
    name: 'Md. Morrine',
    departmentId: 'dept-1797148286197',
    role: 'Subject Teacher - Agriculture',
    subjects: ['Agriculture', 'Biology'],
    qualifications: 'B.Ed Arts',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797148678/Inkiito-Manoh/xkwdr5ghjwqhkprtevdn.jpg',
    isHod: true,
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'tch-1797152302886',
    name: 'Md. Stella',
    departmentId: 'dept-1797152106118',
    role: 'Subject teacher',
    subjects: ['English', 'Literature'],
    qualifications: 'B.Ed Arts',
    responsibility: 'Drama Club',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797152293/Inkiito-Manoh/efl9sz7gphuxy95mz4p3.jpg',
    isHod: true,
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: 'tch-1797152569161',
    name: 'Mr. Mokaya',
    departmentId: 'dept-1797152106118',
    role: 'Subject Teacher',
    subjects: ['English', 'Literature in English'],
    qualifications: 'B.Ed Arts',
    responsibility: 'Robotics & AI Club',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797152559/Inkiito-Manoh/z29o2f11nswvqqecok9s.jpg',
    isHod: false,
    isVisible: true,
    displayOrder: 3,
  },
  {
    id: 'tch-1797156414590',
    name: 'Mr. Sairo',
    departmentId: 'dept-1797156312080',
    role: 'Subject Teacher',
    subjects: ['Chemistry', 'General Science', 'Biology'],
    qualifications: 'B.Ed Science',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797156406/Inkiito-Manoh/lztbtj6df9ano7knn4zw.png',
    isHod: true,
    isVisible: true,
    displayOrder: 4,
  },
  {
    id: 'tch-1797156980763',
    name: "Mr. Morang'a",
    departmentId: 'dept-1797156806696',
    role: 'Subject teacher',
    subjects: ['Geography', 'Kiswahili', 'Fasihi'],
    qualifications: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797156974/Inkiito-Manoh/b8ecdsvjn5vw5qgzkfxl.jpg',
    isHod: true,
    isVisible: true,
    displayOrder: 5,
  },
  {
    id: 'tch-1797157967373',
    name: 'Md. Victoria Mbugua',
    departmentId: 'dept-1797156806696',
    role: 'Subject teacher',
    subjects: ['CRE', 'History', 'Home Science'],
    qualifications: 'B.Ed Arts',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797157956/Inkiito-Manoh/pcwwj5jmohf2r3yelexm.png',
    isHod: false,
    isVisible: true,
    displayOrder: 6,
  },
  {
    id: 'tch-1797158694055',
    name: 'Mr. Morris',
    departmentId: 'dept-1797156312080',
    role: 'Subject teacher',
    subjects: ['Physics', 'Chemistry', 'Electricity'],
    qualifications: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797158685/Inkiito-Manoh/elfog9ef9q4maup1sjh2.png',
    isHod: false,
    isVisible: true,
    displayOrder: 7,
  },
  {
    id: 'tch-1797158769809',
    name: 'Mr. Imani',
    departmentId: 'dept-1797156806696',
    role: 'Subject teacher',
    subjects: ['Mathematics', 'Business Studies'],
    qualifications: 'B.Ed Sciences',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797158765/Inkiito-Manoh/ongxnnq521git0ktvztx.png',
    isHod: false,
    isVisible: true,
    displayOrder: 8,
  },
  {
    id: 'tch-1797158891603',
    name: 'Mr. Kiptoo',
    departmentId: 'dept-1797148286197',
    role: 'Subject teacher',
    subjects: ['CRE', 'History', 'Sports and Recreation'],
    qualifications: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797158887/Inkiito-Manoh/zvvmwcbuh31tlxrxlpuz.png',
    isHod: false,
    isVisible: true,
    displayOrder: 9,
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [];

export const UPCOMING_EVENTS: SchoolEvent[] = [];

export const STUDENT_SOCIETIES: StudentSocietyItem[] = [];

export const LEADERSHIP_TEAM: LeadershipMember[] = [
  {
    id: 'leader-1797149947440',
    name: 'S.K Mbugua',
    role: 'Principal',
    department: 'Administration',
    credentials: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797149923/Inkiito-Manoh/ry1udjzzgn9rniaxxkxc.png',
    bio: 'Mr. S.K. Mbugua is the Principal of Inkiito Manoh Senior School, a mixed boarding school in Kajiado County. He is a dedicated educator who is registered with the Teachers Service Commission. He has years of experience in teaching and school leadership.\n\nMr. Mbugua believes every learner can succeed when given discipline, guidance and opportunity. He leads the school in living out its motto, "From Here I Arise – Inyuat", and its core values of teamwork, discipline, hard work, efficiency, integrity, fear of God and commitment. He works closely with teachers, parents and the community to keep the school safe, orderly and focused on academic excellence and character growth.',
  },
  {
    id: 'leader-1797150154099',
    name: 'Md. Rebecca',
    role: 'Deputy Principal',
    department: 'Administration',
    credentials: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797150149/Inkiito-Manoh/kaqu8p3or7smdqzia9xp.png',
    bio: "Madam Rebecca is the Deputy Principal of Inkiito Manoh Senior School, a mixed boarding school in Kajiado County. She is a dedicated educator registered with the Teachers Service Commission. She has experience in teaching and school administration.\n\nMadam Rebecca supports the Principal in the day-to-day running of the school. Her work includes looking after student discipline, welfare and academic progress. She believes learners do best in an environment of respect, guidance and encouragement. She works closely with teachers, parents and students to uphold the school's core values of teamwork, discipline, hard work, efficiency, integrity, fear of God and commitment.",
  },
  {
    id: 'leader-1797150550238',
    name: 'Mr. Derrick Kiptoo',
    role: 'Senior Teacher',
    department: 'Boarding & H.O.D Games',
    credentials: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797150544/Inkiito-Manoh/jgvhfvfoi6odplzrxb0k.png',
    bio: "Mr. Derick Kiptoo is a Senior Teacher at Inkiito Manoh Senior School, a mixed boarding school in Kajiado County. He is in charge of Boarding and also serves as Head of Department for Sports. He is a committed educator registered with the Teachers Service Commission.\n\nAs the teacher in charge of Boarding, Mr. Kiptoo looks after the daily welfare, safety and discipline of students in the dormitories. As Head of Sports, he organises training, matches and competitions, and helps learners build talent, teamwork and healthy habits. He believes in patient guidance and hard work, and he leads by example. His work reflects the school's core values of teamwork, discipline, hard work, efficiency, integrity, fear of God and commitment.",
  },
  {
    id: 'leader-1797151595136',
    name: 'Mr. Wambua',
    role: 'Dean of Studies',
    department: 'Academics',
    credentials: 'B.Ed',
    photo:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797151589/Inkiito-Manoh/nb3ts3ti46jptcncz2s6.png',
    bio: "Mr. Wambua is the Director of Studies at Inkiito Manoh Senior School, a mixed boarding school in Kajiado County. He is a dedicated educator registered with the Teachers Service Commission. He has experience in teaching and academic leadership.\n\nAs Director of Studies, Mr. Wambua oversees the school's academic programme. This includes timetabling, examinations, assessment and monitoring of learners' progress. He works closely with the Heads of Department and teachers to keep teaching standards high and to support every learner to reach their potential. He believes in discipline, consistent effort and the value of hard work. His role reflects the school's core values of teamwork, discipline, hard work, efficiency, integrity, fear of God and commitment.",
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

export const TESTIMONIALS: TestimonialItem[] = [];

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
    id: 'campus-cms-1797168318606',
    title: 'Discipline and Leadership at the Administration Block',
    category: 'School Facilities',
    location: 'Main Campus',
    caption:
      'Uniformed male learners stand neatly lined up in front of the main Administration Block during a campus assembly.',
    description:
      'Serving as the operational hub of the school, the Administration Block supports Grade 10–12 learners with academic guidance, student leadership coordination, and daily pastoral care. Regular assemblies here reinforce core school values, personal discipline, and a strong sense of belonging across our boarding community.',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797168311/Inkiito-Manoh/sqqig3eeavse4ykiac4m.jpg',
    imageAlt:
      'Eleven male students in white shirts, striped ties, and navy trousers standing in a neat line outside the Administration Block at Inkiito Manoh Senior School.',
  },
  {
    id: 'campus-cms-1797168158296',
    title: 'Practical Crop Production on the School Farm',
    category: 'School Facilities',
    location: 'Demonstration Farm',
    caption:
      'Students examine growing onion crops alongside their instructor during an outdoor practical session on our campus demonstration farm.',
    description:
      'Grade 10–12 learners in the STEM pathway apply classroom theory directly in the field through hands-on crop management, soil care, and irrigation practices. Guided by subject teachers, students also nurture environmental stewardship and teamwork through agriculture club activities.',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797168149/Inkiito-Manoh/kewo630smhjq6bjc8jgh.jpg',
    imageAlt:
      'Male students in uniform and an instructor inspecting rows of green onion crops on the outdoor demonstration farm at Inkiito Manoh Senior School.',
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
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797070083/Inkiito-Manoh/ksr7v6r1ylou5wvqn25q.png',
    imageAlt:
      'Senior school students in white lab coats and safety goggles performing chemistry titration experiments',
  },
  {
    id: 'campus-computer-lab',
    title: 'Hands-On Digital Learning in the ICT Lab',
    category: 'Student Labs',
    location: 'Technology Pavilion',
    caption:
      'Grade 10 learners collaborate at desktop workstations during a practical Computer Studies lesson in our well-equipped ICT laboratory.',
    description:
      'Under guided mentorship, Grade 10–12 learners in the STEM pathway use our computer laboratory to master programming, digital literacy, and research skills. The space also supports ICT club projects and self-paced digital revision during evening boarding study hours.',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797071357/Inkiito-Manoh/ygddo5nr6kxvbrjjds7r.png',
    imageAlt:
      'Students collaborating at desktop computers and robotics kits in the school ICT studio',
  },
];

export const CAMPUS_GALLERY_ITEMS: CampusGalleryItem[] = [
  {
    id: 'gal-bulk-1797174096198-0-zrj4',
    category: 'Form 4 Prayer Day 2026',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797174095/Inkiito-Manoh/sq3tggpzghym5pojc2co.jpg',
    imageAlt: 'Form 4 Prayer Day 2026 at Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1797174099149-1-7xxi',
    category: 'Form 4 Prayer Day 2026',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797174098/Inkiito-Manoh/uq1k0mmebujrdbllzyfq.jpg',
    imageAlt: 'Form 4 Prayer Day 2026 gathering — Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1797173614035-0-ak0e',
    category: 'Grade 10 Trip 2026',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797173613/Inkiito-Manoh/k8wqovjnaeuq4epvifyt.jpg',
    imageAlt: 'Grade 10 Trip 2026 — Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1797173616513-1-i37a',
    category: 'Grade 10 Trip 2026',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797173616/Inkiito-Manoh/qubgjqllmvc3yiybns0b.jpg',
    imageAlt: 'Grade 10 learners during the 2026 school trip — Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1796986010139-0-wwbb',
    category: 'Agriculture & Environmental Care',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796986009/Inkiito-Manoh/c4chdhmivowtgcw2nacj.jpg',
    imageAlt: 'Agriculture Project Grade 10 2026 — Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1796986015872-5-xju7',
    category: 'Student Life & Mentorship',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796986015/Inkiito-Manoh/f0gjqziip6lk5cxrk1ti.jpg',
    imageAlt: 'Student life and mentorship at Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1796986017003-6-psbx',
    category: 'Student Life & Mentorship',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796986016/Inkiito-Manoh/zpnux2sek9kypstugt7e.jpg',
    imageAlt: 'Learners during a campus mentorship activity — Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1796986026832-14-3725',
    category: 'Ceremonies & Graduation',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796986026/Inkiito-Manoh/rdiaofbiurtyniqwomhc.jpg',
    imageAlt: 'School ceremony and celebration at Inkiito Manoh Senior School',
  },
  {
    id: 'gal-bulk-1796986027654-15-n2u8',
    category: 'Student Leadership & Honours',
    image:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1796986027/Inkiito-Manoh/zhtqvqmp0vgnj89t9abc.jpg',
    imageAlt: 'Student leadership and honours at Inkiito Manoh Senior School',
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
    posterImage: '/assets/aistudio/grade-10-poster-2027-01_a8a859c1.jpeg',
    posterAlt:
      'Inkiito Manoh Senior School — Admissions Open for Grade 10 2027 (C3 Mixed Boarding: STEM, Social Sciences, Arts and Sports Science)',
    ctaLabel: 'Placement & Fee Guide',
    targetRoute: 'admissions',
    pinned: true,
    promoteAsModal: true,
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
    body: 'Sealed quotations are invited from NCA/EPRA-licensed technical firms for preventative maintenance of our solar inverter arrays and ICT & Robotics Studio workstations ahead of Term 1 opening. Youth, Women, and PWD-owned enterprises are encouraged to apply.',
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
    id: 'house-ngong',
    name: 'Isavo',
    colour: 'Navy Crest',
    motto: 'Steadfast in Purpose',
    description:
      'Houses senior STEM and leadership mentors with dedicated quiet prep bays and solar-heated shower facilities.',
  },
  {
    id: 'house-amboseli',
    name: 'Amboseli House',
    colour: 'Maroon Crest',
    motto: 'Strength Through Unity',
    description:
      'Renowned for inter-house athletics excellence, peer tutoring circles, and well-ventilated stone dormitories.',
  },
  {
    id: 'house-mara',
    name: 'Mara House',
    colour: 'White & Maroon Crest',
    motto: 'Guardians of Heritage',
    description:
      'Celebrated for choral verse, cultural arts, and warm pastoral care led by full-time house matrons and patrons.',
  },
];

export const DEPARTMENT_CONTACTS: DepartmentContact[] = [
  {
    id: 'dept-principal',
    office: 'Office of the Principal',
    contactPerson: 'S.K Mbugua',
    hours: 'Mon – Fri · 8:00 AM – 4:00 PM',
    phone: '+254 722 307 810',
    email: 'principal@inkiitomanohseniorschool.co.ke',
  },
  {
    id: 'dept-admissions',
    office: 'Admissions & Placement Registrar',
    contactPerson: 'Mrs. Rebecca',
    hours: 'Mon – Sat · 8:30 AM – 3:30 PM',
    phone: '+254 714882978',
    email: 'admissions@inkiitomanohseniorschool.co.ke',
  },
  {
    id: 'dept-bursar',
    office: 'Accounts, Fees & Procurement Bursar',
    contactPerson: 'Mr. Wycklife Ochieng',
    hours: 'Mon – Fri · 8:00 AM – 4:30 PM',
    phone: '+254 707399889',
    email: 'ochiengwycklife50@gmail.com',
  },
  {
    id: 'dept-welfare',
    office: 'Boarding & Welfare',
    contactPerson: 'Mr. Derick Kiptoo',
    hours: 'Daily · 24/7 Boarding Duty Line',
    phone: '+254 701408899',
    email: 'boarding@inkiitomanohseniorschool.co.ke',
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
    id: 'portal-digital-library',
    label: 'Digital E-Library & OPAC',
    category: 'Library & Resources',
    url: 'https://library.inkiitomanohseniorschool.co.ke',
    description:
      'Browse the school book catalogue, KICD-approved e-texts, and senior school STEM past papers.',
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
  {
    id: 'portal-cbe-lms',
    label: 'LMS',
    category: 'E-Learning & LMS',
    url: 'https://learn.inkiitomanohseniorschool.co.ke',
    description:
      'Access holiday coursework, laboratory manuals, and teacher-shared classroom revision packs.',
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
    logoUrl:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797165356/Inkiito-Manoh/dtbs8u7d3g1syfhlzdky.png',
    logoAlt: 'CAMFED logo',
    websiteUrl: 'https://camfed.org',
    featuredOnHome: true,
  },
  {
    id: 'partner-ngcdf-kajiado-west',
    name: 'Kajiado West NG-CDF & County Bursary',
    partnershipRole: 'Campus Infrastructure & Student Bursaries',
    description:
      'Collaborates on classroom and laboratory expansion projects alongside annual student tuition bursaries for resident families.',
    logoUrl:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797166088/Inkiito-Manoh/jrwmr6yrpazhjxjj5tc3.png',
    logoAlt: 'Kajiado West NG-CDF emblem',
    websiteUrl: 'https://kajiado-west.ngcdf.go.ke/',
    featuredOnHome: true,
  },
  {
    id: 'partner-1797166330540',
    name: 'Kenya Works',
    partnershipRole: 'Education & Learner Welfare Partner',
    description:
      'Supports vulnerable learners through educational assistance, mentorship and learner welfare programmes. Promotes school attendance, retention and equal access to education',
    logoUrl:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797166321/Inkiito-Manoh/axfghwshcjjycopoho9w.webp',
    logoAlt: 'Kenya Works official partner logo',
    websiteUrl: 'https://www.kenyaworks.org/',
    featuredOnHome: true,
  },
  {
    id: 'partner-1797166470362',
    name: 'WorldServe',
    partnershipRole: 'Water, Sanitation & Hygiene (WASH) Partner',
    description:
      'Promotes access to safe water, proper sanitation and hygiene education. Helps create a healthier and more conducive learning environment for learners.',
    logoUrl:
      'https://res.cloudinary.com/orsvxgex/image/upload/f_auto,q_auto,w_1600,c_limit/v1797166451/Inkiito-Manoh/jauryv3wddhdarupbdug.svg',
    logoAlt: 'WorldServe official partner logo',
    websiteUrl: 'https://www.worldserveintl.org/',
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

