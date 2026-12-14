// Las mismas reglas que CreateEstudianteDTO en el backend, que siempre tiene la última palabra.
// `formato` se revisa mientras se escribe; `completo`, recién al salir del campo.
const NOMBRE = { formato: /^\s*(\p{L}[\p{L}\p{M} .'’-]*)?$/u, mensaje: 'Solo se permiten letras' }

const REGLAS = {
  nombres: { ...NOMBRE, vacio: 'Los nombres son obligatorios', max: 100 },
  paterno: { ...NOMBRE, vacio: 'El apellido paterno es obligatorio', max: 60 },
  materno: { ...NOMBRE, vacio: 'El apellido materno es obligatorio', max: 60 },
  registro: {
    formato: /^\s*[A-Za-z0-9]*\s*$/,
    mensaje: 'Solo se permiten letras y números',
    vacio: 'El registro universitario es obligatorio',
    max: 20,
  },
  telefono: {
    formato: /^[0-9+ ]*$/,
    mensaje: 'Solo se permiten números, espacios y +',
    completo: /^$|^.{7,20}$/,
    incompleto: 'Debe tener entre 7 y 20 números',
  },
  correo: {
    vacio: 'El correo es obligatorio',
    max: 150,
    completo: /^[^\s@]+@[^\s@]+$/,
    incompleto: 'El correo no es válido',
  },
  password: {
    vacio: 'La contraseña es obligatoria',
    completo: /^.{6,36}$/,
    incompleto: 'Debe tener entre 6 y 36 caracteres',
  },
}

/** Mensaje de error del campo, o undefined. Con `escribiendo` no reclama lo que todavía falta escribir. */
export function errorDe(campo, valor, escribiendo = false) {
  const regla = REGLAS[campo]
  if (!regla) return undefined
  if (regla.formato && !regla.formato.test(valor)) return regla.mensaje
  if (regla.max && valor.length > regla.max) return `Máximo ${regla.max} caracteres`
  if (escribiendo) return undefined
  if (regla.vacio && !valor.trim()) return regla.vacio
  if (regla.completo && !regla.completo.test(valor)) return regla.incompleto
  return undefined
}

/** Errores de todo el formulario: { campo: mensaje } */
export function erroresDe(datos) {
  return Object.fromEntries(
    Object.keys(REGLAS)
      .map((campo) => [campo, errorDe(campo, datos[campo] ?? '')])
      .filter(([, mensaje]) => mensaje),
  )
}
