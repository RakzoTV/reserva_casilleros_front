import { QRCodeSVG } from 'qrcode.react'

export default function QrSimulado({ concepto }) {
  return (
    <div className="flex items-center gap-5">
      <div className="shrink-0 rounded-lg border border-borde bg-white p-3">
        <QRCodeSVG value={`PAGO SIMULADO | ${concepto}`} size={128} title="Código QR de pago simulado" />
      </div>
      <p>Pago simulado: no se cobra dinero real. Presiona el botón para continuar como si hubieras pagado.</p>
    </div>
  )
}
