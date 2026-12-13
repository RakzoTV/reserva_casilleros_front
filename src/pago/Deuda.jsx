import { bolivianos, diaCorto } from '../comun/formato.js'

/** Detalle de la deuda (CU-07): cada cuota con su mora y lo ya pagado, y el total. */
export default function Deuda({ deuda, titulo = 'Tu deuda' }) {
  return (
    <section className="rounded-xl border border-borde bg-panel p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <p className="text-2xl font-bold tabular-nums">{bolivianos(deuda.total)}</p>
      </div>
      <ul className="mt-3 divide-y divide-borde border-t border-borde tabular-nums">
        {deuda.cuotas.map((c) => (
          <li key={c.idCuota} className="flex justify-between gap-4 py-3 last:pb-0">
            <div>
              <p className="font-medium">Cuota del {diaCorto(c.periodo)}</p>
              <p className={`text-sm ${c.mora > 0 ? 'text-error' : 'text-tinta-suave'}`}>
                {c.mora > 0
                  ? `Venció el ${diaCorto(c.fechaVencimiento)}: suma ${bolivianos(c.mora)} de mora`
                  : `Sin mora hasta el ${diaCorto(c.fechaVencimiento)}`}
              </p>
              {c.pagado > 0 && <p className="text-sm text-tinta-suave">Pagado {bolivianos(c.pagado)}</p>}
            </div>
            <p className="shrink-0 font-medium">{bolivianos(c.saldo)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
