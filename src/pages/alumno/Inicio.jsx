import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import confetti from 'canvas-confetti'
import { Flame, Coins, Target, BookOpen, Mic, ListChecks, ChevronRight, Gift, Clock } from 'lucide-react'
import { Limmy, CountUp } from '../../components/ui'
import Tree, { stageOf } from './Tree'
import MissionPlayer from './MissionPlayer'
import { useStudent } from './useStudent'
import { useApp } from '../../context/AppContext'
import { Badge } from '../../components/ui'
import { Wallet, GraduationCap } from 'lucide-react'
import { daysLeftInMonth, fmtDate, isBirthday, money, cap } from '../../utils/format'
import { INSIGNIAS, LIMMYS, READINGS } from '../../data/catalogs'
import { InsIcon } from '../../components/icons'
import { TENANT } from '../../config/tenant'

export const TIPO_ICON = { Quiz: [ListChecks, 'bg-lime text-ink'], Reading: [BookOpen, 'bg-sky-400 text-white'], Pronunciation: [Mic, 'bg-pink-400 text-white'] }

export default function Inicio() {
  const s = useStudent()
  const { user } = s
  const navigate = useNavigate()
  const st = stageOf(user.xp)
  const bday = isBirthday(user.fechaNac)
  const fired = useRef(false)
  useEffect(() => {
    if (bday && !fired.current) { fired.current = true; setTimeout(() => confetti({ particleCount: 120, spread: 100, origin: { y: .3 }, colors: ['#badb24', '#f5d005', '#ff8fb1', '#52723e'] }), 700) }
  }, [bday])
  const week = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
  const todayIdx = (new Date().getDay() + 6) % 7
  const msgs = [
    `¡Hola ${user.nombre.split(' ')[0].toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}! Tienes ${s.pendientes.length} misión(es) esperándote.`,
    user.racha ? `¡Llevas ${user.racha} días de racha! No la pierdas hoy` : 'Empieza una racha hoy completando una misión',
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-3xl font-extrabold text-ink">Hola, {user.nombre.split(' ')[0].toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</p>
        <p className="text-sm text-black/50">Tienes {s.pendientes.length} misión(es) pendiente(s).</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="h-fit rounded-[26px] bg-gradient-to-br from-lemon to-[#f8e04a] p-6 shadow-card">
          <Coins className="text-[#7a6500]" />
          <p className="mt-2 font-display text-4xl font-extrabold text-ink"><CountUp to={user.lemonDollars} /></p>
          <p className="text-xs font-bold uppercase tracking-widest text-ink/60">Lemon Dollars</p>
          <p className="mt-3 text-xs font-semibold text-ink/60">Los ganas al completar misiones y los canjeas en recepción.</p>
        </div>
      {/* Misiones */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 }} className="card p-6 lg:col-span-2">
        <div className="mb-4 flex items-center justify-between"><p className="font-display text-xl font-extrabold">Misiones pendientes</p><button onClick={() => navigate('/alumno/misiones')} className="text-sm font-bold text-forest">Ver todas</button></div>
        <div className="space-y-3">
          {s.pendientes.map((m, i) => {
            const [I, c] = TIPO_ICON[m.tipo]
            return (
              <motion.button key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .3 + i * .07 }} whileHover={{ scale: 1.01 }} onClick={() => s.setPlaying(m)}
                className="flex w-full items-center gap-4 rounded-2xl border-2 border-b-4 border-black/[.07] bg-white p-3 text-left">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${c}`}><I size={22} /></span>
                <div className="flex-1"><p className="font-bold">{m.titulo}</p><p className="text-xs text-black/45">Vence {fmtDate(m.fechaLimite)} · +{m.recompensa} L$ · +{m.xp} XP</p></div>
                <span className="rounded-xl bg-lime px-4 py-2 font-display text-sm font-extrabold uppercase">¡Jugar!</span>
              </motion.button>
            )
          })}
          {!s.pendientes.length && <div className="flex items-center gap-3 rounded-2xl bg-lime/15 p-4"><Target className="text-forest" /><p className="text-sm font-semibold">¡Completaste todas tus misiones! Practica en el Pronunciation Lab mientras tanto.</p></div>}
        </div>
      </motion.div>

      </div>

      <StudentInfo user={user} navigate={navigate} />

      <AnimatePresence>{s.playing && <MissionPlayer mission={s.playing} onClose={() => s.setPlaying(null)} onFinish={s.finish} />}</AnimatePresence>
    </div>
  )
}

function StudentInfo({ user, navigate }) {
  const { db } = useApp()
  const misPagos = db.pagos.filter((p) => p.alumnoId === user.id)
  const prox = misPagos.filter((p) => p.estado !== 'Pagado').sort((a, b) => (a.fecha > b.fecha ? 1 : -1))[0]
  const ultimo = misPagos.filter((p) => p.estado === 'Pagado').sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0]
  const g = db.grupos.find((x) => x.alumnos.includes(user.id))
  const curso = db.cursos.find((c) => c.id === user.cursoId)
  const prof = g && db.usuarios.find((u) => u.id === g.profesorId)
  const tone = { Pendiente: 'yellow', Vencido: 'red', Pagado: 'lime' }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between"><p className="flex items-center gap-2 font-display text-xl font-extrabold"><Wallet size={20} className="text-forest" /> Mis pagos</p><button onClick={() => navigate('/alumno/pagos')} className="text-sm font-bold text-forest">Ver todos</button></div>
        {prox ? (
          <div className="flex items-center justify-between rounded-2xl bg-black/[.03] p-4">
            <div><p className="text-xs font-bold uppercase tracking-wider text-black/45">Próximo pago</p><p className="font-display text-2xl font-extrabold">{money(prox.monto)}</p><p className="text-sm text-black/50">Fecha límite: {fmtDate(prox.fecha)}</p></div>
            <Badge tone={tone[prox.estado]}>{prox.estado}</Badge>
          </div>
        ) : <p className="rounded-2xl bg-lime/15 p-4 text-sm font-semibold">Estás al corriente con tus pagos.</p>}
        {ultimo && <p className="mt-3 text-sm text-black/50">Último pago: {money(ultimo.monto)} el {fmtDate(ultimo.fecha)}</p>}
      </div>
      <div className="card p-6">
        <p className="mb-4 flex items-center gap-2 font-display text-xl font-extrabold"><GraduationCap size={20} className="text-forest" /> Mi curso</p>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between border-b border-black/5 pb-2"><span className="text-black/50">Curso</span><span className="font-semibold">{cap(curso?.nombre || '')}</span></div>
          <div className="flex justify-between border-b border-black/5 pb-2"><span className="text-black/50">Grupo</span><span className="font-semibold">{g?.nombre || 'Sin asignar'}</span></div>
          <div className="flex justify-between border-b border-black/5 pb-2"><span className="text-black/50">Horario</span><span className="font-semibold">{g ? g.horario.map((h) => `${h.dia} ${h.hora}`).join(' · ') : '—'}</span></div>
          <div className="flex justify-between"><span className="text-black/50">Profesor</span><span className="font-semibold">{prof ? `${prof.nombre} ${prof.apPaterno}` : '—'}</span></div>
        </div>
      </div>
    </div>
  )
}
