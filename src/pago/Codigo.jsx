import { QRCodeSVG } from 'qrcode.react'

/** Código de pago o de recojo, como QR y como texto para dictarlo (CU-06). */
export default function Codigo({ valor, titulo, children }) {
  return (
    <section className="flex flex-col items-center gap-6 rounded-xl border border-borde bg-panel p-6 sm:flex-row sm:items-start">
      <div className="shrink-0 rounded-lg border border-borde bg-white p-4">
        <QRCodeSVG value={valor} size={168} title={`Código ${valor}`} />
      </div>
      <div className="w-full">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <p className="my-3 text-3xl font-bold tracking-[0.08em] tabular-nums">
          {valor.slice(0, 4)} {valor.slice(4)}
        </p>
        <p className="max-w-prose">{children}</p>
      </div>
    </section>
  )
}
