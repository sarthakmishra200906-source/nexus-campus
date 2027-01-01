// Sample fixtures for the student UI; replace them with institute timetable data when requested.
export const mockTodaySchedule = [
  {
    id: 'today-class-data-structures',
    kind: 'class',
    subject: 'Data Structures',
    start: '09:00 AM',
    end: '10:00 AM',
    teacher: 'Dr. Asha Rao',
    building: 'Academic Block A',
    room: '204',
  },
  {
    id: 'today-lab-database',
    kind: 'lab',
    subject: 'Database Systems Lab',
    start: '10:15 AM',
    end: '12:15 PM',
    teacher: 'Prof. Kabir Sen',
    labAssistant: 'Rohan Das',
    building: 'Computer Science Block',
    room: 'Lab 03',
  },
  {
    id: 'today-class-mathematics',
    kind: 'class',
    subject: 'Discrete Mathematics',
    start: '01:15 PM',
    end: '02:15 PM',
    teacher: 'Dr. Meera Iyer',
    building: 'Academic Block B',
    room: '106',
  },
]

export const timetableDays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

export const weeklyTimetable = [
  {
    time: '09:00–10:00',
    lessons: {
      Monday: { subject: 'Data Structures', teacher: 'Dr. Asha Rao', room: 'A-204' },
      Tuesday: { subject: 'Database Systems', teacher: 'Prof. Kabir Sen', room: 'A-108' },
      Wednesday: { subject: 'Discrete Mathematics', teacher: 'Dr. Meera Iyer', room: 'B-106' },
      Thursday: { subject: 'Operating Systems', teacher: 'Prof. Dev Patel', room: 'A-205' },
      Friday: { subject: 'Computer Networks', teacher: 'Dr. Nisha Das', room: 'B-203' },
      Saturday: { subject: 'Data Structures', teacher: 'Dr. Asha Rao', room: 'A-204' },
    },
  },
  {
    time: '10:15–11:15',
    lessons: {
      Monday: { subject: 'Computer Architecture', teacher: 'Prof. Dev Patel', room: 'A-205' },
      Tuesday: { subject: 'Discrete Mathematics', teacher: 'Dr. Meera Iyer', room: 'B-106' },
      Wednesday: { subject: 'Computer Networks', teacher: 'Dr. Nisha Das', room: 'B-203' },
      Thursday: { subject: 'Database Systems', teacher: 'Prof. Kabir Sen', room: 'A-108' },
      Friday: { subject: 'Operating Systems', teacher: 'Prof. Dev Patel', room: 'A-205' },
      Saturday: { subject: 'Academic Mentoring', teacher: 'Dr. Meera Iyer', room: 'C-102' },
    },
  },
  {
    time: '11:30–13:00',
    lessons: {
      Monday: { subject: 'Database Systems Lab', teacher: 'Prof. Kabir Sen', room: 'Lab 03', kind: 'lab' },
      Tuesday: { subject: 'Data Structures Lab', teacher: 'Dr. Asha Rao', room: 'Lab 02', kind: 'lab' },
      Wednesday: { subject: 'Networks Lab', teacher: 'Dr. Nisha Das', room: 'Lab 04', kind: 'lab' },
      Thursday: { subject: 'Computer Architecture', teacher: 'Prof. Dev Patel', room: 'A-205' },
      Friday: { subject: 'Physics Lab', teacher: 'Dr. Meera Iyer', room: 'Science Lab 1', kind: 'lab' },
      Saturday: { subject: 'Database Systems Lab', teacher: 'Prof. Kabir Sen', room: 'Lab 03', kind: 'lab' },
    },
  },
  {
    time: '14:00–15:00',
    lessons: {
      Monday: { subject: 'Operating Systems', teacher: 'Prof. Dev Patel', room: 'A-205' },
      Tuesday: { subject: 'Computer Networks', teacher: 'Dr. Nisha Das', room: 'B-203' },
      Wednesday: { subject: 'Computer Architecture', teacher: 'Prof. Dev Patel', room: 'A-205' },
      Thursday: { subject: 'Discrete Mathematics', teacher: 'Dr. Meera Iyer', room: 'B-106' },
      Friday: { subject: 'Data Structures', teacher: 'Dr. Asha Rao', room: 'A-204' },
      Saturday: { subject: 'Project Workshop', teacher: 'Dr. Nisha Das', room: 'Innovation Lab' },
    },
  },
]

export const mockExams = [
  { subject: 'Data Structures', date: '12 Jan 2027', time: '10:00 AM–01:00 PM', room: 'Exam Hall 1' },
  { subject: 'Database Systems', date: '15 Jan 2027', time: '10:00 AM–01:00 PM', room: 'Exam Hall 2' },
  { subject: 'Discrete Mathematics', date: '19 Jan 2027', time: '02:00 PM–05:00 PM', room: 'Exam Hall 1' },
  { subject: 'Computer Networks', date: '22 Jan 2027', time: '10:00 AM–01:00 PM', room: 'Exam Hall 3' },
]

export const mockTeachers = [
  { name: 'Dr. Asha Rao', subject: 'Data Structures', cabin: 'A-312' },
  { name: 'Prof. Kabir Sen', subject: 'Database Systems', cabin: 'A-214' },
  { name: 'Dr. Meera Iyer', subject: 'Discrete Mathematics', cabin: 'B-118' },
  { name: 'Prof. Dev Patel', subject: 'Operating Systems', cabin: 'A-216' },
  { name: 'Dr. Nisha Das', subject: 'Computer Networks', cabin: 'B-221' },
]

export const mockBatchCoordinator = {
  name: 'Arjun Malhotra',
  cabin: 'C-12',
}
