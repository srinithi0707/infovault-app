export type EducationInstitutionTypeKey =
  | 'schools'
  | 'colleges'
  | 'universities'
  | 'coaching'
  | 'skill_training'
  | 'arts_music'
  | 'sports_academies'
  | 'other_education';

export interface EducationFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
  section: 'specific' | 'courses' | 'facilities' | 'timings' | 'admission';
}

export interface InstitutionAchievementItem {
  id: string;
  title: string;
  description: string;
  dateOrYear: string;
  image?: string | null;
}

export const MAX_INSTITUTION_ACHIEVEMENTS = 5;

export const EDUCATION_SUPPORTED_LOCATIONS = [
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

export interface EducationMainTypeDef {
  key: EducationInstitutionTypeKey;
  label: string;
  subtitle: string;
  icon: string;
  subcategories: string[];
}

export const EDUCATION_INSTITUTION_TYPES: EducationMainTypeDef[] = [
  {
    key: 'schools',
    label: 'Schools',
    subtitle: 'Govt, Private, CBSE, ICSE, International & Special Schools',
    icon: 'school',
    subcategories: [
      'Government Schools',
      'Government Aided Schools',
      'Private Schools',
      'Matriculation Schools',
      'CBSE Schools',
      'ICSE Schools',
      'International Schools',
      'Higher Secondary Schools',
      'Primary Schools',
      'Middle Schools',
      'Nursery Schools',
      'Kindergarten',
      'Play Schools',
      'Montessori Schools',
      'Special Education Schools',
      'Residential Schools',
      'Boarding Schools',
      'Girls Schools',
      'Boys Schools',
    ],
  },
  {
    key: 'colleges',
    label: 'Colleges & Higher Education',
    subtitle: 'Arts & Science, Engineering, Medical, Polytechnic & ITI',
    icon: 'graduation-cap',
    subcategories: [
      'Arts & Science Colleges',
      'Engineering Colleges',
      'Medical Colleges',
      'Nursing Colleges',
      'Polytechnic Colleges',
      'ITI Institutions',
      'Teacher Training Institutions',
      'B.Ed Colleges',
      'Agriculture Colleges',
      'Veterinary Colleges',
      'Pharmacy Colleges',
      'Law Colleges',
      'Management Colleges',
      'Commerce Colleges',
      'Computer Science Colleges',
      'Paramedical Colleges',
      'Open Universities',
      'Distance Education Centres',
    ],
  },
  {
    key: 'universities',
    label: 'Universities',
    subtitle: 'State, Central, Private, Deemed & Open Universities',
    icon: 'graduation-cap',
    subcategories: [
      'State Universities',
      'Central Universities',
      'Private Universities',
      'Deemed Universities',
      'Open Universities',
      'Technical Universities',
      'Agricultural Universities',
      'Medical Universities',
    ],
  },
  {
    key: 'coaching',
    label: 'Coaching & Tuition Centres',
    subtitle: 'School Tuition, NEET, JEE, TNPSC, UPSC & Spoken English',
    icon: 'book-open',
    subcategories: [
      'School Tuition Centres',
      'Home Tuition',
      'NEET Coaching',
      'JEE Coaching',
      'TNPSC Coaching',
      'UPSC Coaching',
      'Banking Exam Coaching',
      'SSC Coaching',
      'Railway Exam Coaching',
      'Police Exam Coaching',
      'Defence Exam Coaching',
      'Government Exam Coaching',
      'Spoken English Centres',
      'Hindi Training Centres',
      'Language Training Centres',
      'Abacus Centres',
      'Vedic Maths Centres',
      'Competitive Exam Coaching',
    ],
  },
  {
    key: 'skill_training',
    label: 'Skill Development & Training Institutions',
    subtitle: 'Computer, Programming, Design, Tailoring & Vocational',
    icon: 'wrench',
    subcategories: [
      'Computer Training Centres',
      'Tally Training',
      'Programming Training',
      'Web Development Training',
      'Digital Marketing Training',
      'Graphic Design Training',
      'Hardware & Networking Training',
      'AI & Data Science Training',
      'CAD Training',
      'Accounting Training',
      'Typing Institutes',
      'DTP Training',
      'Sewing & Tailoring Training',
      'Beautician Training',
      'Fashion Design Training',
      'Photography Training',
      'Animation Training',
      'Vocational Training',
    ],
  },
  {
    key: 'arts_music',
    label: 'Arts & Music Academies',
    subtitle: 'Music, Dance, Bharatanatyam, Drawing, Yoga & Martial Arts',
    icon: 'sparkles',
    subcategories: [
      'Music Schools',
      'Dance Academies',
      'Bharatanatyam Academies',
      'Drawing & Painting Classes',
      'Art Academies',
      'Keyboard Classes',
      'Guitar Classes',
      'Vocal Music Classes',
      'Yoga Centres',
      'Karate Training',
      'Silambam Training',
      'Martial Arts Academies',
      'Cricket Academies',
      'Football Academies',
      'Badminton Academies',
      'Chess Academies',
      'Swimming Academies',
      'Gymnastics Academies',
    ],
  },
  {
    key: 'sports_academies',
    label: 'Sports Academies',
    subtitle: 'Cricket, Football, Badminton, Athletics, Silambam & More',
    icon: 'trophy',
    subcategories: [
      'Cricket',
      'Football',
      'Badminton',
      'Tennis',
      'Volleyball',
      'Basketball',
      'Chess',
      'Athletics',
      'Swimming',
      'Martial Arts',
      'Silambam',
      'Karate',
      'Gymnastics',
      'Other Sports',
    ],
  },
  {
    key: 'other_education',
    label: 'Other Educational Institutions',
    subtitle: 'Libraries, Study Centres, Research & Study Abroad',
    icon: 'building-2',
    subcategories: [
      'Libraries',
      'Reading Rooms',
      'Study Centres',
      'Research Institutions',
      'Educational Trusts',
      'Educational Foundations',
      'Special Needs Learning Centres',
      'Career Guidance Centres',
      'Study Abroad Consultancies',
      'Overseas Education Centres',
      'Student Hostels',
      'Educational Counselling Centres',
    ],
  },
];

export const EDUCATION_FIELD_SCHEMAS: Record<
  EducationInstitutionTypeKey,
  EducationFieldDef[]
> = {
  schools: [
    { key: 'schoolType', label: 'School Type', placeholder: 'e.g., CBSE / Matriculation / Govt Aided', section: 'specific' },
    { key: 'boardAffiliation', label: 'Board Affiliation', placeholder: 'e.g., CBSE / State Board / ICSE', section: 'specific' },
    { key: 'affiliationNumber', label: 'Affiliation Number (optional)', placeholder: 'Board affiliation code', section: 'specific' },
    { key: 'classesAvailable', label: 'Classes Available', placeholder: 'e.g., LKG to 12th Standard', section: 'courses' },
    { key: 'mediumOfInstruction', label: 'Medium of Instruction', placeholder: 'e.g., English / Tamil / Bilingual', section: 'specific' },
    { key: 'genderType', label: 'Gender Type', placeholder: 'Boys / Girls / Co-education', section: 'specific' },
    { key: 'dayOrResidential', label: 'Day School / Residential', placeholder: 'Day School / Residential / Both', section: 'specific' },
    { key: 'academicYear', label: 'Academic Year', placeholder: 'e.g., 2026-2027', section: 'specific' },
    { key: 'principalName', label: 'Principal Name', placeholder: 'Principal full name', section: 'specific' },
    { key: 'correspondentName', label: 'Correspondent Name', placeholder: 'Correspondent full name', section: 'specific' },
    { key: 'schoolTimings', label: 'School Timings', placeholder: 'e.g., 8:45 AM - 3:45 PM', section: 'timings' },
    { key: 'admissionInformation', label: 'Admission Information', placeholder: 'Admission dates, age criteria, documents required', multiline: true, section: 'admission' },
    { key: 'laboratoryFacilities', label: 'Laboratory Facilities', placeholder: 'Physics, Chemistry, Biology labs', section: 'facilities' },
    { key: 'libraryFacilities', label: 'Library Facilities', placeholder: 'Library details & book collection', section: 'facilities' },
    { key: 'computerLab', label: 'Computer Lab', placeholder: 'Smart classrooms & computer lab details', section: 'facilities' },
    { key: 'playground', label: 'Playground', placeholder: 'Sports ground & indoor games', section: 'facilities' },
    { key: 'transportationFacilities', label: 'Transportation Facilities', placeholder: 'School bus routes covered', section: 'facilities' },
    { key: 'hostelFacilities', label: 'Hostel Facilities (if available)', placeholder: 'Boys/Girls hostel availability', section: 'facilities' },
    { key: 'facilities', label: 'Other Facilities', placeholder: 'RO water, CCTV, medical room, auditorium...', multiline: true, section: 'facilities' },
    { key: 'extracurricularActivities', label: 'Extracurricular Activities', placeholder: 'NCC, NSS, Scouts, Clubs, Sports...', multiline: true, section: 'courses' },
    { key: 'examinationInfo', label: 'Examination / Academic Information', placeholder: 'Board results, assessments, olympiads', multiline: true, section: 'specific' },
    { key: 'feeInformation', label: 'Fee Information (optional)', placeholder: 'Approximate annual fee or scholarship info', multiline: true, section: 'admission' },
  ],
  colleges: [
    { key: 'collegeType', label: 'College Type', placeholder: 'e.g., Autonomous / Aided / Self-Financing', section: 'specific' },
    { key: 'universityAffiliation', label: 'University Affiliation', placeholder: 'e.g., Anna University / Bharathiar University', section: 'specific' },
    { key: 'accreditationInformation', label: 'Accreditation Information', placeholder: 'e.g., NAAC A+ / NBA Accredited', section: 'specific' },
    { key: 'approvalDetails', label: 'Approval Details', placeholder: 'e.g., AICTE / UGC / NMC / INC', section: 'specific' },
    { key: 'principalName', label: 'Principal Name', placeholder: 'Principal / Dean name', section: 'specific' },
    { key: 'undergraduateCourses', label: 'Undergraduate Courses', placeholder: 'e.g., B.E CSE, B.Sc CS, B.Com, B.A', multiline: true, section: 'courses' },
    { key: 'postgraduateCourses', label: 'Postgraduate Courses', placeholder: 'e.g., M.E, M.Sc, MBA, MCA', multiline: true, section: 'courses' },
    { key: 'departments', label: 'Departments', placeholder: 'List of academic departments', multiline: true, section: 'courses' },
    { key: 'collegeTimings', label: 'College Timings', placeholder: 'e.g., 9:00 AM - 4:00 PM', section: 'timings' },
    { key: 'admissionProcess', label: 'Admission Process', placeholder: 'TNEA / TANCET / Merit / Direct admission steps', multiline: true, section: 'admission' },
    { key: 'eligibilityDetails', label: 'Eligibility Details', placeholder: 'Minimum qualification & cut-off requirements', multiline: true, section: 'admission' },
    { key: 'scholarshipInformation', label: 'Scholarship Information', placeholder: 'Govt & management scholarships', multiline: true, section: 'admission' },
    { key: 'placementInformation', label: 'Placement Information', placeholder: 'Placement cell, top recruiters, training', multiline: true, section: 'specific' },
    { key: 'hostelFacilities', label: 'Hostel Facilities', placeholder: 'Hostel capacity & amenities', section: 'facilities' },
    { key: 'library', label: 'Library', placeholder: 'Central library, digital journals', section: 'facilities' },
    { key: 'laboratories', label: 'Laboratories', placeholder: 'Research & department labs', section: 'facilities' },
    { key: 'campusFacilities', label: 'Campus Facilities', placeholder: 'Wi-Fi campus, cafeteria, auditorium, sports', multiline: true, section: 'facilities' },
    { key: 'transportation', label: 'Transportation', placeholder: 'College bus routes', section: 'facilities' },
  ],
  universities: [
    { key: 'universityType', label: 'University Type', placeholder: 'State / Central / Private / Deemed / Open University', section: 'specific' },
    { key: 'accreditationInformation', label: 'Accreditation & Approvals', placeholder: 'e.g., NAAC A++, UGC, AICTE', section: 'specific' },
    { key: 'coursesOffered', label: 'Courses Offered', placeholder: 'UG, PG, Ph.D, Research & Diploma programs', multiline: true, section: 'courses' },
    { key: 'departments', label: 'Departments / Faculties', placeholder: 'Engineering, Science, Arts, Management, Law...', multiline: true, section: 'courses' },
    { key: 'admissionProcess', label: 'Admission Process', placeholder: 'Entrance exams, merit & counselling details', multiline: true, section: 'admission' },
    { key: 'campusFacilities', label: 'Campus & Research Facilities', placeholder: 'Central library, labs, hostels, sports complex', multiline: true, section: 'facilities' },
  ],
  coaching: [
    { key: 'coachingType', label: 'Coaching Type', placeholder: 'e.g., Competitive Exam / Academic Tuition', section: 'specific' },
    { key: 'examsSubjectsCovered', label: 'Exams / Subjects Covered', placeholder: 'e.g., NEET, JEE, TNPSC Group 1/2/4, Maths & Science', multiline: true, section: 'courses' },
    { key: 'classesOffered', label: 'Classes Offered', placeholder: 'e.g., Class 6-12, Crash Course, Test Series', multiline: true, section: 'courses' },
    { key: 'deliveryMode', label: 'Online / Offline Classes', placeholder: 'Offline / Online / Hybrid', section: 'specific' },
    { key: 'batchTimings', label: 'Batch Timings', placeholder: 'e.g., Morning 6-8 AM, Evening 5-8 PM, Weekend', section: 'timings' },
    { key: 'facultyInformation', label: 'Faculty Information', placeholder: 'Subject experts & years of teaching experience', multiline: true, section: 'specific' },
    { key: 'courseDuration', label: 'Course Duration', placeholder: 'e.g., 3 months / 6 months / 1 year', section: 'specific' },
    { key: 'studyMaterials', label: 'Study Materials', placeholder: 'Printed notes, mock tests, question banks', section: 'facilities' },
    { key: 'facilities', label: 'Facilities', placeholder: 'AC classrooms, doubt-clearing desk, library', multiline: true, section: 'facilities' },
    { key: 'admissionInformation', label: 'Admission Information', placeholder: 'Enrollment process & demo class info', multiline: true, section: 'admission' },
    { key: 'feeDetails', label: 'Fee Details (optional)', placeholder: 'Course fee structure / installment options', multiline: true, section: 'admission' },
  ],
  skill_training: [
    { key: 'trainingCategory', label: 'Training Category', placeholder: 'e.g., IT & Software / Vocational / Design', section: 'specific' },
    { key: 'coursesOffered', label: 'Courses Offered', placeholder: 'List all training courses & modules', multiline: true, section: 'courses' },
    { key: 'trainingMode', label: 'Training Mode', placeholder: 'Classroom / Practical Lab / Online / Hybrid', section: 'specific' },
    { key: 'courseDuration', label: 'Course Duration', placeholder: 'e.g., 6 weeks / 3 months / 6 months', section: 'specific' },
    { key: 'certificationDetails', label: 'Certification Details', placeholder: 'Govt / ISO / Industry recognized certificate', section: 'specific' },
    { key: 'practicalTrainingFacilities', label: 'Practical Training Facilities', placeholder: '1:1 systems, workshops, live projects', multiline: true, section: 'facilities' },
    { key: 'trainerInformation', label: 'Trainer Information', placeholder: 'Certified trainers & industry background', multiline: true, section: 'specific' },
    { key: 'placementAssistance', label: 'Placement Assistance', placeholder: 'Resume prep, mock interviews, job referrals', section: 'specific' },
    { key: 'batchTimings', label: 'Batch Timings', placeholder: 'Regular, fast-track & weekend batches', section: 'timings' },
    { key: 'admissionInformation', label: 'Admission Information', placeholder: 'Eligibility & registration details', multiline: true, section: 'admission' },
    { key: 'feeDetails', label: 'Fee Details (optional)', placeholder: 'Course fees', multiline: true, section: 'admission' },
  ],
  arts_music: [
    { key: 'academyType', label: 'Academy Type', placeholder: 'e.g., Classical Music / Dance / Fine Arts', section: 'specific' },
    { key: 'coursesOffered', label: 'Courses / Activities Offered', placeholder: 'Vocal, Bharatanatyam, Keyboard, Guitar, Drawing...', multiline: true, section: 'courses' },
    { key: 'trainerCoachName', label: 'Trainer / Coach Name', placeholder: 'Master / Guru / Head Coach name', section: 'specific' },
    { key: 'experienceDetails', label: 'Experience Details', placeholder: 'Years of experience & certifications', multiline: true, section: 'specific' },
    { key: 'ageGroups', label: 'Age Groups', placeholder: 'e.g., Kids (5+), Teens, Adults', section: 'specific' },
    { key: 'skillLevels', label: 'Beginner / Intermediate / Advanced Levels', placeholder: 'Levels & grade exam preparation', section: 'courses' },
    { key: 'trainingDays', label: 'Training Days', placeholder: 'e.g., Tue, Thu, Sat & Sun', section: 'timings' },
    { key: 'trainingTimings', label: 'Training Timings', placeholder: 'e.g., 4:30 PM - 8:00 PM', section: 'timings' },
    { key: 'facilities', label: 'Facilities', placeholder: 'Soundproof studio, instruments, practice hall', multiline: true, section: 'facilities' },
    { key: 'monthlyOrCourseFees', label: 'Monthly / Course Fees (optional)', placeholder: 'Monthly or term fee', section: 'admission' },
  ],
  sports_academies: [
    { key: 'sportsCategory', label: 'Sports Category', placeholder: 'e.g., Cricket, Football, Badminton, Silambam', section: 'specific' },
    { key: 'coursesOffered', label: 'Programs / Batches Offered', placeholder: 'Grassroots, District, State level coaching', multiline: true, section: 'courses' },
    { key: 'trainerCoachName', label: 'Head Coach / Trainer Name', placeholder: 'Coach full name', section: 'specific' },
    { key: 'experienceDetails', label: 'Coach Qualifications & Experience', placeholder: 'NIS / Association certified, years coaching', multiline: true, section: 'specific' },
    { key: 'ageGroups', label: 'Age Groups', placeholder: 'e.g., U-10, U-14, U-19, Seniors', section: 'specific' },
    { key: 'skillLevels', label: 'Skill Levels', placeholder: 'Beginner / Intermediate / Competitive', section: 'courses' },
    { key: 'trainingDays', label: 'Training Days', placeholder: 'e.g., Monday to Saturday', section: 'timings' },
    { key: 'trainingTimings', label: 'Training Timings', placeholder: 'e.g., 6:00 AM - 8:30 AM & 4:30 PM - 7:00 PM', section: 'timings' },
    { key: 'facilities', label: 'Ground & Academy Facilities', placeholder: 'Turf, floodlights, bowling machine, gym...', multiline: true, section: 'facilities' },
    { key: 'monthlyOrCourseFees', label: 'Monthly / Course Fees (optional)', placeholder: 'Monthly coaching fee', section: 'admission' },
  ],
  other_education: [
    { key: 'institutionCategoryDetail', label: 'Institution Focus', placeholder: 'e.g., Public Library / Study Abroad / Research', section: 'specific' },
    { key: 'coursesOrServices', label: 'Services / Programs Offered', placeholder: 'Reading rooms, counselling, admissions support...', multiline: true, section: 'courses' },
    { key: 'timings', label: 'Operating Timings', placeholder: 'e.g., 8:00 AM - 8:00 PM', section: 'timings' },
    { key: 'facilities', label: 'Facilities', placeholder: 'Wi-Fi, AC study hall, reference books...', multiline: true, section: 'facilities' },
    { key: 'admissionInformation', label: 'Membership / Admission Info', placeholder: 'How to enroll or register', multiline: true, section: 'admission' },
  ],
};

export function resolveEducationTypeKey(
  rawType?: string | null
): EducationInstitutionTypeKey {
  const val = String(rawType || '').trim().toLowerCase();
  if (val.includes('school') && !val.includes('music')) return 'schools';
  if (val.includes('universit')) return 'universities';
  if (val.includes('college') || val.includes('higher')) return 'colleges';
  if (val.includes('coaching') || val.includes('tuition')) return 'coaching';
  if (val.includes('skill') || val.includes('training')) return 'skill_training';
  if (val.includes('arts') || val.includes('music')) return 'arts_music';
  if (val.includes('sport')) return 'sports_academies';
  if (val.includes('other')) return 'other_education';
  return 'schools';
}

export function getEducationFieldsForType(
  typeKey: EducationInstitutionTypeKey
): EducationFieldDef[] {
  return EDUCATION_FIELD_SCHEMAS[typeKey] || EDUCATION_FIELD_SCHEMAS.other_education;
}
