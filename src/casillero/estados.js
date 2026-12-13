import { Clock, Lock, Wrench } from 'lucide-react'

/** Cada estado se distingue por color, icono y texto: nunca solo por color. */
export const ESTADOS = {
  LIBRE: { texto: 'Libre', Icono: null },
  BLOQUEADO: { texto: 'Alguien lo está pagando', Icono: Clock },
  RESERVADO: { texto: 'Reservado', Icono: Clock },
  OCUPADO: { texto: 'Ocupado', Icono: Lock },
  INHABILITADO: { texto: 'Fuera de servicio', Icono: Wrench },
}
