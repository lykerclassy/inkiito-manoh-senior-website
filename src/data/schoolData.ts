import stemHeroImg from '../assets/images/hero_stem_achievement_1794694119229.jpg';
import culturalHeroImg from '../assets/images/hero_cultural_event_1794694119476.jpg';
import athleticsHeroImg from '../assets/images/hero_athletics_champions_1794694119606.jpg';
import campusHeroImg from '../assets/images/hero_campus_admissions_1794694119777.jpg';
import libraryGalleryImg from '../assets/images/gallery_library_study_1794694861789.jpg';
import chemistryLabImg from '../assets/images/gallery_chemistry_lab_1794694861817.jpg';
import computerLabImg from '../assets/images/gallery_computer_lab_1794694862102.jpg';
import trackAthleticsImg from '../assets/images/gallery_track_athletics_1794694862801.jpg';
import type {
  AcademicPathway,
  AchievementItem,
  AdmissionsFaqItem,
  CampusGalleryItem,
  CoreValueItem,
  CrestElement,
  FeeStructureRow,
  HeroSlide,
  LeadershipMember,
  MediaPreset,
  MediaPresetKey,
  PageRoute,
  PageSEOConfig,
  SchoolAnnouncement,
  SchoolEvent,
  SchoolNewsPost,
  TestimonialItem,
  TimetableSlot,
} from '../types/school';

export const SCHOOL_LOGO_PATH = '/assets/aistudio/school_logo_7fa854e5.jpg';

export const SCHOOL_INFO = {
  name: 'Inkiito Manoh Senior School',
  shortName: 'Inkiito Manoh',
  category: 'C3 Subcounty Mixed Boarding School',
  motto: 'From Here I Arise',
  mottoLocal: 'Inyuat',
  mottoDisplay: 'From Here I Arise - Inyuat',
  mission:
    'To provide a conducive environment for effective learning, teaching and character molding.',
  vision: 'To be a model and center of excellence in Kenya and beyond.',
  location: 'Kajiado West, Kajiado County, Kenya',
  postalAddress: 'P.O. Box 418 – 01100, Kajiado, Kenya',
  phone: '+254 712 480 920',
  whatsappNumber: '+254712480920',
  whatsappUrl:
    'https://wa.me/254712480920?text=Hello%20Inkiito%20Manoh%20Senior%20School%2C%20I%20would%20like%20to%20inquire%20about%20admissions%20and%20school%20information.',
  admissionsEmail: 'admissions@inkiitomanoh.sc.ke',
  generalEmail: 'info@inkiitomanoh.sc.ke',
  officeHours: 'Monday – Friday, 8:00 AM – 4:30 PM EAT',
  established: '2018',
  milestoneDate: 'September 4, 2018',
};

export const SCHOOL_HISTORY = {
  milestoneDate: 'September 4, 2018',
  category: 'C3 Subcounty Mixed Boarding School',
  subcounty: 'Kajiado West',
  keyLeader: 'Hon. Sunkuyia',
  paragraphs: [
    "Inkiito Manoh Senior School's journey of transforming lives took a significant leap forward on September 4, 2018. On this historic day, the school community, alongside local leaders including Hon. Sunkuyia, gathered for the official completion ceremony of the school's foundational infrastructure.",
    'This milestone marked the beginning of a modern era for education in Kajiado West, providing a well-equipped, conducive environment for our students. Since that day, Inkiito Manoh has rapidly grown into a prominent C3 Subcounty Mixed Boarding School, continuously expanding its academic programs and facilities to serve the community and nurture the next generation of leaders.',
  ],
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

export const SOCIAL_LINKS = [
  {
    platform: 'Facebook',
    href: 'https://www.facebook.com/inkiitomanohseniorschool',
    label: 'Follow Inkiito Manoh Senior School on Facebook',
  },
  {
    platform: 'Instagram',
    href: 'https://www.instagram.com/inkiitomanohseniorschool',
    label: 'Follow Inkiito Manoh Senior School on Instagram',
  },
  {
    platform: 'X',
    href: 'https://x.com/inkiitomanoh',
    label: 'Follow Inkiito Manoh Senior School on X',
  },
  {
    platform: 'YouTube',
    href: 'https://www.youtube.com/@inkiitomanohseniorschool',
    label: 'Watch Inkiito Manoh Senior School on YouTube',
  },
] as const;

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
    title: 'Academic Pathways & CBE | Inkiito Manoh Senior School',
    description:
      'Explore Kenya CBE Senior School pathways at Inkiito Manoh: STEM, Social Sciences, and Arts & Sports Science alongside strong university placement outcomes.',
    path: '/academics',
  },
  events: {
    title: 'Student Achievements & Events | Inkiito Manoh Senior School',
    description:
      'Celebrate national KSEF STEM finalists, regional sports champions, and RSVP for upcoming cultural and open day events at Inkiito Manoh Senior School.',
    path: '/events',
  },
  admissions: {
    title: '2027 Admissions & Fees | Inkiito Manoh Senior School Kenya',
    description:
      'Apply for Grade 10 placement at Inkiito Manoh Senior School, a C3 Subcounty Mixed Boarding School in Kajiado West. Review fee guidelines and intake dates.',
    path: '/admissions',
  },
  news: {
    title: 'School News & Dispatch | Inkiito Manoh Senior School',
    description:
      'Read recent stories and dispatches about student life, KSEF robotics, prefect leadership, and faculty achievements at Inkiito Manoh Senior School.',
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
    title: 'Notices, Adverts & Bulletins | Inkiito Manoh Senior School',
    description:
      'View official school announcements, admissions adverts, tender notices, and community bulletins, or publish a new notice.',
    path: '/announcements',
  },
  contact: {
    title: 'Contact & Directions | Inkiito Manoh Senior School Kenya',
    description:
      'Reach the Principal, Admissions Registrar, or Bursar at Inkiito Manoh Senior School in Kajiado County via our online inquiry form or direct lines.',
    path: '/contact',
  },
  admin: {
    title: 'Admin Content & SEO CMS | Inkiito Manoh Senior School',
    description:
      'Manage static website content, publish SEO news articles, update notices, edit hero slides, and export static JSON & XML sitemaps for Inkiito Manoh Senior School.',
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

export const INITIAL_NEWS_POSTS: SchoolNewsPost[] = [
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
      'Thirty-two newly elected house captains from Ngong, Amboseli, Kilimanjaro, and Mara Houses completed a three-day seminar on peer mediation and service leadership.',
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
    ctaLabel: 'Explore Sports & Arts',
    targetRoute: 'academics',
    tabLabel: '03 · Sports Champions',
  },
  {
    id: 'slide-open-day',
    kind: 'event',
    kicker: 'Upcoming Event & Intake · 5 December 2026',
    dateOrYear: '5 Dec 2026 · 8:30 AM',
    title: '2027 Senior School Open Day & Grade 10 Admissions',
    summary:
      'Prospective Grade 10 families are invited to tour our science laboratories, library, and boarding hostels, meet pathway heads, and submit 2027 placement inquiries.',
    metricOrVenue: 'Administration & Science Block · Campus Tours',
    image: campusHeroImg,
    imageAlt:
      'Inkiito Manoh Senior School stone and maroon-roofed classroom blocks with students walking across landscaped pathways',
    ctaLabel: 'Book Campus Visit',
    targetRoute: 'admissions',
    tabLabel: '04 · Open Day Dec 5',
  },
];

export const INSTITUTIONAL_RIBBON = [
  { label: 'School Motto', value: '"From Here I Arise - Inyuat"' },
  { label: 'School Category', value: 'C3 Subcounty Mixed Boarding School' },
  { label: 'Curriculum', value: 'CBE Senior School (Grades 10–12)' },
  { label: 'Campus Location', value: 'Kajiado West, Kajiado County' },
];

export const ACADEMIC_PATHWAYS: AcademicPathway[] = [
  {
    id: 'stem',
    index: '01',
    name: 'Science, Technology, Engineering & Mathematics',
    shortTitle: 'STEM Pathway',
    description:
      'Designed for analytical problem-solvers preparing for engineering, medicine, data science, agriculture technology, and environmental leadership across East Africa.',
    tracks: [
      'Pure Sciences (Biology, Chemistry, Physics)',
      'Applied Sciences & Sustainable Agriculture',
      'Technical Studies, Aviation & Computer Science',
    ],
    coreSubjects: [
      'Core & Advanced Mathematics',
      'Physics & Renewable Energy Labs',
      'Chemistry & Analytical Practicals',
      'Biology & Ecological Fieldwork',
      'Computer Science & Robotics',
    ],
    careerDirections: [
      'Civil & Renewable Energy Engineering',
      'Medicine, Pharmacy & Public Health',
      'Software Engineering & Data Science',
      'Agribusiness & Veterinary Sciences',
    ],
    highlightMetric: '3 Dedicated Wet Labs & 48-Seat Computing Studio',
  },
  {
    id: 'social-sciences',
    index: '02',
    name: 'Social Sciences & Humanities',
    shortTitle: 'Social Sciences',
    description:
      'Equips articulate thinkers with civic grounding, economic literacy, and multilingual fluency for law, public policy, commerce, journalism, and diplomacy.',
    tracks: [
      'Humanities & Civic Leadership',
      'Languages & Literature (English, Kiswahili, French)',
      'Business Studies, Accounting & Entrepreneurship',
    ],
    coreSubjects: [
      'History & Kenyan Constitutional Studies',
      'Geography & GIS Mapping',
      'Business Studies & Financial Literacy',
      'Christian & Moral Ethics',
      'Literature in English & Fasihi ya Kiswahili',
    ],
    careerDirections: [
      'Law, Governance & Public Policy',
      'Economics, Finance & Accountancy',
      'Broadcast Journalism & Communications',
      'Education & Development Studies',
    ],
    highlightMetric: 'Model UN & East African Debate Semi-Finalists',
  },
  {
    id: 'arts-sports',
    index: '03',
    name: 'Arts & Sports Science',
    shortTitle: 'Arts & Sports',
    description:
      'Cultivates disciplined creative practitioners and high-performance athletes by uniting studio craftsmanship, Kenyan cultural heritage, and sports physiology.',
    tracks: [
      'Performing Arts (Music, Theatre & Choral Verse)',
      'Visual & Applied Design (Fine Art & Beadwork Craft)',
      'Sports Science, Athletics & Coaching',
    ],
    coreSubjects: [
      'Sports Physiology & Kinesiology',
      'Music Theory & Kenyan Folk Instruments',
      'Fine Art, Sculpture & Design Studio',
      'Theatre Arts & Film Appreciation',
      'Physical Education & Team Tactics',
    ],
    careerDirections: [
      'Sports Management & Physiotherapy',
      'Architecture & Industrial Design',
      'Performing Arts & Cultural Production',
      'Physical Education & Coaching',
    ],
    highlightMetric: '2026 KSSSA Rift Valley Regional Football Champions',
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
  },
  {
    id: 'evt-open-day',
    title: '2027 Senior School Open Day & Grade 10 Admissions',
    category: 'Admissions',
    date: 'Saturday, 5 December 2026',
    isoDate: '2026-12-05',
    time: '8:30 AM – 3:00 PM',
    venue: 'Administration Block & Science Laboratories',
    audience: 'Prospective Grade 10 Learners & Parents',
    description:
      'Guided campus tours, CBE Senior School pathway briefings with Heads of Department, fee structure consultations, and on-site placement guidance.',
    rsvpAvailable: true,
  },
  {
    id: 'evt-stem-symposium',
    title: 'Kajiado South Junior–Senior STEM & Innovation Clinic',
    category: 'Academic',
    date: 'Friday, 15 January 2027',
    isoDate: '2027-01-15',
    time: '9:30 AM – 2:00 PM',
    venue: 'Inkiito Science & Computing Complex',
    audience: 'Grade 9 & Grade 10 STEM Learners',
    description:
      'Hands-on robotics, solar engineering, and environmental biology workshops hosted by our KSEF national finalist mentors and partner university lecturers.',
    rsvpAvailable: true,
  },
  {
    id: 'evt-academic-day',
    title: 'Term 1 Academic Clinics & Parents-Teachers Conference',
    category: 'Academic',
    date: 'Saturday, 13 February 2027',
    isoDate: '2027-02-13',
    time: '8:00 AM – 3:30 PM',
    venue: 'Senior Classroom Wings A & B',
    audience: 'Enrolled Parents & Guardians',
    description:
      'Individual learner progress reviews across continuous assessment portfolios, pathway subject selection check-ins, and university career advising.',
    rsvpAvailable: false,
  },
  {
    id: 'evt-athletics-gala',
    title: 'Inter-House Athletics & Founders Cup Finals',
    category: 'Sports',
    date: 'Friday, 26 February 2027',
    isoDate: '2027-02-26',
    time: '10:00 AM – 5:00 PM',
    venue: 'Inkiito Manoh Stadium Pitch',
    audience: 'Entire School & Visiting Schools',
    description:
      'Annual track, field, football, and netball finals competing for the Founders Shield across our four school houses: Ngong, Amboseli, Kilimanjaro, and Mara.',
    rsvpAvailable: true,
  },
];

export const CREST_ELEMENTS: CrestElement[] = [
  {
    symbol: 'Academic Cap & Open Book',
    meaning:
      'Represents disciplined scholarship, lifelong inquiry, and mastery across Kenya’s Senior School academic pathways.',
  },
  {
    symbol: 'Pencil & Traditional Nib Pen',
    meaning:
      'Symbolises articulate expression, scientific documentation, and creative authorship from classroom foundations to national leadership.',
  },
  {
    symbol: 'Football & Athletics Emblem',
    meaning:
      'Celebrates holistic physical development, teamwork, fairness, and perseverance on the field as well as in the laboratory.',
  },
  {
    symbol: 'Pastoral Herd & Traditional Calabash (Enkurri)',
    meaning:
      'Honours our roots in Kajiado County—stewardship of land, community hospitality, and pride in indigenous Maasai heritage.',
  },
  {
    symbol: 'Scroll Banner: "From Here I Arise - Inyuat"',
    meaning:
      'Our foundational promise: every learner who enters these gates rises in character, competence, and service to Kenya.',
  },
];

export const LEADERSHIP_TEAM: LeadershipMember[] = [
  {
    name: 'Dr. Samuel ole Nkaissery',
    role: 'Chief Principal',
    department: 'Executive Leadership',
    credentials: 'PhD Educational Leadership · M.Ed · B.Ed (Science)',
    bio: 'Over 22 years leading Kenyan national and county secondary schools, spearheading Inkiito Manoh’s transition into a premier 3-pathway CBE Senior School.',
  },
  {
    name: 'Mrs. Grace Wambui Kariuki',
    role: 'Deputy Principal, Academics',
    department: 'Curriculum & CBE Pathways',
    credentials: 'M.Ed Curriculum Studies · B.Ed (Mathematics & Chemistry)',
    bio: 'Oversees timetable architecture, continuous assessment portfolios, and university placement mentorship across Grades 10–12.',
  },
  {
    name: 'Mr. Daniel Kiprono Mutai',
    role: 'Deputy Principal, Administration & Boarding',
    department: 'Student Welfare & Campus Life',
    credentials: 'M.A. Counselling Psychology · B.Ed (Arts)',
    bio: 'Leads pastoral care, residential house leadership, and student council governance ensuring a safe, orderly, and supportive boarding community.',
  },
  {
    name: 'Ms. Beatrice Naserian Lekishon',
    role: 'Dean of Student Affairs & Co-Curriculars',
    department: 'Sports, Culture & Clubs',
    credentials: 'B.Sc Sports Science · KSSSA Certified Coach',
    bio: 'Coordinates athletics, cultural festivals, community service learning, and alumni mentorship programmes across Kajiado County.',
  },
];

export const FEE_SCHEDULE: FeeStructureRow[] = [
  {
    votehead: 'Tuition & Laboratory Consumables',
    dayScholarKes: '14,500',
    boardingKes: '14,500',
    notes: 'Covers all practical reagents, computing lab access, and exam materials.',
  },
  {
    votehead: 'Boarding & Balanced Nutrition',
    dayScholarKes: '—',
    boardingKes: '26,000',
    notes: 'Three nutritious daily meals, dormitory utilities, and 24/7 matron care.',
  },
  {
    votehead: 'Lunch Programme (Day Scholars)',
    dayScholarKes: '6,500',
    boardingKes: '—',
    notes: 'Hot midday meal and mid-morning break porridge on all school days.',
  },
  {
    votehead: 'Activity, Sports & Co-Curriculars',
    dayScholarKes: '2,800',
    boardingKes: '2,800',
    notes: 'Covers KSSSA tournaments, KSEF science fairs, and Cultural Day.',
  },
  {
    votehead: 'Medical & Pastoral Care',
    dayScholarKes: '1,200',
    boardingKes: '2,200',
    notes: 'On-campus infirmary nurse coverage and emergency referral support.',
  },
  {
    votehead: 'Total Per Term (3 Terms / Year)',
    dayScholarKes: '25,000',
    boardingKes: '45,500',
    notes: 'Payable via official school paybill or bank deposit; bursary support available.',
  },
];

export const DAILY_TIMETABLE: TimetableSlot[] = [
  {
    time: '06:00 – 07:30',
    activity: 'Morning Preps & Breakfast',
    details: 'Quiet supervised study for boarders followed by breakfast and campus inspection.',
  },
  {
    time: '07:45 – 08:10',
    activity: 'Morning Assembly & Mentor Check-In',
    details: 'National anthem, daily notices, and house mentor guidance on Monday & Friday.',
  },
  {
    time: '08:15 – 12:55',
    activity: 'Core Pathway Lessons & Lab Practicals',
    details: 'Five 50-minute instructional blocks with a 25-minute morning break at 10:35.',
  },
  {
    time: '13:00 – 14:00',
    activity: 'Midday Lunch & Rest',
    details: 'Dining hall service for both day scholars and boarding learners.',
  },
  {
    time: '14:05 – 15:45',
    activity: 'Afternoon Seminars & Elective Studio',
    details: 'Project-based CBE portfolio work, computing labs, and humanities seminars.',
  },
  {
    time: '16:00 – 17:30',
    activity: 'Sports, Clubs & Cultural Practice',
    details: 'Football, athletics, KSEF science club, debate, choral verse, and agriculture.',
  },
  {
    time: '19:15 – 21:30',
    activity: 'Evening Prep & Lights Out (Boarders)',
    details: 'Structured quiet study in classrooms before dormitory roll call at 21:45.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Before joining Inkiito Manoh, my daughter was uncertain whether to pursue engineering or environmental studies. Within two terms of hands-on laboratory mentorship and our KSEF project coaching, she gained the confidence to lead her regional finalist team.',
    author: 'Martha Nalangu Pareiyo',
    role: 'Parent Representative, Grade 11 STEM',
    context: 'Kajiado North · Parent since 2024',
  },
  {
    quote:
      'The discipline we learned—waking at dawn, balancing athletics training with mathematics prep, and living our motto Inyuat—prepared me seamlessly for civil engineering studies at the University of Nairobi.',
    author: 'Eng. Kelvin Tipape',
    role: 'Class of 2021 Alumnus',
    context: 'B.Sc Civil Engineering Graduate',
  },
  {
    quote:
      'As teachers, we measure success not only by mean scores but by how every young person discovers their voice—whether defending a policy motion in debate or scoring the winning goal at regionals.',
    author: 'Mrs. Grace Wambui Kariuki',
    role: 'Deputy Principal, Academics',
    context: 'Inkiito Manoh Senior School',
  },
];

export const CAMPUS_GALLERY_ITEMS: CampusGalleryItem[] = [
  {
    id: 'gal-library',
    title: 'Main Academic Library & Quiet Reading Room',
    category: 'School Facilities',
    location: 'North Academic Wing',
    caption:
      'Daylit timber and stone reading hall stocked with CBE reference texts, past papers, and silent evening prep desks.',
    image: libraryGalleryImg,
    imageAlt: 'Inkiito Manoh Senior School students studying quietly at oak tables in the main library',
  },
  {
    id: 'gal-chemistry-lab',
    title: 'Senior Chemistry & Analytical Titration Lab',
    category: 'Student Labs',
    location: 'Science Complex · Lab 02',
    caption:
      'Dedicated wet-bench workstations supporting practical Chemistry investigations, titration trials, and safety-certified science sessions.',
    image: chemistryLabImg,
    imageAlt: 'Senior school students in white lab coats and safety goggles performing chemistry titration experiments',
  },
  {
    id: 'gal-computer-lab',
    title: 'ICT, Coding & Robotics Studio',
    category: 'Student Labs',
    location: 'Technology Pavilion',
    caption:
      '48-seat computing studio equipped for Python programming, microcontroller prototyping, and digital literacy.',
    image: computerLabImg,
    imageAlt: 'Students collaborating at desktop computers and robotics kits in the school ICT studio',
  },
  {
    id: 'gal-track',
    title: 'High-Altitude Track & Field Oval',
    category: 'Sports & Activities',
    location: 'Inkiito Stadium Grounds',
    caption:
      '400-metre athletics circuit where our regional medalists train daily for KSSSA sprints, relays, and cross-country championships.',
    image: trackAthleticsImg,
    imageAlt: 'Kenyan senior school track athletes in navy and maroon vests sprinting on the campus athletics track',
  },
  {
    id: 'gal-campus-quad',
    title: 'Main Administration & Classroom Quadrangle',
    category: 'School Facilities',
    location: 'Central Campus',
    caption:
      'Masonry classroom wings shaded by indigenous acacia trees linking the administration offices, staffroom, and senior lecture blocks.',
    image: campusHeroImg,
    imageAlt: 'Inkiito Manoh Senior School stone and maroon-roofed classroom blocks with students walking between classes',
  },
  {
    id: 'gal-stem-fair',
    title: 'KSEF Renewable Engineering Workshop',
    category: 'Student Labs',
    location: 'Applied Physics Bay',
    caption:
      'Student innovators testing solar-powered filtration prototypes ahead of the Kenya Science and Engineering Fair national finals.',
    image: stemHeroImg,
    imageAlt: 'Three student finalists presenting their solar water purification prototype in the school lab',
  },
  {
    id: 'gal-football',
    title: 'Varsity Football Pitch & Team Training',
    category: 'Sports & Activities',
    location: 'Main Sports Field',
    caption:
      'Home turf of our 2026 KSSSA Rift Valley Regional Champions, hosting inter-house tournaments and weekend fixtures.',
    image: athleticsHeroImg,
    imageAlt: 'Senior school football squad celebrating on the grass pitch with their championship trophy',
  },
  {
    id: 'gal-cultural',
    title: 'Amphitheatre & Annual Cultural Festival',
    category: 'Sports & Activities',
    location: 'Main Quadrangle Lawn',
    caption:
      'Open-air gathering lawn hosting choral verse, traditional Maa beadwork showcases, and inter-house performing arts.',
    image: culturalHeroImg,
    imageAlt: 'Students in navy uniforms and traditional beadwork performing choral songs on the school quadrangle',
  },
];

export const INITIAL_ANNOUNCEMENTS: SchoolAnnouncement[] = [
  {
    id: 'ann-2027-intake-advert',
    kind: 'School Advert',
    title: '2027 Grade 10 Senior School Admissions & Merit Scholarships Open',
    audience: 'Prospective Grade 10 Families & Guardians',
    publishedDate: '12 Nov 2026',
    effectiveDate: 'Closes 18 Dec 2026',
    body: 'Applications are now open for Grade 10 Day Scholar and Full Boarding placements across STEM, Social Sciences, and Arts & Sports Science pathways. Top KJSEA performers in Kajiado County qualify for partial tuition merit awards.',
    posterImage: campusHeroImg,
    posterAlt:
      'Inkiito Manoh Senior School campus buildings and student pathways — 2027 Grade 10 Admissions Open',
    ctaLabel: 'Apply for 2027 Intake',
    targetRoute: 'admissions',
    pinned: true,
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
  },
  {
    id: 'ann-tender-lab-supply',
    kind: 'Tender / Recruitment',
    title: 'Invitation to Tender: Supply of Science Reagents & CBE Reference Textbooks',
    audience: 'Registered Kenyan Suppliers & Publishers',
    publishedDate: '4 Nov 2026',
    effectiveDate: 'Submission Deadline: 4 Dec 2026',
    body: 'Inkiito Manoh Senior School invites sealed bids from KRA-compliant suppliers for 2027 Chemistry/Physics laboratory consumables and Senior School curriculum texts. Tender documents are obtainable from the Bursar’s Office.',
    ctaLabel: 'Contact Procurement Desk',
    targetRoute: 'contact',
    pinned: false,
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
  },
];

export const BOARDING_HOUSES = [
  {
    name: 'Ngong House',
    colour: 'Navy Crest',
    motto: 'Steadfast in Purpose',
    description:
      'Houses senior STEM and leadership mentors with dedicated quiet prep bays and solar-heated shower facilities.',
  },
  {
    name: 'Amboseli House',
    colour: 'Maroon Crest',
    motto: 'Strength Through Unity',
    description:
      'Renowned for inter-house athletics excellence, peer tutoring circles, and well-ventilated stone dormitories.',
  },
  {
    name: 'Kilimanjaro House',
    colour: 'White & Navy Crest',
    motto: 'Reach the Summit',
    description:
      'Home to our KSEF innovators and debate captains, featuring supervised evening study supervision and reading alcoves.',
  },
  {
    name: 'Mara House',
    colour: 'White & Maroon Crest',
    motto: 'Guardians of Heritage',
    description:
      'Celebrated for choral verse, cultural arts, and warm pastoral care led by full-time house matrons and patrons.',
  },
];

export const DEPARTMENT_CONTACTS = [
  {
    office: 'Office of the Chief Principal',
    contactPerson: 'Dr. Samuel ole Nkaissery',
    hours: 'Mon – Fri · 8:00 AM – 4:00 PM',
    phone: '+254 712 480 920',
    email: 'principal@inkiitomanoh.sc.ke',
  },
  {
    office: 'Admissions & Placement Registrar',
    contactPerson: 'Mrs. Grace Wambui Kariuki',
    hours: 'Mon – Sat · 8:30 AM – 3:30 PM',
    phone: '+254 712 480 921',
    email: 'admissions@inkiitomanoh.sc.ke',
  },
  {
    office: 'Accounts, Fees & Procurement Bursar',
    contactPerson: 'Mr. Francis Kiprop',
    hours: 'Mon – Fri · 8:00 AM – 4:30 PM',
    phone: '+254 712 480 922',
    email: 'accounts@inkiitomanoh.sc.ke',
  },
  {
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
    question: 'How does Grade 10 CBE Senior School placement and selection work?',
    answer:
      'Grade 10 applicants are placed based on their Kenya Junior School Education Assessment (KJSEA) results and Ministry of Education Senior School placement guidelines, alongside direct school inquiries. During enrollment, learners select one primary CBE pathway—STEM, Social Sciences, or Arts & Sports Science—after a brief academic advisory session with our Deputy Principal, Academics.',
  },
  {
    id: 'faq-intake-dates',
    category: 'Enrollment Process',
    question: 'When are applications open for 2027 intake and mid-year transfers?',
    answer:
      'Main Grade 10 admissions open every November following Junior School national assessments, with our Open Day taking place on 5 December 2026 and Term 1 reporting in January. Grade 11 and continuing form transfers are reviewed at the start of each school term subject to available boarding or day scholar spaces.',
  },
  {
    id: 'faq-campus-visit',
    category: 'Enrollment Process',
    question: 'Can parents and prospective students tour the school before applying?',
    answer:
      'Yes. Families may attend our scheduled Open Day or book an individual weekday campus tour between 8:30 AM and 3:30 PM through the inquiry form below or via our Admissions WhatsApp desk. Tours cover science and ICT laboratories, the library, dining hall, and residential boarding houses.',
  },
  {
    id: 'faq-required-docs',
    category: 'Documents Required',
    question: 'Which original and photocopied documents must accompany an application?',
    answer:
      'Applicants must present a copy of their KJSEA result slip or recent terminal school report, a copy of the learner’s Birth Certificate with NEMIS UPI reference, two recent colour passport photographs, and a signed medical declaration form. Transferring learners must also provide an official transfer clearance letter from their previous secondary school.',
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
    question: 'What fee payment plans, bursaries, and NG-CDF cheques does the school accept?',
    answer:
      'Termly fees (KES 25,000 for Day Scholars and KES 45,500 for Full Boarding) are payable at the beginning of each term via official school bank deposit or M-Pesa Paybill—never cash at the gate. We accept County Bursary and NG-CDF cheques, and families facing hardship may apply for a structured instalment plan through the Bursar’s Office.',
  },
  {
    id: 'faq-boarding-visiting',
    category: 'School Policies',
    question: 'What are the boarding house supervision, uniform, and visiting-day policies?',
    answer:
      'All residential houses (Ngong, Amboseli, Kilimanjaro, and Mara) have resident house masters and matrons on 24/7 duty. Full school uniform—white shirts/blouses, navy skirts or trousers, and maroon school blazers or pullovers—is mandatory. Official Parent Visiting Days and Half-Term breaks are published in the termly school calendar.',
  },
  {
    id: 'faq-phones-devices',
    category: 'School Policies',
    question: 'Are mobile phones or personal laptops permitted for Senior School learners?',
    answer:
      'Personal mobile phones are not permitted in classrooms or dormitories; learners who need to contact parents use the supervised House Office or Dean of Students telephone lines. Digital coursework and Python/robotics projects are conducted inside our 48-seat ICT & Robotics Studio under teacher supervision.',
  },
];

