import { useState } from 'react'
import { subjects, newId } from '../data'
import { Card, Tile, List, Form } from '../ui'

export default function Teacher({ db, update, me }) {
  const mine = db.assign.filter(a => a.teacher === me.id)
  const [pick, setPick] = useState()
  const a = mine.find(x => x.id === pick) || mine[0]
  if (!a) return <p>No subjects assigned yet.</p>

  const roll = db.users.filter(u => u.role === 'student' && u.cls === a.cls)
  const date = new Date().toLocaleDateString('en-CA')
  const here = x => x.cls === a.cls && x.subject === a.subject
  const nameOf = id => db.users.find(u => u.id === id)?.name
  const add = (type, v) => update(d => d[type].push({ id: newId(), cls: a.cls, subject: a.subject, ...v }))
  const mark = (ids, value) => update(d => ids.forEach(id => { d.attendance[`${date}|${id}`] = value }))
  const picker = <select name="student">{roll.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {mine.map(x => <Tile key={x.id} s={subjects.find(s => s.id === x.subject)} sub={`Class ${x.cls}`} active={x.id === a.id} onClick={() => setPick(x.id)} />)}
      </div>
      <Card title="Today's attendance">
        <button className="btn mb-2" onClick={() => mark(roll.map(s => s.id), true)}>Mark all present</button>
        <List items={roll} render={s => {
          const now = db.attendance[`${date}|${s.id}`]
          return <>
            <span>{s.name}</span>
            <span className="flex gap-2">
              <button className={now === true ? 'bg-green-700 text-white' : 'soft'} onClick={() => mark([s.id], true)}>Present</button>
              <button className={now === false ? 'bg-red-700 text-white' : 'soft'} onClick={() => mark([s.id], false)}>Absent</button>
            </span>
          </>
        }} />
      </Card>
      <Card title="Homework">
        <Form onSave={v => add('homework', v)} button="Set homework"><input name="text" placeholder="What to do" required /></Form>
        <List items={db.homework.filter(here)} render={h => <span>{h.text}</span>} />
      </Card>
      {[['marks', 'Marks', 'e.g. Unit test: 18/20'], ['notes', 'Behaviour notes', 'What you noticed']].map(([type, title, hint]) => (
        <Card key={type + a.id} title={title}>
          <Form onSave={v => v.student && add(type, v)} button="Save">{picker}<input name="text" placeholder={hint} required /></Form>
          <List items={db[type].filter(here)} render={x => <span>{nameOf(x.student)}: {x.text} {x.published ? '✅' : '(draft)'}</span>} />
        </Card>
      ))}
    </div>
  )
}