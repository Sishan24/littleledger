import { createClient } from 'npm:@supabase/supabase-js@2'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })
const password = () => Array.from(crypto.getRandomValues(new Uint32Array(10)), n => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join('')

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: { user } } = await db.auth.getUser(req.headers.get('Authorization')?.replace('Bearer ', '') ?? '')
  const { data: me } = await db.from('profiles').select('role,active').eq('id', user?.id ?? '00000000-0000-0000-0000-000000000000').maybeSingle()
  if (me?.role !== 'admin' || !me.active) return reply({ error: 'Admins only' }, 403)
  const b = await req.json()

  if (b.action === 'create') {
    if (!['teacher', 'student'].includes(b.role) || (b.role === 'student' && !b.class_id)) return reply({ error: 'Choose a role and class' }, 400)
    const slips = []
    for (const name of b.names.slice(0, 50)) {
      const { data: login } = await db.rpc('next_login', { r: b.role })
      const pass = password()
      const { data, error } = await db.auth.admin.createUser({ email: `${login.toLowerCase()}@school.invalid`, password: pass, email_confirm: true })
      if (error) return reply({ slips, error: error.message })
      const id = data.user.id
      let { error: e } = await db.from('profiles').insert({ id, login_id: login, full_name: name, role: b.role, must_change: b.role === 'teacher' })
      if (!e && b.role === 'student') ({ error: e } = await db.from('enrolments').insert({ student_id: id, class_id: b.class_id }))
      if (e) { await db.auth.admin.deleteUser(id); return reply({ slips, error: e.message }) }
      slips.push({ name, login, pass })
    }
    return reply({ slips })
  }

  const { data: p } = await db.from('profiles').select('*').eq('id', b.id).single()
  if (!p || p.role === 'admin') return reply({ error: 'Account not found' }, 404)
  if (b.action === 'reset') {
    const pass = password()
    const { error } = await db.auth.admin.updateUserById(p.id, { password: pass })
    if (error) return reply({ error: error.message })
    await db.from('profiles').update({ must_change: p.role === 'teacher' }).eq('id', p.id)
    return reply({ slips: [{ name: p.full_name, login: p.login_id, pass }] })
  }
  if (b.action === 'active') {
    const { error } = await db.auth.admin.updateUserById(p.id, { ban_duration: b.active ? 'none' : '876000h' })
    if (error) return reply({ error: error.message })
    await db.from('profiles').update({ active: b.active }).eq('id', p.id)
    return reply({ slips: [] })
  }
  return reply({ error: 'Unknown action' }, 400)
})
