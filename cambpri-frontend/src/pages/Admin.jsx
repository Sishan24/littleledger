import { classes, subjects, subjectName, newId } from '../data'
import { Card, List, Form } from '../ui'

const password = () => Math.random().toString(36).slice(2, 10)

export default function Admin({ db, update }) {
  const teachers = db.users.filter(u => u.role === 'teacher')
  const students = db.users.filter(u => u.role === 'student')
  const nameOf = id => db.users.find(u => u.id === id)?.name
  const drafts = ['marks', 'notes'].flatMap(type => db[type].filter(x => !x.published).map(x => ({ ...x, type })))

  const add = ({ name, role, cls }) => {
    const prefix = role === 'teacher' ? 'tch' : 'stu'
    const id = prefix + (db.users.filter(u => u.role === role).length + 1)
    const pass = password()
    update(d => d.users.push({ id, pass, name, role, cls, active: true }))
    alert(`Note this down\nID: ${id}\nPassword: ${pass}`)
  }
  const edit = (id, changes) => update(d => Object.assign(d.users.find(u => u.id === id), changes))

  return (
    <div className="grid gap-4">
      <Card title="Accounts">
        <Form onSave={add} button="Create account">
          <input name="name" placeholder="Full name" required />
          <select name="role"><option value="student">Student</option><option value="teacher">Teacher</option></select>
          <select name="cls" aria-label="Class (students)">{classes.map(c => <option key={c}>{c}</option>)}</select>
        </Form>
        <List items={db.users.filter(u => u.role !== 'admin')} render={u => <>
          <span>{u.name} ({u.id}){u.role === 'student' && `, class ${u.cls}`}</span>
          <span className="flex gap-2">
            <button className="soft" onClick={() => { const pass = password(); edit(u.id, { pass }); alert(`New password for ${u.id}: ${pass}`) }}>Reset</button>
            <button className="soft" onClick={() => edit(u.id, { active: !u.active })}>{u.active ? 'Turn off' : 'Turn on'}</button>
          </span>
        </>} />
      </Card>
      <Card title="Teacher subjects">
        <Form onSave={v => update(d => d.assign.push({ id: newId(), ...v }))} button="Assign">
          <select name="teacher">{teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          <select name="cls">{classes.map(c => <option key={c}>{c}</option>)}</select>
          <select name="subject">{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </Form>
        <List items={db.assign} render={a => <>
          <span>{nameOf(a.teacher)}: {subjectName(a.subject)}, {a.cls}</span>
          <button className="soft" onClick={() => update(d => { d.assign = d.assign.filter(x => x.id !== a.id) })}>Remove</button>
        </>} />
      </Card>
      <Card title="Activities">
        <Form onSave={v => update(d => d.activities.push({ id: newId(), ...v }))} button="Add">
          <select name="student">{students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <input name="text" placeholder="Activity or achievement" required />
        </Form>
        <List items={db.activities} render={a => <span>{nameOf(a.student)}: {a.text}</span>} />
      </Card>
      <Card title="Waiting to publish">
        <List items={drafts} render={x => <>
          <span>{nameOf(x.student)}, {subjectName(x.subject)}: {x.text}</span>
          <button className="btn" onClick={() => update(d => { d[x.type].find(i => i.id === x.id).published = true })}>Publish</button>
        </>} />
      </Card>
    </div>
  )
}