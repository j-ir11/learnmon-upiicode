import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Badge } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { money, fullName, cap, fmtDate } from '../../utils/format'

const FILTROS = ['Todos', 'Vencido', 'Pendiente', 'Pagado']
const tono = { Pagado: 'lime', Pendiente: 'yellow', Vencido: 'red' }

export default function Cobranza() {
  const { db, api, toast } = useApp()
  const [q, setQ] = useState('')
  const [f, setF] = useState('Todos')
  const [busy, setBusy] = useState(null)

  const rows = useMemo(() => db.pagos
    .map((p) => ({ ...p, a: db.usuarios.find((u) => u.id === p.alumnoId), c: db.cursos.find((x) => x.id === p.cursoId) }))
    .filter((p) => p.a && (f === 'Todos' || p.estado === f) && `${fullName(p.a)} ${p.a.matricula}`.toLowerCase().includes(q.toLowerCase()))
    .sort((x, y) => (x.fecha < y.fecha ? 1 : -1)), [db, q, f])

  const tot = (e) => db.pagos.filter((p) => p.estado === e).reduce((s, p) => s + p.monto, 0)

  const registrar = async (p) => {
    setBusy(p.id); await api.pagos.registrar(p.id); setBusy(null)
    toast(`Pago de ${cap(fullName(p.a))} registrado`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-extrabold">Cobranza</h2>
        <p className="text-sm text-black/50">Cada mes el sistema genera la mensualidad de cada alumno según su curso y su día de pago. Aquí se registra cuando paga en recepción o por transferencia.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[['Cobrado', tot('Pagado')], ['Por cobrar', tot('Pendiente')], ['Vencido', tot('Vencido')]].map(([l, v]) => (
          <div key={l} className="card p-5"><p className="text-xs font-bold uppercase tracking-wider text-black/50">{l}</p><p className="mt-1 font-display text-2xl font-extrabold">{money(v)}</p></div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-1 items-center gap-2 rounded-2xl border border-black/10 bg-white px-4 py-2.5">
          <Search size={16} className="text-black/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar alumno o matrícula" className="flex-1 bg-transparent text-sm outline-none" />
        </label>
        <div className="flex gap-1 rounded-2xl bg-black/[.04] p-1">
          {FILTROS.map((x) => <button key={x} onClick={() => setF(x)} className={`rounded-xl px-3 py-1.5 text-sm font-semibold ${f === x ? 'bg-white shadow-sm' : 'text-black/50'}`}>{x}</button>)}
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wider text-black/50">
              <th className="px-5 py-3">Alumno</th><th className="px-3 py-3">Matrícula</th><th className="px-3 py-3">Curso</th><th className="px-3 py-3">Mensualidad</th>
              <th className="px-3 py-3">Fecha de pago</th><th className="px-3 py-3 text-right">Monto</th><th className="px-3 py-3">Estado</th><th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-black/5 last:border-0 hover:bg-black/[.02]">
                <td className="px-5 py-3 font-semibold">{cap(fullName(p.a))}</td>
                <td className="px-3 py-3 text-black/60">{p.a.matricula}</td>
                <td className="px-3 py-3 text-black/60">{cap(p.c?.nombre || '')}</td>
                <td className="px-3 py-3 text-black/60">Módulo {p.modulo}</td>
                <td className="px-3 py-3 text-black/60">{fmtDate(p.fecha)}</td>
                <td className="px-3 py-3 text-right font-semibold">{money(p.monto)}</td>
                <td className="px-3 py-3"><Badge tone={tono[p.estado]}>{p.estado}</Badge></td>
                <td className="px-5 py-3 text-right">{p.estado !== 'Pagado' && <button disabled={busy === p.id} onClick={() => registrar(p)} className="btn-lime !px-3 !py-1.5 text-xs">{busy === p.id ? 'Guardando…' : 'Registrar pago'}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-8 text-center text-sm text-black/50">No hay pagos con ese filtro.</p>}
      </div>
    </div>
  )
}
