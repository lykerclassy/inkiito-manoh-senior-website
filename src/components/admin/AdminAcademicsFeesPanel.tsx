import { useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Save, Search, Trash2, Upload } from 'lucide-react';
import type {
  AcademicDepartment,
  AcademicPathway,
  AcademicsPageSettings,
  AdmissionsFaqCategory,
  AdmissionsFaqItem,
  BoardingHouseItem,
  CloudinaryConfig,
  DepartmentContact,
  FeeStructureRow,
  StudentSocietyItem,
  SubjectTeacher,
  TermDateItem,
  TimetableSlot,
} from '../../types/school';
import { uploadCmsImageAsset } from '../../utils/cloudinaryUpload';
import { ImageWithFallback } from '../ImageWithFallback';

interface AdminAcademicsFeesPanelProps {
  pathways: AcademicPathway[];
  academicDepartments: AcademicDepartment[];
  subjectTeachers: SubjectTeacher[];
  academicsSettings: AcademicsPageSettings;
  cloudinaryConfig?: CloudinaryConfig;
  feeSchedule: FeeStructureRow[];
  termDates: TermDateItem[];
  dailyTimetable: TimetableSlot[];
  boardingHouses: BoardingHouseItem[];
  studentSocieties: StudentSocietyItem[];
  departmentContacts: DepartmentContact[];
  admissionsFaqs: AdmissionsFaqItem[];
  onUpdateAcademicPathways: (items: AcademicPathway[]) => void;
  onUpdateAcademicDepartments: (items: AcademicDepartment[]) => void;
  onUpdateSubjectTeachers: (items: SubjectTeacher[]) => void;
  onUpdateAcademicFacultyCatalog: (
    departments: AcademicDepartment[],
    teachers: SubjectTeacher[]
  ) => void;
  onUpdateAcademicsSettings: (settings: AcademicsPageSettings) => void;
  onUpdateFeeSchedule: (items: FeeStructureRow[]) => void;
  onUpdateTermDates: (items: TermDateItem[]) => void;
  onUpdateDailyTimetable: (items: TimetableSlot[]) => void;
  onUpdateBoardingHouses: (items: BoardingHouseItem[]) => void;
  onUpdateStudentSocieties: (items: StudentSocietyItem[]) => void;
  onUpdateDepartmentContacts: (items: DepartmentContact[]) => void;
  onUpdateAdmissionsFaqs: (items: AdmissionsFaqItem[]) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

type AcademicsSubTab =
  | 'fees-terms'
  | 'pathways'
  | 'faculty'
  | 'schedule-houses'
  | 'depts-faqs';

export function AdminAcademicsFeesPanel({
  pathways,
  academicDepartments,
  subjectTeachers,
  academicsSettings,
  cloudinaryConfig,
  feeSchedule,
  termDates,
  dailyTimetable,
  boardingHouses,
  studentSocieties,
  departmentContacts,
  admissionsFaqs,
  onUpdateAcademicPathways,
  onUpdateAcademicDepartments,
  onUpdateSubjectTeachers,
  onUpdateAcademicFacultyCatalog,
  onUpdateAcademicsSettings,
  onUpdateFeeSchedule,
  onUpdateTermDates,
  onUpdateDailyTimetable,
  onUpdateBoardingHouses,
  onUpdateStudentSocieties,
  onUpdateDepartmentContacts,
  onUpdateAdmissionsFaqs,
  onNotifySuccess,
  onNotifyError,
}: AdminAcademicsFeesPanelProps) {
  const [subTab, setSubTab] = useState<AcademicsSubTab>('fees-terms');

  // Academics Subpage Headings & Advisory CTA State
  const [settingsDraft, setSettingsDraft] = useState<AcademicsPageSettings>(academicsSettings);

  useEffect(() => {
    setSettingsDraft(academicsSettings);
  }, [academicsSettings]);

  const handleSaveAcademicsSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAcademicsSettings({
      pathwaysHeader: {
        kicker: settingsDraft.pathwaysHeader.kicker.trim(),
        title: settingsDraft.pathwaysHeader.title.trim(),
        description: settingsDraft.pathwaysHeader.description.trim(),
        breadcrumbLabel: settingsDraft.pathwaysHeader.breadcrumbLabel.trim(),
      },
      departmentsHeader: {
        kicker: settingsDraft.departmentsHeader.kicker.trim(),
        title: settingsDraft.departmentsHeader.title.trim(),
        description: settingsDraft.departmentsHeader.description.trim(),
        breadcrumbLabel: settingsDraft.departmentsHeader.breadcrumbLabel.trim(),
      },
      calendarHeader: {
        kicker: settingsDraft.calendarHeader.kicker.trim(),
        title: settingsDraft.calendarHeader.title.trim(),
        description: settingsDraft.calendarHeader.description.trim(),
        breadcrumbLabel: settingsDraft.calendarHeader.breadcrumbLabel.trim(),
      },
      advisoryTitle: settingsDraft.advisoryTitle.trim(),
      advisoryDescription: settingsDraft.advisoryDescription.trim(),
    });
    onNotifySuccess('Saved Academics subpage headings and advisory banner copy.', {
      action: 'Updated Academics Page Copy',
      section: 'Academics & Teachers',
    });
  };

  // Academic Departments & Subject Teachers State
  const [editingAcDeptId, setEditingAcDeptId] = useState<string | null>(null);
  const [acDeptName, setAcDeptName] = useState('');
  const [acDeptShort, setAcDeptShort] = useState('');
  const [acDeptPathwayId, setAcDeptPathwayId] = useState<AcademicPathway['id'] | ''>(
    pathways[0]?.id ?? 'stem'
  );
  const [acDeptPathway, setAcDeptPathway] = useState(
    pathways[0]?.shortTitle ? `${pathways[0].shortTitle} Pathway` : 'STEM Pathway'
  );
  const [acDeptHod, setAcDeptHod] = useState('');
  const [acDeptOffice, setAcDeptOffice] = useState('');
  const [acDeptSubjects, setAcDeptSubjects] = useState('');
  const [acDeptSummary, setAcDeptSummary] = useState('');

  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [tchName, setTchName] = useState('');
  const [tchDeptId, setTchDeptId] = useState(academicDepartments[0]?.id ?? '');
  const [tchRole, setTchRole] = useState('');
  const [tchSubjects, setTchSubjects] = useState('');
  const [tchQuals, setTchQuals] = useState('');
  const [tchResp, setTchResp] = useState('');
  const [tchPhoto, setTchPhoto] = useState('');
  const [tchPhotoAlt, setTchPhotoAlt] = useState('');
  const [tchPhotoUploading, setTchPhotoUploading] = useState(false);
  const [tchPhotoNote, setTchPhotoNote] = useState<string | null>(null);
  const [tchIsHod, setTchIsHod] = useState(false);
  const [tchIsVisible, setTchIsVisible] = useState(true);
  const [tchDisplayOrder, setTchDisplayOrder] = useState('');
  const [tchFilterDeptId, setTchFilterDeptId] = useState<string>('All');
  const [tchSearch, setTchSearch] = useState('');

  useEffect(() => {
    if (
      academicDepartments.length > 0 &&
      !academicDepartments.some((d) => d.id === tchDeptId)
    ) {
      setTchDeptId(academicDepartments[0].id);
    }
  }, [academicDepartments, tchDeptId]);

  useEffect(() => {
    if (
      tchFilterDeptId !== 'All' &&
      !academicDepartments.some((d) => d.id === tchFilterDeptId)
    ) {
      setTchFilterDeptId('All');
    }
  }, [academicDepartments, tchFilterDeptId]);

  const resetAcDeptForm = () => {
    setEditingAcDeptId(null);
    setAcDeptName('');
    setAcDeptShort('');
    setAcDeptPathwayId(pathways[0]?.id ?? 'stem');
    setAcDeptPathway(
      pathways[0]?.shortTitle ? `${pathways[0].shortTitle} Pathway` : 'STEM Pathway'
    );
    setAcDeptHod('');
    setAcDeptOffice('');
    setAcDeptSubjects('');
    setAcDeptSummary('');
  };

  const handleAcDeptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acDeptName.trim() || !acDeptHod.trim()) {
      onNotifyError('Department title and Head of Department name are required.');
      return;
    }
    const payload: AcademicDepartment = {
      id: editingAcDeptId ?? `dept-${Date.now()}`,
      name: acDeptName.trim(),
      shortName: acDeptShort.trim() || acDeptName.trim(),
      pathwayId: acDeptPathwayId || undefined,
      pathwayLabel: acDeptPathway.trim() || 'Senior School Curriculum',
      hodName: acDeptHod.trim(),
      officeLocation: acDeptOffice.trim() || 'Academic Block',
      summary: acDeptSummary.trim(),
      subjects: acDeptSubjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const next = editingAcDeptId
      ? academicDepartments.map((d) => (d.id === editingAcDeptId ? payload : d))
      : [...academicDepartments, payload];
    onUpdateAcademicDepartments(next);
    onNotifySuccess(
      editingAcDeptId
        ? `Updated department “${payload.shortName}”.`
        : `Added department “${payload.shortName}”.`,
      { action: 'Updated Academic Departments', section: 'Academics & Teachers' }
    );
    resetAcDeptForm();
  };

  const handleDeleteDepartment = (dept: AcademicDepartment) => {
    const remainingDepts = academicDepartments.filter((d) => d.id !== dept.id);
    const affectedTeachers = subjectTeachers.filter((t) => t.departmentId === dept.id);
    const fallbackDept = remainingDepts[0];
    const updatedTeachers = fallbackDept
      ? subjectTeachers.map((t) =>
          t.departmentId === dept.id ? { ...t, departmentId: fallbackDept.id } : t
        )
      : subjectTeachers.filter((t) => t.departmentId !== dept.id);

    onUpdateAcademicFacultyCatalog(remainingDepts, updatedTeachers);
    if (editingAcDeptId === dept.id) {
      resetAcDeptForm();
    }
    if (affectedTeachers.length > 0 && fallbackDept) {
      onNotifySuccess(
        `Removed department “${dept.shortName}” and reassigned ${affectedTeachers.length} teacher(s) to “${fallbackDept.shortName}”.`,
        { action: 'Removed Academic Department', section: 'Academics & Teachers' }
      );
    } else {
      onNotifySuccess(`Removed department “${dept.shortName}”.`, {
        action: 'Removed Academic Department',
        section: 'Academics & Teachers',
      });
    }
  };

  const resetTeacherForm = () => {
    setEditingTeacherId(null);
    setTchName('');
    setTchDeptId(academicDepartments[0]?.id ?? '');
    setTchRole('');
    setTchSubjects('');
    setTchQuals('');
    setTchResp('');
    setTchPhoto('');
    setTchPhotoAlt('');
    setTchPhotoNote(null);
    setTchIsHod(false);
    setTchIsVisible(true);
    setTchDisplayOrder('');
  };

  const handleTeacherPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setTchPhotoUploading(true);
    const result = await uploadCmsImageAsset(file, cloudinaryConfig);
    setTchPhotoUploading(false);
    if (!result.ok) {
      onNotifyError(result.error);
      return;
    }
    setTchPhoto(result.url);
    setTchPhotoNote(`Photo ready (${result.sizeLabel})`);
  };

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tchName.trim() || !tchRole.trim()) {
      onNotifyError('Teacher name and role title are required.');
      return;
    }
    if (!tchDeptId && academicDepartments.length === 0) {
      onNotifyError('Please create an Academic Department before adding teachers.');
      return;
    }
    const parsedOrder = Number.parseInt(tchDisplayOrder.trim(), 10);
    const resolvedOrder = Number.isFinite(parsedOrder)
      ? parsedOrder
      : editingTeacherId
      ? subjectTeachers.find((t) => t.id === editingTeacherId)?.displayOrder
      : subjectTeachers.length + 1;

    const payload: SubjectTeacher = {
      id: editingTeacherId ?? `tch-${Date.now()}`,
      name: tchName.trim(),
      departmentId: tchDeptId || academicDepartments[0].id,
      role: tchRole.trim(),
      subjects: tchSubjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      qualifications: tchQuals.trim() || 'B.Ed / TSC Registered',
      responsibility: tchResp.trim() || undefined,
      photo: tchPhoto.trim() || undefined,
      photoAlt: tchPhotoAlt.trim() || undefined,
      isHod: tchIsHod,
      isVisible: tchIsVisible,
      displayOrder: resolvedOrder,
    };
    const next = editingTeacherId
      ? subjectTeachers.map((t) => (t.id === editingTeacherId ? payload : t))
      : [...subjectTeachers, payload];
    onUpdateSubjectTeachers(next);
    onNotifySuccess(
      editingTeacherId
        ? `Updated teacher “${payload.name}”.`
        : `Added subject teacher “${payload.name}”.`,
      { action: 'Updated Subject Teachers', section: 'Academics & Teachers' }
    );
    resetTeacherForm();
  };

  const filteredDirectoryTeachers = subjectTeachers
    .filter((t) => (tchFilterDeptId === 'All' ? true : t.departmentId === tchFilterDeptId))
    .filter((t) => {
      const q = tchSearch.trim().toLowerCase();
      if (!q) return true;
      return [t.name, t.role, t.qualifications, t.responsibility ?? '', ...t.subjects]
        .join(' ')
        .toLowerCase()
        .includes(q);
    })
    .slice()
    .sort((a, b) => {
      const hodDelta = (a.isHod ? 0 : 1) - (b.isHod ? 0 : 1);
      if (hodDelta !== 0) return hodDelta;
      const orderA = typeof a.displayOrder === 'number' ? a.displayOrder : 999;
      const orderB = typeof b.displayOrder === 'number' ? b.displayOrder : 999;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name);
    });

  // 1. CBE Pathways Editor
  const [editingPathwayId, setEditingPathwayId] = useState<string>(pathways[0]?.id ?? 'stem');
  const activePathway = pathways.find((p) => p.id === editingPathwayId) ?? pathways[0];
  const [pwName, setPwName] = useState(activePathway?.name ?? '');
  const [pwShortTitle, setPwShortTitle] = useState(activePathway?.shortTitle ?? '');
  const [pwMetric, setPwMetric] = useState(activePathway?.highlightMetric ?? '');
  const [pwDesc, setPwDesc] = useState(activePathway?.description ?? '');
  const [pwTracks, setPwTracks] = useState(activePathway?.tracks.join(', ') ?? '');
  const [pwSubjects, setPwSubjects] = useState(activePathway?.coreSubjects.join(', ') ?? '');
  const [pwCareers, setPwCareers] = useState(activePathway?.careerDirections.join(', ') ?? '');

  const formatCombinationsText = (pw?: AcademicPathway) =>
    (pw?.combinations ?? [])
      .map((c) => `${c.code} | ${c.track} | ${c.subjects.join(', ')}`)
      .join('\n');

  const [pwCombinationsText, setPwCombinationsText] = useState(
    formatCombinationsText(activePathway)
  );

  const selectPathwayForEdit = (pw: AcademicPathway) => {
    setEditingPathwayId(pw.id);
    setPwName(pw.name);
    setPwShortTitle(pw.shortTitle);
    setPwMetric(pw.highlightMetric);
    setPwDesc(pw.description);
    setPwTracks(pw.tracks.join(', '));
    setPwSubjects(pw.coreSubjects.join(', '));
    setPwCareers(pw.careerDirections.join(', '));
    setPwCombinationsText(formatCombinationsText(pw));
  };

  const handleSavePathway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePathway || !pwName.trim()) {
      onNotifyError('Pathway title is required.');
      return;
    }
    const splitCsv = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    const parsedCombinations = pwCombinationsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [rawCode = '', rawTrack = '', ...restSubjects] = line.split('|');
        const subjectsText = restSubjects.join('|');
        return {
          code: rawCode.trim().toUpperCase(),
          track: rawTrack.trim(),
          subjects: subjectsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        };
      })
      .filter((item) => item.code && item.track && item.subjects.length > 0);
    const updated = pathways.map((p) =>
      p.id === activePathway.id
        ? {
            ...p,
            name: pwName.trim(),
            shortTitle: pwShortTitle.trim() || p.shortTitle,
            highlightMetric: pwMetric.trim() || p.highlightMetric,
            description: pwDesc.trim(),
            tracks: splitCsv(pwTracks),
            coreSubjects: splitCsv(pwSubjects),
            careerDirections: splitCsv(pwCareers),
            combinations: parsedCombinations,
          }
        : p
    );
    onUpdateAcademicPathways(updated);
    onNotifySuccess(`Updated CBE Pathway “${pwName.trim()}”.`, {
      action: 'Updated CBE Pathway',
      section: 'Academics',
    });
  };

  // 2. Fee Schedule State (Full Boarding School — Term 1 / Term 2 / Term 3 / Total)
  const [editingFeeId, setEditingFeeId] = useState<string | null>(null);
  const [feeVotehead, setFeeVotehead] = useState('');
  const [feeTerm1Kes, setFeeTerm1Kes] = useState('');
  const [feeTerm2Kes, setFeeTerm2Kes] = useState('');
  const [feeTerm3Kes, setFeeTerm3Kes] = useState('');
  const [feeBoardingKes, setFeeBoardingKes] = useState('');
  const [feeNotes, setFeeNotes] = useState('');

  const handleFeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeVotehead.trim()) {
      onNotifyError('Fee votehead name is required.');
      return;
    }
    const payload: FeeStructureRow = {
      id: editingFeeId ?? `fee-${Date.now()}`,
      votehead: feeVotehead.trim(),
      term1Kes: feeTerm1Kes.trim() || undefined,
      term2Kes: feeTerm2Kes.trim() || undefined,
      term3Kes: feeTerm3Kes.trim() || undefined,
      boardingKes: feeBoardingKes.trim() || '—',
      notes: feeNotes.trim(),
    };
    const next = editingFeeId
      ? feeSchedule.map((r) => (r.id === editingFeeId ? payload : r))
      : [...feeSchedule, payload];
    onUpdateFeeSchedule(next);
    onNotifySuccess(
      editingFeeId ? `Updated fee votehead “${payload.votehead}”.` : `Added fee votehead “${payload.votehead}”.`,
      { action: 'Updated Fee Schedule', section: 'Admissions & Fees' }
    );
    setEditingFeeId(null);
    setFeeVotehead('');
    setFeeTerm1Kes('');
    setFeeTerm2Kes('');
    setFeeTerm3Kes('');
    setFeeBoardingKes('');
    setFeeNotes('');
  };

  // 3. Term Dates State
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [termName, setTermName] = useState('');
  const [termOpen, setTermOpen] = useState('');
  const [termBreak, setTermBreak] = useState('');
  const [termClose, setTermClose] = useState('');
  const [termDuration, setTermDuration] = useState('');
  const [termHoliday, setTermHoliday] = useState('');
  const [termNotes, setTermNotes] = useState('');

  const handleTermSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termName.trim() || !termOpen.trim() || !termClose.trim()) {
      onNotifyError('Please enter the term name, opening date, and closing date.');
      return;
    }
    const payload: TermDateItem = {
      id: editingTermId ?? `term-${Date.now()}`,
      term: termName.trim(),
      openingDate: termOpen.trim(),
      halfTermBreak: termBreak.trim() || 'No Half-Term Break',
      closingDate: termClose.trim(),
      ...(termDuration.trim() ? { duration: termDuration.trim() } : {}),
      ...(termHoliday.trim() ? { holidayBreak: termHoliday.trim() } : {}),
      notes: termNotes.trim(),
    };
    const next = editingTermId
      ? termDates.map((t) => (t.id === editingTermId ? payload : t))
      : [...termDates, payload];
    onUpdateTermDates(next);
    onNotifySuccess(
      editingTermId ? `Updated ${payload.term} calendar.` : `Added ${payload.term} to term calendar.`,
      { action: 'Updated Term Dates', section: 'Academic Calendar' }
    );
    setEditingTermId(null);
    setTermName('');
    setTermOpen('');
    setTermBreak('');
    setTermClose('');
    setTermDuration('');
    setTermHoliday('');
    setTermNotes('');
  };

  // 4. Daily Timetable, Boarding Houses & Student Societies
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [slotTime, setSlotTime] = useState('');
  const [slotActivity, setSlotActivity] = useState('');
  const [slotDetails, setSlotDetails] = useState('');

  const [editingHouseId, setEditingHouseId] = useState<string | null>(null);
  const [houseName, setHouseName] = useState('');
  const [houseColour, setHouseColour] = useState('');
  const [houseMotto, setHouseMotto] = useState('');
  const [houseDesc, setHouseDesc] = useState('');

  const [editingSocietyId, setEditingSocietyId] = useState<string | null>(null);
  const [societyName, setSocietyName] = useState('');
  const [societySchedule, setSocietySchedule] = useState('');
  const [societyDesc, setSocietyDesc] = useState('');

  // 5. Department Contacts & FAQs
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [deptOffice, setDeptOffice] = useState('');
  const [deptPerson, setDeptPerson] = useState('');
  const [deptHours, setDeptHours] = useState('Mon – Fri · 8:00 AM – 4:30 PM');
  const [deptPhone, setDeptPhone] = useState('');
  const [deptEmail, setDeptEmail] = useState('');

  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqCategory, setFaqCategory] = useState<AdmissionsFaqCategory>('Enrollment Process');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const handleFaqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      onNotifyError('Please enter both question and answer for the FAQ.');
      return;
    }
    const payload: AdmissionsFaqItem = {
      id: editingFaqId ?? `faq-${Date.now()}`,
      category: faqCategory,
      question: faqQuestion.trim(),
      answer: faqAnswer.trim(),
    };
    const next = editingFaqId
      ? admissionsFaqs.map((q) => (q.id === editingFaqId ? payload : q))
      : [...admissionsFaqs, payload];
    onUpdateAdmissionsFaqs(next);
    onNotifySuccess(editingFaqId ? 'Updated Admissions FAQ.' : 'Added new Admissions FAQ.', {
      action: 'Updated Admissions FAQs',
      section: 'Admissions',
    });
    setEditingFaqId(null);
    setFaqQuestion('');
    setFaqAnswer('');
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto border-b border-[#E4DFD5] pb-3 sm:flex-wrap sm:overflow-visible sm:pb-4">
        {[
          { id: 'fees-terms' as AcademicsSubTab, label: 'Fee Schedule & Term Dates' },
          { id: 'pathways' as AcademicsSubTab, label: 'CBE Pathways' },
          {
            id: 'faculty' as AcademicsSubTab,
            label: `Departments & Subject Teachers (${subjectTeachers.length})`,
          },
          { id: 'schedule-houses' as AcademicsSubTab, label: 'Timetable, Houses & Clubs' },
          { id: 'depts-faqs' as AcademicsSubTab, label: 'Office Contacts & FAQs' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === tab.id
                ? 'bg-[#0E233F] text-white'
                : 'border border-[#D4CEC2] bg-white text-[#0E233F] hover:bg-[#F2EFE9]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'fees-terms' && (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleFeeSubmit}
              className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                {editingFeeId ? 'Edit Fee Row' : 'Add Fee Structure Votehead'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Votehead *</label>
                <input
                  type="text"
                  required
                  value={feeVotehead}
                  onChange={(e) => setFeeVotehead(e.target.value)}
                  placeholder="e.g. 1. BES"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Term 1 (KES)</label>
                  <input
                    type="text"
                    value={feeTerm1Kes}
                    onChange={(e) => setFeeTerm1Kes(e.target.value)}
                    placeholder="e.g. 10,693"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Term 2 (KES)</label>
                  <input
                    type="text"
                    value={feeTerm2Kes}
                    onChange={(e) => setFeeTerm2Kes(e.target.value)}
                    placeholder="e.g. 6,476"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Term 3 (KES)</label>
                  <input
                    type="text"
                    value={feeTerm3Kes}
                    onChange={(e) => setFeeTerm3Kes(e.target.value)}
                    placeholder="e.g. 4,217"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">
                    Annual Total (KES) *
                  </label>
                  <input
                    type="text"
                    required
                    value={feeBoardingKes}
                    onChange={(e) => setFeeBoardingKes(e.target.value)}
                    placeholder="e.g. 21,385"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Notes</label>
                <input
                  type="text"
                  value={feeNotes}
                  onChange={(e) => setFeeNotes(e.target.value)}
                  placeholder="Votehead coverage notes"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B]"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingFeeId ? 'Update Row' : 'Add Fee Row'}</span>
                </button>
                {editingFeeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFeeId(null);
                      setFeeVotehead('');
                      setFeeTerm1Kes('');
                      setFeeTerm2Kes('');
                      setFeeTerm3Kes('');
                      setFeeBoardingKes('');
                      setFeeNotes('');
                    }}
                    className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="min-w-0 rounded-lg border border-[#E4DFD5] bg-white lg:col-span-7">
              <div className="border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
                <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                  Published Boarding Fee Schedule ({feeSchedule.length} rows)
                </h2>
                <p className="mt-0.5 text-xs text-[#4A5568]">
                  Full Mixed Boarding School · Term 1 / Term 2 / Term 3 &amp; Annual Total (KES)
                </p>
              </div>
              <div className="divide-y divide-[#E4DFD5]">
                {feeSchedule.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col justify-between gap-2 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0E233F]">{row.votehead}</p>
                      <p className="mt-0.5 font-mono text-xs text-[#7D1D25] tabular-nums">
                        {row.term1Kes || row.term2Kes || row.term3Kes
                          ? `T1: ${row.term1Kes || '—'} · T2: ${row.term2Kes || '—'} · T3: ${row.term3Kes || '—'} · Total: KES ${row.boardingKes}`
                          : `Boarding Fee: KES ${row.boardingKes}`}
                      </p>
                      <p className="break-words text-xs text-[#64748B]">{row.notes}</p>
                    </div>
                    <div className="flex shrink-0 gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFeeId(row.id);
                          setFeeVotehead(row.votehead);
                          setFeeTerm1Kes(row.term1Kes ?? '');
                          setFeeTerm2Kes(row.term2Kes ?? '');
                          setFeeTerm3Kes(row.term3Kes ?? '');
                          setFeeBoardingKes(row.boardingKes);
                          setFeeNotes(row.notes);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateFeeSchedule(feeSchedule.filter((r) => r.id !== row.id));
                          onNotifySuccess(`Removed fee row “${row.votehead}”.`);
                        }}
                        aria-label={`Remove ${row.votehead}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleTermSubmit}
              className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                {editingTermId ? 'Edit Academic Term' : 'Add Academic Term Dates'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Term Label *</label>
                <input
                  type="text"
                  required
                  value={termName}
                  onChange={(e) => setTermName(e.target.value)}
                  placeholder="Term 1 · 2027"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Opening Date *</label>
                  <input
                    type="text"
                    required
                    value={termOpen}
                    onChange={(e) => setTermOpen(e.target.value)}
                    placeholder="Jan 5, 2027"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Closing Date *</label>
                  <input
                    type="text"
                    required
                    value={termClose}
                    onChange={(e) => setTermClose(e.target.value)}
                    placeholder="Apr 2, 2027"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Half-Term Break</label>
                  <input
                    type="text"
                    value={termBreak}
                    onChange={(e) => setTermBreak(e.target.value)}
                    placeholder="19 Feb – 28 Feb 2027 (9 days)"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E233F]">Term Duration</label>
                  <input
                    type="text"
                    value={termDuration}
                    onChange={(e) => setTermDuration(e.target.value)}
                    placeholder="14 Weeks"
                    className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Following Holiday Dates</label>
                <input
                  type="text"
                  value={termHoliday}
                  onChange={(e) => setTermHoliday(e.target.value)}
                  placeholder="April Holiday: 10 Apr – 2 May 2027 (3 Weeks)"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Notes</label>
                <input
                  type="text"
                  value={termNotes}
                  onChange={(e) => setTermNotes(e.target.value)}
                  placeholder="Ministry schedule & school reporting notes"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#0E233F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#17365E]"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingTermId ? 'Update Term' : 'Add Term Dates'}</span>
                </button>
                {editingTermId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTermId(null);
                      setTermName('');
                      setTermOpen('');
                      setTermBreak('');
                      setTermClose('');
                      setTermDuration('');
                      setTermHoliday('');
                      setTermNotes('');
                    }}
                    className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="min-w-0 rounded-lg border border-[#E4DFD5] bg-white lg:col-span-7">
              <div className="border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
                <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                  Official Academic Calendar ({termDates.length} terms)
                </h2>
                <p className="mt-0.5 text-xs text-[#4A5568]">
                  Edit any term below to adjust Inkiito Manoh opening, half-term, closing, or holiday dates anytime.
                </p>
              </div>
              <div className="divide-y divide-[#E4DFD5]">
                {termDates.map((term) => (
                  <div
                    key={term.id}
                    className="flex flex-col justify-between gap-2 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="font-serif font-bold text-[#0E233F]">
                        {term.term}
                        {term.duration ? (
                          <span className="ml-2 font-mono text-xs font-semibold text-[#7D1D25]">
                            · {term.duration}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[#7D1D25]">
                        {term.openingDate} → {term.closingDate} (Half-term: {term.halfTermBreak})
                      </p>
                      {term.holidayBreak && (
                        <p className="mt-0.5 text-xs font-medium text-[#0E233F]">{term.holidayBreak}</p>
                      )}
                      <p className="break-words text-xs text-[#4A5568]">{term.notes}</p>
                    </div>
                    <div className="flex shrink-0 gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTermId(term.id);
                          setTermName(term.term);
                          setTermOpen(term.openingDate);
                          setTermBreak(term.halfTermBreak);
                          setTermClose(term.closingDate);
                          setTermDuration(term.duration ?? '');
                          setTermHoliday(term.holidayBreak ?? '');
                          setTermNotes(term.notes);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateTermDates(termDates.filter((t) => t.id !== term.id));
                          onNotifySuccess(`Removed ${term.term} from calendar.`);
                        }}
                        aria-label={`Remove ${term.term}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'pathways' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-4">
            {pathways.map((pw) => (
              <button
                key={pw.id}
                type="button"
                onClick={() => selectPathwayForEdit(pw)}
                className={`w-full rounded-lg border p-4 text-left transition-colors ${
                  pw.id === activePathway?.id
                    ? 'border-[#7D1D25] bg-[#FDF5F5]'
                    : 'border-[#E4DFD5] bg-white hover:bg-[#FAF8F5]'
                }`}
              >
                <p className="font-mono text-xs font-semibold text-[#7D1D25]">{pw.index} · {pw.shortTitle}</p>
                <p className="mt-1 font-serif text-base font-bold text-[#0E233F]">{pw.name}</p>
                <p className="mt-1 text-xs text-[#4A5568]">{pw.highlightMetric}</p>
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSavePathway}
            className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD5] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Edit CBE Pathway Details
              </h2>
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Pathway</span>
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Full Pathway Title *</label>
                <input
                  type="text"
                  required
                  value={pwName}
                  onChange={(e) => setPwName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Short Label</label>
                <input
                  type="text"
                  value={pwShortTitle}
                  onChange={(e) => setPwShortTitle(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Highlight Metric</label>
              <input
                type="text"
                value={pwMetric}
                onChange={(e) => setPwMetric(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Description</label>
              <textarea
                rows={3}
                value={pwDesc}
                onChange={(e) => setPwDesc(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Specialized Tracks (comma-separated)</label>
              <input
                type="text"
                value={pwTracks}
                onChange={(e) => setPwTracks(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Pathway Subject Areas (comma-separated)</label>
              <input
                type="text"
                value={pwSubjects}
                onChange={(e) => setPwSubjects(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                Official Subject Combinations (one per line: CODE | Track | Subject 1, Subject 2, Subject 3)
              </label>
              <textarea
                rows={4}
                value={pwCombinationsText}
                onChange={(e) => setPwCombinationsText(e.target.value)}
                placeholder="ST1048 | Pure Sciences | Biology, Chemistry, Physics"
                className="mt-1 w-full rounded-md border border-[#D4CEC2] p-3 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Career Directions (comma-separated)</label>
              <input
                type="text"
                value={pwCareers}
                onChange={(e) => setPwCareers(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
              />
            </div>
          </form>
        </div>
      )}

      {subTab === 'faculty' && (
        <div className="space-y-8">
          {/* Academics Subpage Copy & Advisory CTA */}
          <form
            onSubmit={handleSaveAcademicsSettings}
            className="min-w-0 space-y-5 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] pb-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                  Academics Page Headers &amp; Advisory Banner
                </h2>
                <p className="text-xs text-[#4A5568]">
                  Edit every page banner heading, breadcrumb label, and the bottom consultation
                  CTA shown on the public Academics section.
                </p>
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded bg-[#0E233F] px-4 text-xs font-semibold text-white hover:bg-[#17365E] sm:self-auto"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Page Headings</span>
              </button>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {(
                [
                  { key: 'pathwaysHeader' as const, label: 'CBE Pathways Subpage' },
                  { key: 'departmentsHeader' as const, label: 'Departments & Teachers Subpage' },
                  { key: 'calendarHeader' as const, label: 'Term Dates & Routine Subpage' },
                ] as const
              ).map(({ key, label }) => {
                const sectionCopy = settingsDraft[key];
                return (
                  <div
                    key={key}
                    className="space-y-2 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4"
                  >
                    <p className="text-xs font-semibold text-[#7D1D25] uppercase">{label}</p>
                    <input
                      type="text"
                      value={sectionCopy.kicker}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          [key]: { ...prev[key], kicker: e.target.value },
                        }))
                      }
                      placeholder="Eyebrow kicker"
                      className="min-h-[36px] w-full rounded border border-[#D4CEC2] bg-white px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={sectionCopy.title}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          [key]: { ...prev[key], title: e.target.value },
                        }))
                      }
                      placeholder="Page headline"
                      className="min-h-[36px] w-full rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={sectionCopy.description}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          [key]: { ...prev[key], description: e.target.value },
                        }))
                      }
                      placeholder="Short introductory summary"
                      className="w-full rounded border border-[#D4CEC2] bg-white p-2 text-xs"
                    />
                    <input
                      type="text"
                      value={sectionCopy.breadcrumbLabel}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          [key]: { ...prev[key], breadcrumbLabel: e.target.value },
                        }))
                      }
                      placeholder="Breadcrumb label"
                      className="min-h-[36px] w-full rounded border border-[#D4CEC2] bg-white px-2.5 text-xs"
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid gap-3 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E233F]">
                  Faculty Advisory CTA Title
                </label>
                <input
                  type="text"
                  value={settingsDraft.advisoryTitle}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, advisoryTitle: e.target.value }))
                  }
                  className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E233F]">
                  Faculty Advisory CTA Description
                </label>
                <input
                  type="text"
                  value={settingsDraft.advisoryDescription}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      advisoryDescription: e.target.value,
                    }))
                  }
                  className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>
            </div>
          </form>

          {/* Academic Departments */}
          <div className="grid gap-6 border-t border-[#E4DFD5] pt-8 lg:grid-cols-12">
            <form
              onSubmit={handleAcDeptSubmit}
              className="min-w-0 space-y-3 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                {editingAcDeptId ? 'Edit Academic Department' : 'Add Academic Department'}
              </h2>
              <input
                type="text"
                required
                value={acDeptName}
                onChange={(e) => setAcDeptName(e.target.value)}
                placeholder="Department Title (e.g. Department of Sciences) *"
                className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={acDeptShort}
                  onChange={(e) => setAcDeptShort(e.target.value)}
                  placeholder="Short Tab Label (e.g. Sciences)"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
                <select
                  value={acDeptPathwayId}
                  onChange={(e) => {
                    const nextId = e.target.value as AcademicPathway['id'] | '';
                    setAcDeptPathwayId(nextId);
                    const matched = pathways.find((p) => p.id === nextId);
                    if (matched) {
                      setAcDeptPathway(`${matched.shortTitle} Pathway`);
                    }
                  }}
                  aria-label="CBE Pathway Link"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-2.5 text-xs"
                >
                  <option value="">Cross-Pathway / General</option>
                  {pathways.map((pw) => (
                    <option key={pw.id} value={pw.id}>
                      Link: {pw.shortTitle}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={acDeptPathway}
                onChange={(e) => setAcDeptPathway(e.target.value)}
                placeholder="Displayed Pathway Badge Text (e.g. STEM Pathway)"
                className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={acDeptHod}
                  onChange={(e) => setAcDeptHod(e.target.value)}
                  placeholder="Head of Department (HOD) *"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={acDeptOffice}
                  onChange={(e) => setAcDeptOffice(e.target.value)}
                  placeholder="Office / Lab Wing"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>
              <input
                type="text"
                value={acDeptSubjects}
                onChange={(e) => setAcDeptSubjects(e.target.value)}
                placeholder="Subjects Offered (comma-separated)"
                className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
              <textarea
                rows={2}
                value={acDeptSummary}
                onChange={(e) => setAcDeptSummary(e.target.value)}
                placeholder="Department Mandate & Summary"
                className="w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#0E233F] px-4 text-xs font-semibold text-white hover:bg-[#17365E]"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingAcDeptId ? 'Save Department' : 'Add Department'}</span>
                </button>
                {editingAcDeptId && (
                  <button
                    type="button"
                    onClick={resetAcDeptForm}
                    className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="min-w-0 rounded-lg border border-[#E4DFD5] bg-white lg:col-span-7">
              <div className="border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
                <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                  Academic Departments ({academicDepartments.length})
                </h2>
              </div>
              <div className="divide-y divide-[#E4DFD5]">
                {academicDepartments.map((dept) => {
                  const deptTeacherCount = subjectTeachers.filter(
                    (t) => t.departmentId === dept.id
                  ).length;
                  const linkedPathway = pathways.find((p) => p.id === dept.pathwayId);
                  return (
                    <div
                      key={dept.id}
                      className="flex flex-col justify-between gap-2 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#7D1D25]">
                          {dept.shortName} ·{' '}
                          {linkedPathway ? linkedPathway.shortTitle : dept.pathwayLabel} ·{' '}
                          {deptTeacherCount}{' '}
                          {deptTeacherCount === 1 ? 'teacher' : 'teachers'}
                        </p>
                        <p className="font-serif text-sm font-bold text-[#0E233F]">{dept.name}</p>
                        <p className="break-words text-xs text-[#4A5568]">
                          HOD: {dept.hodName} · {dept.subjects.join(' · ')} ({dept.officeLocation})
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1.5 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAcDeptId(dept.id);
                            setAcDeptName(dept.name);
                            setAcDeptShort(dept.shortName);
                            setAcDeptPathwayId(dept.pathwayId ?? '');
                            setAcDeptPathway(dept.pathwayLabel);
                            setAcDeptHod(dept.hodName);
                            setAcDeptOffice(dept.officeLocation);
                            setAcDeptSubjects(dept.subjects.join(', '));
                            setAcDeptSummary(dept.summary);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#0E233F]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDepartment(dept)}
                          aria-label={`Remove ${dept.shortName}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs text-[#7D1D25]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subject Teachers */}
          <div className="grid gap-6 border-t border-[#E4DFD5] pt-8 lg:grid-cols-12">
            <form
              onSubmit={handleTeacherSubmit}
              className="min-w-0 space-y-3 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                {editingTeacherId ? 'Edit Subject Teacher' : 'Add Subject Teacher'}
              </h2>
              <input
                type="text"
                required
                value={tchName}
                onChange={(e) => setTchName(e.target.value)}
                placeholder="Teacher Full Name (e.g. Mr. Peter Kiptoo Korir) *"
                className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={tchDeptId}
                  onChange={(e) => setTchDeptId(e.target.value)}
                  aria-label="Assigned Department"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-2.5 text-xs"
                >
                  {academicDepartments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shortName}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={tchRole}
                  onChange={(e) => setTchRole(e.target.value)}
                  placeholder="Role (e.g. Subject Teacher · Chemistry) *"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>
              <input
                type="text"
                value={tchSubjects}
                onChange={(e) => setTchSubjects(e.target.value)}
                placeholder="Subjects Taught (comma-separated, e.g. Chemistry, Physics)"
                className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
              <input
                type="text"
                value={tchQuals}
                onChange={(e) => setTchQuals(e.target.value)}
                placeholder="Academic Qualifications (e.g. B.Ed Science, Kenyatta University)"
                className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={tchResp}
                  onChange={(e) => setTchResp(e.target.value)}
                  placeholder="Club / House Role (optional)"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs sm:col-span-2"
                />
                <input
                  type="number"
                  min={1}
                  value={tchDisplayOrder}
                  onChange={(e) => setTchDisplayOrder(e.target.value)}
                  placeholder="Order #"
                  aria-label="Display order"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>

              {/* Teacher Portrait Uploader */}
              <div className="space-y-2 rounded-md border border-[#D4CEC2] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0E233F]">
                    Portrait Photo (Optional)
                  </span>
                  {tchPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setTchPhoto('');
                        setTchPhotoAlt('');
                        setTchPhotoNote(null);
                      }}
                      className="text-[11px] font-semibold text-[#7D1D25] hover:underline"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {tchPhoto ? (
                    <div className="aspect-[4/5] w-12 shrink-0 overflow-hidden rounded border border-[#E4DFD5] bg-[#FAF8F5]">
                      <ImageWithFallback
                        src={tchPhoto}
                        alt={tchPhotoAlt || tchName || 'Teacher portrait'}
                        fallbackTitle={tchName || 'Teacher'}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <label className="relative inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 overflow-hidden rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]">
                      <Upload className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                      <span>
                        {tchPhotoUploading ? 'Uploading...' : 'Upload Portrait Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={tchPhotoUploading}
                        onChange={(e) => void handleTeacherPhotoUpload(e)}
                        className="sr-only"
                      />
                    </label>
                    {tchPhotoNote && (
                      <p className="text-[11px] font-medium text-[#0F766E]">{tchPhotoNote}</p>
                    )}
                  </div>
                </div>
                <input
                  type="url"
                  value={tchPhoto}
                  onChange={(e) => setTchPhoto(e.target.value)}
                  placeholder="Or paste HTTPS portrait URL (leaves initials badge if empty)"
                  className="min-h-[34px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs"
                />
                {tchPhoto && (
                  <input
                    type="text"
                    value={tchPhotoAlt}
                    onChange={(e) => setTchPhotoAlt(e.target.value)}
                    placeholder="Portrait description for accessibility (alt text)"
                    className="min-h-[34px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0E233F]">
                  <input
                    type="checkbox"
                    checked={tchIsHod}
                    onChange={(e) => setTchIsHod(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D4CEC2] accent-[#7D1D25]"
                  />
                  <span>Head of Department (HOD)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0E233F]">
                  <input
                    type="checkbox"
                    checked={tchIsVisible}
                    onChange={(e) => setTchIsVisible(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D4CEC2] accent-[#0E233F]"
                  />
                  <span>Visible on Website</span>
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white hover:bg-[#61141B]"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingTeacherId ? 'Save Teacher' : 'Add Teacher'}</span>
                </button>
                {editingTeacherId && (
                  <button
                    type="button"
                    onClick={resetTeacherForm}
                    className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="min-w-0 rounded-lg border border-[#E4DFD5] bg-white lg:col-span-7">
              <div className="space-y-3 border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                    Subject Teachers Directory ({filteredDirectoryTeachers.length} of{' '}
                    {subjectTeachers.length})
                  </h2>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={tchFilterDeptId}
                    onChange={(e) => setTchFilterDeptId(e.target.value)}
                    aria-label="Filter directory by department"
                    className="min-h-[38px] rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs"
                  >
                    <option value="All">All Departments ({subjectTeachers.length})</option>
                    {academicDepartments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.shortName} (
                        {subjectTeachers.filter((t) => t.departmentId === d.id).length})
                      </option>
                    ))}
                  </select>
                  <div className="relative min-w-0">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={tchSearch}
                      onChange={(e) => setTchSearch(e.target.value)}
                      placeholder="Filter teacher, subject, or club..."
                      aria-label="Filter teachers directory"
                      className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] pr-2.5 pl-8 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="max-h-[580px] divide-y divide-[#E4DFD5] overflow-y-auto">
                {filteredDirectoryTeachers.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-[#4A5568] sm:px-6">
                    No teachers match the selected department or search filter.
                  </p>
                ) : (
                  filteredDirectoryTeachers.map((teacher) => {
                    const deptLabel =
                      academicDepartments.find((d) => d.id === teacher.departmentId)?.shortName ??
                      teacher.departmentId;
                    const isVisible = teacher.isVisible !== false;
                    return (
                      <div
                        key={teacher.id}
                        className={`flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 ${
                          isVisible ? '' : 'bg-[#FAF8F5] opacity-75'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {teacher.photo ? (
                            <div className="aspect-[4/5] w-11 shrink-0 overflow-hidden rounded border border-[#E4DFD5] bg-[#FAF8F5]">
                              <ImageWithFallback
                                src={teacher.photo}
                                alt={teacher.photoAlt || teacher.name}
                                fallbackTitle={teacher.name}
                                className="h-full w-full object-cover object-top"
                              />
                            </div>
                          ) : (
                            <div
                              aria-hidden="true"
                              className="flex aspect-[4/5] w-11 shrink-0 items-center justify-center rounded border border-[#E4DFD5] bg-[#0E233F] font-serif text-xs font-bold text-white"
                            >
                              {teacher.name
                                .split(/\s+/)
                                .filter((p) => !/^(mr|mrs|ms|dr)\.?$/i.test(p))
                                .slice(0, 2)
                                .map((p) => p[0])
                                .join('')
                                .toUpperCase() || 'IM'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#7D1D25]">
                              {deptLabel} · {teacher.role}
                              {teacher.isHod ? ' · HOD' : ''}
                              {!isVisible ? ' · Hidden' : ''}
                              {typeof teacher.displayOrder === 'number'
                                ? ` · #${teacher.displayOrder}`
                                : ''}
                            </p>
                            <p className="break-words font-serif text-sm font-bold text-[#0E233F]">
                              {teacher.name}
                            </p>
                            <p className="break-words text-xs text-[#4A5568]">
                              Subjects: {teacher.subjects.join(' · ')}
                              {teacher.responsibility ? ` · ${teacher.responsibility}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 gap-1.5 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => {
                              const nextVisible = !isVisible;
                              onUpdateSubjectTeachers(
                                subjectTeachers.map((t) =>
                                  t.id === teacher.id ? { ...t, isVisible: nextVisible } : t
                                )
                              );
                              onNotifySuccess(
                                nextVisible
                                  ? `Published “${teacher.name}” on the public website.`
                                  : `Hidden “${teacher.name}” from the public directory.`,
                                {
                                  action: 'Toggled Teacher Visibility',
                                  section: 'Academics & Teachers',
                                }
                              );
                            }}
                            title={isVisible ? 'Hide from public page' : 'Show on public page'}
                            aria-label={isVisible ? `Hide ${teacher.name}` : `Show ${teacher.name}`}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs text-[#0E233F]"
                          >
                            {isVisible ? (
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeacherId(teacher.id);
                              setTchName(teacher.name);
                              setTchDeptId(teacher.departmentId);
                              setTchRole(teacher.role);
                              setTchSubjects(teacher.subjects.join(', '));
                              setTchQuals(teacher.qualifications);
                              setTchResp(teacher.responsibility ?? '');
                              setTchPhoto(teacher.photo ?? '');
                              setTchPhotoAlt(teacher.photoAlt ?? '');
                              setTchPhotoNote(null);
                              setTchIsHod(Boolean(teacher.isHod));
                              setTchIsVisible(teacher.isVisible !== false);
                              setTchDisplayOrder(
                                typeof teacher.displayOrder === 'number'
                                  ? String(teacher.displayOrder)
                                  : ''
                              );
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#0E233F]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSubjectTeachers(
                                subjectTeachers.filter((t) => t.id !== teacher.id)
                              );
                              if (editingTeacherId === teacher.id) {
                                resetTeacherForm();
                              }
                              onNotifySuccess(`Removed teacher “${teacher.name}”.`);
                            }}
                            aria-label={`Remove ${teacher.name}`}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs text-[#7D1D25]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'schedule-houses' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                Daily School Routine ({dailyTimetable.length} slots)
              </h2>
              <div className="space-y-2">
                {dailyTimetable.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex flex-col justify-between gap-2 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-3 sm:flex-row sm:items-start"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-semibold text-[#7D1D25]">{slot.time}</p>
                      <p className="text-sm font-semibold text-[#0E233F]">{slot.activity}</p>
                      <p className="text-xs text-[#4A5568]">{slot.details}</p>
                    </div>
                    <div className="flex shrink-0 gap-1.5 self-end sm:self-start">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlotId(slot.id);
                          setSlotTime(slot.time);
                          setSlotActivity(slot.activity);
                          setSlotDetails(slot.details);
                        }}
                        aria-label={`Edit ${slot.activity}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateDailyTimetable(dailyTimetable.filter((s) => s.id !== slot.id));
                          if (editingSlotId === slot.id) {
                            setEditingSlotId(null);
                            setSlotTime('');
                            setSlotActivity('');
                            setSlotDetails('');
                          }
                          onNotifySuccess('Removed timetable slot.');
                        }}
                        aria-label={`Remove ${slot.activity}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white px-2.5 text-xs text-[#7D1D25]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-[#E4DFD5] pt-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={slotTime}
                    onChange={(e) => setSlotTime(e.target.value)}
                    placeholder="Time e.g. 08:20 – 09:40"
                    className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={slotActivity}
                    onChange={(e) => setSlotActivity(e.target.value)}
                    placeholder="Activity e.g. Lessons 1 & 2 (Academic Instruction)"
                    className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={slotDetails}
                    onChange={(e) => setSlotDetails(e.target.value)}
                    placeholder="Details e.g. Two 40-minute curriculum lessons"
                    className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!slotTime.trim() || !slotActivity.trim()) {
                          onNotifyError('Please enter both slot time and activity title.');
                          return;
                        }
                        const payload: TimetableSlot = {
                          id: editingSlotId ?? `slot-${Date.now()}`,
                          time: slotTime.trim(),
                          activity: slotActivity.trim(),
                          details: slotDetails.trim(),
                        };
                        const next = editingSlotId
                          ? dailyTimetable.map((s) => (s.id === editingSlotId ? payload : s))
                          : [...dailyTimetable, payload];
                        onUpdateDailyTimetable(next);
                        setEditingSlotId(null);
                        setSlotTime('');
                        setSlotActivity('');
                        setSlotDetails('');
                        onNotifySuccess(
                          editingSlotId ? 'Updated timetable slot.' : 'Added timetable slot.'
                        );
                      }}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded bg-[#0E233F] px-3.5 text-xs font-semibold text-white sm:flex-none"
                    >
                      {editingSlotId ? (
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{editingSlotId ? 'Update Slot' : 'Add Slot'}</span>
                    </button>
                    {editingSlotId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlotId(null);
                          setSlotTime('');
                          setSlotActivity('');
                          setSlotDetails('');
                        }}
                        className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                Boarding &amp; Inter-House System ({boardingHouses.length})
              </h2>
              <div className="space-y-2">
                {boardingHouses.map((house) => (
                  <div
                    key={house.id}
                    className="flex flex-col justify-between gap-2 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-3 sm:flex-row sm:items-start"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#7D1D25]">
                        {house.colour} · {house.motto}
                      </p>
                      <p className="font-serif text-sm font-bold text-[#0E233F]">{house.name}</p>
                      <p className="text-xs text-[#4A5568]">{house.description}</p>
                    </div>
                    <div className="flex shrink-0 gap-1.5 self-end sm:self-start">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHouseId(house.id);
                          setHouseName(house.name);
                          setHouseColour(house.colour);
                          setHouseMotto(house.motto);
                          setHouseDesc(house.description);
                        }}
                        aria-label={`Edit ${house.name}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateBoardingHouses(boardingHouses.filter((h) => h.id !== house.id));
                          if (editingHouseId === house.id) {
                            setEditingHouseId(null);
                            setHouseName('');
                            setHouseColour('');
                            setHouseMotto('');
                            setHouseDesc('');
                          }
                          onNotifySuccess(`Removed ${house.name}.`);
                        }}
                        aria-label={`Remove ${house.name}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white px-2.5 text-xs text-[#7D1D25]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-[#E4DFD5] pt-4">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={houseName}
                    onChange={(e) => setHouseName(e.target.value)}
                    placeholder="House name"
                    className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={houseColour}
                    onChange={(e) => setHouseColour(e.target.value)}
                    placeholder="Colour"
                    className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={houseMotto}
                    onChange={(e) => setHouseMotto(e.target.value)}
                    placeholder="House motto"
                    className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={houseDesc}
                    onChange={(e) => setHouseDesc(e.target.value)}
                    placeholder="House summary"
                    className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-3 text-xs"
                  />
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!houseName.trim()) {
                          onNotifyError('Please enter the boarding house name.');
                          return;
                        }
                        const payload: BoardingHouseItem = {
                          id: editingHouseId ?? `house-${Date.now()}`,
                          name: houseName.trim(),
                          colour: houseColour.trim() || 'House Banner',
                          motto: houseMotto.trim() || 'Inyuat',
                          description: houseDesc.trim(),
                        };
                        const next = editingHouseId
                          ? boardingHouses.map((h) => (h.id === editingHouseId ? payload : h))
                          : [...boardingHouses, payload];
                        onUpdateBoardingHouses(next);
                        setEditingHouseId(null);
                        setHouseName('');
                        setHouseColour('');
                        setHouseMotto('');
                        setHouseDesc('');
                        onNotifySuccess(
                          editingHouseId
                            ? `Updated ${payload.name}.`
                            : `Added ${payload.name}.`
                        );
                      }}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded bg-[#0E233F] px-3.5 text-xs font-semibold text-white sm:flex-none"
                    >
                      {editingHouseId ? (
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{editingHouseId ? 'Update House' : 'Add House'}</span>
                    </button>
                    {editingHouseId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHouseId(null);
                          setHouseName('');
                          setHouseColour('');
                          setHouseMotto('');
                          setHouseDesc('');
                        }}
                        className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Student Societies & Afternoon Clubs */}
          <div className="space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                Student Societies, Clubs &amp; Athletics ({studentSocieties.length})
              </h2>
              <p className="text-xs text-[#4A5568]">
                Displayed in the Afternoon Clubs &amp; Competitive Teams directory on the Campus Life page.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {studentSocieties.map((club) => (
                <div
                  key={club.id}
                  className="flex flex-col justify-between gap-3 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-3.5 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-semibold text-[#7D1D25]">
                      {club.schedule}
                    </p>
                    <p className="mt-0.5 font-serif text-sm font-bold text-[#0E233F]">
                      {club.name}
                    </p>
                    <p className="mt-1 text-xs text-[#4A5568]">{club.description}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSocietyId(club.id);
                        setSocietyName(club.name);
                        setSocietySchedule(club.schedule);
                        setSocietyDesc(club.description);
                      }}
                      aria-label={`Edit ${club.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#0E233F]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStudentSocieties(
                          studentSocieties.filter((item) => item.id !== club.id)
                        );
                        if (editingSocietyId === club.id) {
                          setEditingSocietyId(null);
                          setSocietyName('');
                          setSocietySchedule('');
                          setSocietyDesc('');
                        }
                        onNotifySuccess(`Removed society “${club.name}”.`);
                      }}
                      aria-label={`Remove ${club.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white px-2.5 text-xs text-[#7D1D25]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-[#E4DFD5] pt-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={societyName}
                  onChange={(e) => setSocietyName(e.target.value)}
                  placeholder="Club or society name *"
                  className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                />
                <input
                  type="text"
                  value={societySchedule}
                  onChange={(e) => setSocietySchedule(e.target.value)}
                  placeholder="Meeting schedule (e.g. Wednesdays · 4:00 PM)"
                  className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={societyDesc}
                  onChange={(e) => setSocietyDesc(e.target.value)}
                  placeholder="Club activities and competition goals"
                  className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-3 text-xs"
                />
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!societyName.trim()) {
                        onNotifyError('Please enter a club or society name.');
                        return;
                      }
                      const payload: StudentSocietyItem = {
                        id: editingSocietyId ?? `society-${Date.now()}`,
                        name: societyName.trim(),
                        schedule: societySchedule.trim() || 'Fridays · 4:00 PM',
                        description: societyDesc.trim(),
                      };
                      const next = editingSocietyId
                        ? studentSocieties.map((item) =>
                            item.id === editingSocietyId ? payload : item
                          )
                        : [...studentSocieties, payload];
                      onUpdateStudentSocieties(next);
                      setEditingSocietyId(null);
                      setSocietyName('');
                      setSocietySchedule('');
                      setSocietyDesc('');
                      onNotifySuccess(
                        editingSocietyId
                          ? `Updated club “${payload.name}”.`
                          : `Added club “${payload.name}”.`,
                        { action: 'Updated Student Societies', section: 'Campus Life' }
                      );
                    }}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white sm:flex-none"
                  >
                    {editingSocietyId ? (
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{editingSocietyId ? 'Update Club' : 'Add Club'}</span>
                  </button>
                  {editingSocietyId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSocietyId(null);
                        setSocietyName('');
                        setSocietySchedule('');
                        setSocietyDesc('');
                      }}
                      className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'depts-faqs' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
            <h2 className="font-serif text-lg font-bold text-[#0E233F]">
              Departmental Contacts ({departmentContacts.length})
            </h2>
            <div className="space-y-2">
              {departmentContacts.map((dept) => (
                <div
                  key={dept.id}
                  className="flex flex-col justify-between gap-2 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-3 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#0E233F]">{dept.office}</p>
                    <p className="text-xs text-[#4A5568]">
                      {dept.contactPerson} · {dept.hours}
                    </p>
                    <p className="break-all font-mono text-xs text-[#7D1D25]">
                      {dept.phone} · {dept.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDeptId(dept.id);
                        setDeptOffice(dept.office);
                        setDeptPerson(dept.contactPerson);
                        setDeptHours(dept.hours);
                        setDeptPhone(dept.phone);
                        setDeptEmail(dept.email);
                      }}
                      aria-label={`Edit ${dept.office}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#0E233F]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDepartmentContacts(departmentContacts.filter((d) => d.id !== dept.id));
                        if (editingDeptId === dept.id) {
                          setEditingDeptId(null);
                          setDeptOffice('');
                          setDeptPerson('');
                          setDeptPhone('');
                          setDeptEmail('');
                          setDeptHours('Mon – Fri · 8:00 AM – 4:30 PM');
                        }
                        onNotifySuccess(`Removed ${dept.office}.`);
                      }}
                      aria-label={`Remove ${dept.office}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white px-2.5 text-xs text-[#7D1D25]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-[#E4DFD5] pt-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={deptOffice}
                  onChange={(e) => setDeptOffice(e.target.value)}
                  placeholder="Office / Department"
                  className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                />
                <input
                  type="text"
                  value={deptPerson}
                  onChange={(e) => setDeptPerson(e.target.value)}
                  placeholder="Contact Person"
                  className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                />
                <input
                  type="text"
                  value={deptPhone}
                  onChange={(e) => setDeptPhone(e.target.value)}
                  placeholder="Phone"
                  className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                />
                <input
                  type="email"
                  value={deptEmail}
                  onChange={(e) => setDeptEmail(e.target.value)}
                  placeholder="Email"
                  className="min-h-[38px] rounded border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={deptHours}
                  onChange={(e) => setDeptHours(e.target.value)}
                  placeholder="Office hours"
                  className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-3 text-xs"
                />
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!deptOffice.trim()) {
                        onNotifyError('Please enter an office or department name.');
                        return;
                      }
                      const payload: DepartmentContact = {
                        id: editingDeptId ?? `dept-${Date.now()}`,
                        office: deptOffice.trim(),
                        contactPerson: deptPerson.trim(),
                        hours: deptHours.trim(),
                        phone: deptPhone.trim(),
                        email: deptEmail.trim(),
                      };
                      const next = editingDeptId
                        ? departmentContacts.map((d) => (d.id === editingDeptId ? payload : d))
                        : [...departmentContacts, payload];
                      onUpdateDepartmentContacts(next);
                      setEditingDeptId(null);
                      setDeptOffice('');
                      setDeptPerson('');
                      setDeptPhone('');
                      setDeptEmail('');
                      setDeptHours('Mon – Fri · 8:00 AM – 4:30 PM');
                      onNotifySuccess(
                        editingDeptId
                          ? `Updated ${payload.office}.`
                          : 'Added department contact.'
                      );
                    }}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded bg-[#0E233F] px-3.5 text-xs font-semibold text-white sm:flex-none"
                  >
                    {editingDeptId ? (
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{editingDeptId ? 'Update Office' : 'Add Office'}</span>
                  </button>
                  {editingDeptId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDeptId(null);
                        setDeptOffice('');
                        setDeptPerson('');
                        setDeptPhone('');
                        setDeptEmail('');
                        setDeptHours('Mon – Fri · 8:00 AM – 4:30 PM');
                      }}
                      className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
            <h2 className="font-serif text-lg font-bold text-[#0E233F]">
              Admissions FAQs ({admissionsFaqs.length})
            </h2>
            <form onSubmit={handleFaqSubmit} className="space-y-3 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={faqCategory}
                  onChange={(e) => setFaqCategory(e.target.value as AdmissionsFaqCategory)}
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                >
                  <option value="Enrollment Process">Enrollment Process</option>
                  <option value="Documents Required">Documents Required</option>
                  <option value="School Policies">School Policies</option>
                </select>
                <input
                  type="text"
                  required
                  value={faqQuestion}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                  placeholder="FAQ Question *"
                  className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>
              <textarea
                rows={2}
                required
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                placeholder="Official FAQ Answer *"
                className="w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingFaqId ? 'Update FAQ' : 'Add FAQ'}</span>
                </button>
                {editingFaqId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFaqId(null);
                      setFaqQuestion('');
                      setFaqAnswer('');
                    }}
                    className="min-h-[38px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="max-h-96 space-y-2 overflow-y-auto">
              {admissionsFaqs.map((faq) => (
                <div
                  key={faq.id}
                  className="flex flex-col justify-between gap-2 rounded border border-[#E4DFD5] p-3 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#7D1D25]">{faq.category}</p>
                    <p className="break-words text-xs font-bold text-[#0E233F]">{faq.question}</p>
                    <p className="mt-1 break-words text-xs text-[#4A5568]">{faq.answer}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFaqId(faq.id);
                        setFaqCategory(faq.category);
                        setFaqQuestion(faq.question);
                        setFaqAnswer(faq.answer);
                      }}
                      aria-label={`Edit FAQ ${faq.question}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] text-[#0E233F]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateAdmissionsFaqs(admissionsFaqs.filter((q) => q.id !== faq.id));
                        onNotifySuccess('Removed FAQ item.');
                      }}
                      aria-label={`Remove FAQ ${faq.question}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] text-[#7D1D25]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
