export const ESTADO_ALQUILER = {
  RESERVADO: 'Reservado, falta pagar',
  ACTIVO: 'Activo',
  FINALIZADO: 'Terminado',
  CANCELADO: 'Cancelado',
}

export function esVigente(alquiler) {
  return alquiler.estado === 'RESERVADO' || alquiler.estado === 'ACTIVO'
}
