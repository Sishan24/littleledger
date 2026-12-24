import { useEffect, useState } from 'react'
import { seed } from './data'
import { Form } from './ui'
import Admin from './pages/Admin'
import Teacher from './pages/Teacher'
import Student from './pages/Student'

const load = () => {
  try { return JSON.parse(localStorage.getItem('cambpri')) || seed } catch { return seed }
}

export default function App() {
  const [db, setDb] = useState(load)
  const [uid, setUid] = useState(null)
  useEffect(() => localStorage.setItem('cambpri', JSON.stringify(db)), [db])
  const update = change => setDb(old => { const next = structuredClone(old); change(next); return next })
  const me = db.users.find(u => u.id === uid && u.active)

  const login = ({ id, pass }) => {
    const user = db.users.find(u => u.id === id.trim().toLowerCase() && u.pass === pass && u.active)
    user ? setUid(user.id) : alert('Wrong ID or password')
  }

  if (!me) return (
    <main className="min-h-screen grid place-items-center p-4 bg-gradient-to-br from-indigo-100 via-pink-50 to-amber-100">
      <div className="bg-white rounded-[2rem] shadow-xl p-8 w-full max-w-sm text-center">
        <div className="text-4xl">📖🧮🧪🎨</div>
        <h1 className="text-4xl font-black text-indigo-800 my-4">CambPri</h1>
        <Form onSave={login} button="Sign in">
          <input className="w-full" name="id" placeholder="Your ID" required />
          <input className="w-full" name="pass" type="password" placeholder="Password" required />
        </Form>
      </div>
    </main>
  )

  const Page = { admin: Admin, teacher: Teacher, student: Student }[me.role]
  return (
    <div className="max-w-5xl mx-auto p-4">
      <header className="flex justify-between items-center mb-5">
        <div><b className="text-2xl font-black text-indigo-800">CambPri</b><p>Hello, {me.name}</p></div>
        <button className="soft" onClick={() => setUid(null)}>Sign out</button>
      </header>
      <Page db={db} update={update} me={me} />
    </div>
  )
}