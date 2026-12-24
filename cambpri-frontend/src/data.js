export const subjects = [
  ['eng', 'English', '#1D4ED8', '#DBEAFE', '📖'], ['hin', 'Hindi', '#C2410C', '#FFEDD5', 'अ'],
  ['mat', 'Maths', '#6D28D9', '#EDE9FE', '🧮'], ['com', 'Computing', '#0E7490', '#CFFAFE', '🖥️'],
  ['sci', 'Science', '#15803D', '#DCFCE7', '🧪'], ['art', 'Art', '#BE185D', '#FCE7F3', '🎨'],
  ['wel', 'Wellness', '#A16207', '#FEF9C3', '💚'], ['fre', 'French', '#B91C1C', '#FEE2E2', '💬'],
].map(([id, name, color, tint, icon]) => ({ id, name, color, tint, icon }))

export const classes = ['1A', '2A', '3A']
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
export const subjectName = id => subjects.find(s => s.id === id)?.name

export const seed = {
  users: [
    { id: 'admin', pass: 'admin123', name: 'Coordinator', role: 'admin', active: true },
    { id: 'tch1', pass: 'teach123', name: 'Demo Teacher', role: 'teacher', active: true },
    { id: 'stu1', pass: 'stu123', name: 'Demo Student', role: 'student', cls: '1A', active: true },
  ],
  assign: [
    { id: 'a1', teacher: 'tch1', cls: '1A', subject: 'eng' },
    { id: 'a2', teacher: 'tch1', cls: '1A', subject: 'mat' },
  ],
  homework: [], marks: [], notes: [], activities: [], attendance: {},
}