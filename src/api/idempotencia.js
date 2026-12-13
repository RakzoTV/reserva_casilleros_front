/**
 * Clave para la cabecera Idempotency-Key: reintentar con la misma no duplica el alquiler ni el pago.
 * Es un UUID v4. crypto.randomUUID no existe al abrir la página por IP sin https (por ejemplo, desde el celular).
 */
export function nuevaClave() {
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

export function conClave(clave) {
  return { headers: { 'Idempotency-Key': clave } }
}
