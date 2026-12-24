import { useState } from 'react'
import { subjects, subjectName } from '../data'
import { Card, Tile, List } from '../ui'

export default function Student({ db, me }) {
  const [pick, setPick] = useState(null)
  const show = x => !pick || x.subject === pick
  const own = x => x.student === me.id && x.published && show(x)
  const days = Object.entries(db.attendance).filter(([key]) => key.endsWith(`|${me.id}`))
  const line = x => <span>{subjectName(x.subject)}: {x.text}</span>

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {subjects.map(s => <Tile key={s.id} s={s} active={pick === s.id} onClick={() => setPick(pick === s.id ? null : s.id)} />)}
      </div>
      <Card title="My homework"><List items={db.homework.filter(h => h.cls === me.cls && show(h))} render={line} /></Card>
      <Card title="My marks"><List items={db.marks.filter(own)} render={line} /></Card>
      <Card title="My notes"><List items={db.notes.filter(own)} render={line} /></Card>
      <Card title="My stars"><List items={db.activities.filter(a => a.student === me.id)} render={a => <span>⭐ {a.text}</span>} /></Card>
      <Card title="My attendance"><p>{days.filter(([, present]) => present).length} of {days.length} days present</p></Card>
    </div>
  )
}