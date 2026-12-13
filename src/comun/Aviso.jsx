/** Pantalla sin contenido: explica qué pasa y ofrece el siguiente paso. */
export default function Aviso({ titulo, texto, children }) {
  return (
    <section className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      <p className="mt-2 text-tinta-suave">{texto}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </section>
  )
}
