import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Target, NotebookPen, Send, Users } from 'lucide-react'
import { Modal, Progress, Avatar, Badge, Segmented } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { teacherData } from './helpers'
import { fullName, cap, age, todayISO } from '../../utils/format'
import { INSIGNIAS } from '../../data/catalogs'
import { InsIcon } from '../../components/icons'

const asis = { P: ['Presente', 'lime'], R: ['Retardo', 'yellow'], A: ['Falta', 'red'] }

export default function Grupos() {
  const { db, user, api, toast } = useApp()
  const [params] = useSearchParams()
  const t = teacherData(db, user)
  const pre = Number(params.get('alumno'))
  const [gid, setGid] = useState(() => (pre && t.grupoDe(pre)?.id) || t.grupos[0]?.id)
  const [sel, setSel] = useState(pre || null)
  const [nota, setNota] = useState('')
  const g = t.grupos.find((x) => x.id === gid)
  const alumnos = g ? db.usuarios.filter((u) => g.alumnos.includes(u.id)) : []
  const a = db.usuarios.find((u) => u.id === sel)
  const curso = g && db.cursos.find((c) => c.id === g.cursoId)

  const addNota = async () => {
    if (!nota.trim()) return
    await api.observaciones.create({ alumnoId: a.id, profesorId: user.id, texto: nota.trim(), fecha: todayISO() })
    setNota(''); toast('Observación registrada en el expediente')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-extrabold">Mis Grupos</motion.h2>
        {t.grupos.length > 0 && <Segmented options={t.grupos.map((x) => x.nombre)} value={g?.nombre} onChange={(n) => setGid(t.grupos.find((x) => x.nombre === n).id)} />}
      </div>

      {g && (
        <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-6 rounded-[26px] bg-gradient-to-r from-sage to-sage-soft p-5">
          <div><p className="text-xs font-bold uppercase tracking-wider text-forest-dark/70">Curso</p><p className="font-display text-lg font-bold">{curso?.nombre}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wider text-forest-dark/70">Horario</p><p className="font-semibold">{g.horario.map((h) => `${h.dia} ${h.hora}`).join(' · ')}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wider text-forest-dark/70">Alumnos</p><p className="font-semibold"><Users size={15} className="inline" /> {g.alumnos.length}</p></div>
          <button onClick={() => toast(`Mensaje enviado al grupo ${g.nombre}`)} className="btn-lime ml-auto !py-2 text-sm"><Send size={15} /> Mensaje al grupo</button>
        </motion.div>
      )}

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wider text-black/50">
              <th className="px-5 py-3">Alumno</th><th className="px-3 py-3">Matrícula</th><th className="px-3 py-3">Edad</th><th className="px-3 py-3">Nivel</th>
              <th className="px-3 py-3">Última asistencia</th><th className="px-3 py-3 w-48">Avance del módulo</th><th className="px-3 py-3 text-center">Tareas pendientes</th><th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {alumnos.map((u) => {
              const pend = t.pendientesDe(u.id).length
              const ult = t.ultimaAsistencia(u.id)
              return (
                <tr key={u.id} className="border-b border-black/5 last:border-0 hover:bg-black/[.02]">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar u={u} size={34} /><span className="font-semibold">{cap(fullName(u))}</span></div></td>
                  <td className="px-3 py-3 text-black/60">{u.matricula}</td>
                  <td className="px-3 py-3 text-black/60">{age(u.fechaNac)} años</td>
                  <td className="px-3 py-3 text-black/60">{u.nivel}</td>
                  <td className="px-3 py-3">{ult ? <Badge tone={asis[ult][1]}>{asis[ult][0]}</Badge> : <span className="text-black/40">—</span>}</td>
                  <td className="px-3 py-3"><div className="flex items-center gap-2"><Progress value={u.progreso} className="flex-1" /><span className="w-10 text-right text-xs font-semibold">{u.progreso}%</span></div></td>
                  <td className="px-3 py-3 text-center font-semibold">{pend}</td>
                  <td className="px-5 py-3 text-right"><button onClick={() => setSel(u.id)} className="text-sm font-bold text-forest hover:underline">Ver detalle</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!alumnos.length && <p className="py-8 text-center text-sm text-black/50">Este grupo aún no tiene alumnos.</p>}
      </div>

      <Modal open={!!a} onClose={() => setSel(null)} title="Seguimiento académico" width="max-w-2xl">
        {a && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl bg-forest p-4 text-white">
              <Avatar u={a} size={56} className="!bg-white" />
              <div className="flex-1"><p className="font-display text-xl font-bold">{cap(fullName(a))}</p><p className="text-sm text-lime">{a.nivel} · Módulo {a.modulo} · {a.xp} XP</p></div>
              <div className="text-right"><p className="font-display text-3xl font-extrabold">{a.progreso}%</p><p className="text-xs text-white/60">progreso</p></div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold text-forest-dark">Resultados de misiones</p>
              <div className="space-y-2">
                {t.misiones.filter((m) => t.destinatarios(m).includes(a.id)).map((m) => {
                  const sc = m.completadas[a.id]
                  return (
                    <div key={m.id} className="flex items-center gap-3 rounded-xl bg-black/[.03] px-3 py-2 text-sm">
                      <Target size={15} className="text-lime-dark" /><span className="flex-1 font-semibold">{m.titulo}</span><Badge tone="gray">{m.tipo}</Badge>
                      {sc === undefined ? <Badge tone="yellow">Pendiente</Badge> : <Badge tone={sc >= 70 ? 'lime' : 'orange'}>{sc}%</Badge>}
                    </div>
                  )
                })}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold text-forest-dark">Insignias</p>
              <div className="flex flex-wrap gap-2">
                {INSIGNIAS.map((ins) => {
                  const has = a.insignias.includes(ins.key)
                  return (
                    <motion.button whileTap={{ scale: .9 }} key={ins.key} disabled={has} onClick={async () => { await api.reconocimientos.insignia(a.id, ins.key); toast(`Insignia "${ins.name}" otorgada`) }}
                      className={`chip px-3 py-1.5 text-xs ${has ? 'bg-lime/30 text-forest-dark' : 'border border-dashed border-black/20 bg-white text-black/45 hover:border-lime hover:text-forest'}`}><InsIcon k={ins.key} size={13} /> {ins.name}</motion.button>
                  )
                })}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold text-forest-dark"><NotebookPen size={15} className="inline" /> Observaciones académicas</p>
              <div className="space-y-2">
                {db.observaciones.filter((o) => o.alumnoId === a.id).map((o) => <div key={o.id} className="rounded-xl bg-sage-soft p-3 text-sm">{o.texto}<p className="mt-1 text-xs text-black/40">{o.fecha}</p></div>)}
              </div>
              <div className="mt-2 flex gap-2">
                <input value={nota} onChange={(e) => setNota(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNota()} placeholder="Escribe una nota sobre su progreso…" className="flex-1 rounded-2xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-lime focus:ring-4 focus:ring-lime/15" />
                <button onClick={addNota} className="btn-lime !py-2 text-sm">Guardar</button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
