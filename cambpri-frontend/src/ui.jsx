export const Card = ({ title, children }) => (
  <section className="bg-white rounded-3xl border border-indigo-100 p-5 shadow-sm">
    <h2 className="text-lg font-black mb-3">{title}</h2>
    {children}
  </section>
)

export const Tile = ({ s, sub, active, onClick }) => (
  <button onClick={onClick} aria-pressed={active}
    className={`text-left border-l-[12px] !rounded-r-3xl !p-4 min-h-28 transition ${active ? 'ring-4 ring-indigo-300' : ''}`}
    style={{ background: s.tint, color: s.color, borderColor: s.color }}>
    <span className="block text-3xl">{s.icon}</span>{s.name}
    <span className="block text-sm font-normal">{sub}</span>
  </button>
)

export const List = ({ items, render }) => items.length
  ? <ul className="divide-y divide-indigo-50">{items.map(x => <li key={x.id} className="py-2 flex flex-wrap justify-between items-center gap-2">{render(x)}</li>)}</ul>
  : <p className="text-slate-500">Nothing here yet.</p>

export const Form = ({ onSave, button, children }) => (
  <form className="flex flex-wrap gap-2 mb-3" onSubmit={e => {
    e.preventDefault()
    onSave(Object.fromEntries(new FormData(e.currentTarget)))
    e.currentTarget.reset()
  }}>
    {children}<button className="btn">{button}</button>
  </form>
)