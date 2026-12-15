/** Minimalist institutional brand footer using strictly semantic tokens. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-bg-primary py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="inline-block h-2 w-2 rounded-full bg-accent-primary" aria-hidden="true" />
          <span className="text-xs font-bold tracking-[0.2em] text-text-primary uppercase">
            Alta Gama
          </span>
          <span className="text-xs text-text-muted">· Arquitectura &amp; Patrimonio</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-text-muted">
          <a
            href="#scrollytelling-track"
            className="transition-colors hover:text-text-primary"
          >
            Volver al inicio
          </a>
          <span>© {new Date().getFullYear()} Alta Gama. Todos los derechos reservados.</span>
        </div>
      </div>
    </footer>
  );
}
