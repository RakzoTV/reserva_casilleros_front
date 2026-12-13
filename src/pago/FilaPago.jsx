import { Check, Clock, X } from 'lucide-react'
import { bolivianos, diaCompleto } from '../comun/formato.js'

const ESTADOS = {
  CONFIRMADO: { texto: 'Pagado', Icono: Check, color: 'text-libre' },
  PENDIENTE: { texto: 'Pendiente', Icono: Clock, color: 'text-[oklch(0.5_0.1_70)]' },
  ANULADO: { texto: 'Anulado', Icono: X, color: 'text-tinta-suave' },
}

/** Con `conEstudiante` (listados del admin) encabeza el nombre. `children` es la acción de la fila. */
export default function FilaPago({ pago, inicial, conEstudiante = false, children }) {
  const { texto, Icono, color } = ESTADOS[pago.estado]
  const concepto = inicial ? 'Primer mes y candado' : 'Mensualidad'
  return (
    <li className="py-3.5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium break-words">{conEstudiante ? `${pago.nombres} ${pago.paterno}` : concepto}</p>
          <p className="text-sm text-tinta-suave">
            {conEstudiante && `${concepto}. `}
            {diaCompleto(pago.fecha)}. {pago.metodoPago}, casillero {pago.numeroCasillero}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className={`font-semibold tabular-nums ${pago.estado === 'ANULADO' ? 'text-tinta-suave line-through' : ''}`}>
            {bolivianos(pago.monto)}
          </p>
          <p className={`flex items-center justify-end gap-1 text-sm font-medium ${color}`}>
            <Icono size={14} strokeWidth={2.5} aria-hidden />
            {texto}
          </p>
        </div>
      </div>
      {children}
    </li>
  )
}
