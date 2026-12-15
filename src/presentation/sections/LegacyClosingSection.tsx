import { HERITAGE_PILLARS, type ConsultationRequest } from '../../domain/consultation';
import { useConsultationForm } from '../hooks/useConsultationForm';

const INPUT_BASE_CLASS =
  'mt-1.5 w-full rounded-lg border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-border-strong focus:outline-none';

/**
 * Institutional closing section: summarizes the three patrimonial pillars
 * (Protegido, Estructurado, Maximizado) and provides an accessible private consultation CTA.
 */
export function LegacyClosingSection() {
  const { form, isSubmitting, result, updateField, handleSubmit } = useConsultationForm();

  return (
    <section
      id="cierre-patrimonial"
      aria-labelledby="closing-heading"
      className="border-t border-border-subtle bg-bg-primary py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="scroll-reveal max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-accent-primary uppercase sm:text-sm">
            Síntesis Patrimonial
          </p>
          <h2
            id="closing-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl"
          >
            Un activo diseñado para trascender
          </h2>
          <p className="mt-4 text-sm font-normal leading-relaxed text-text-secondary sm:text-base">
            Desde el subsuelo hasta el distrito financiero, cada decisión técnica, jurídica y
            financiera converge en tres pilares verificables.
          </p>
        </div>

        {/* 3 Patrimonial Pillars (Luxury Glassmorphism Cards) */}
        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-8 -z-0 opacity-70 blur-3xl"
            style={{
              background:
                'radial-gradient(60% 50% at 50% 50%, color-mix(in srgb, var(--accent-primary) 14%, transparent) 0%, transparent 100%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HERITAGE_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="scroll-reveal group relative overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--text-primary)_14%,transparent)] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--accent-primary)_55%,transparent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
                style={{
                  background:
                    'linear-gradient(135deg, color-mix(in srgb, var(--bg-elevated) 62%, transparent) 0%, color-mix(in srgb, var(--bg-secondary) 38%, transparent) 100%)',
                  boxShadow:
                    'inset 0 1px 0 0 color-mix(in srgb, var(--text-primary) 20%, transparent), 0 24px 48px -24px color-mix(in srgb, var(--bg-primary) 90%, transparent)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="mb-5 h-px w-12 transition-all duration-500 group-hover:w-20 motion-reduce:transition-none"
                  style={{
                    background:
                      'linear-gradient(to right, var(--accent-primary), transparent)',
                  }}
                />
                <span className="text-xs font-semibold tracking-[0.2em] text-accent-primary uppercase">
                  Pilar {pillar.index}
                </span>
                <h3 className="mt-2 text-xl font-bold tracking-tight text-text-primary">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm font-normal leading-relaxed text-text-secondary">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Private Consultation CTA & Form */}
        <div
          id="consulta-privada"
          className="scroll-reveal mt-16 grid grid-cols-1 gap-10 rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-10 lg:mt-20 lg:grid-cols-12 lg:gap-12"
        >
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-accent-primary uppercase">
                Asesoría Privada
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
                Agenda una consulta patrimonial confidencial
              </h3>
              <p className="mt-4 text-sm font-normal leading-relaxed text-text-secondary">
                Accede al dossier financiero, análisis jurídico y disponibilidad privada de unidades
                corporativas y residenciales de alta gama.
              </p>
            </div>

            <dl className="mt-8 space-y-3 border-t border-border-subtle pt-6 text-xs text-text-muted sm:text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-text-secondary">Atención</dt>
                <dd>Directiva y personalizada</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-text-secondary">Documentación</dt>
                <dd>Dossier técnico y fideicomiso</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-text-secondary">Confidencialidad</dt>
                <dd>Acuerdo NDA disponible</dd>
              </div>
            </dl>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 lg:col-span-7"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className="block text-xs font-semibold text-text-secondary">
                  Nombre completo *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Ej. Carlos Mendoza"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className={INPUT_BASE_CLASS}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-text-secondary">
                  Correo electrónico *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nombre@empresa.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={INPUT_BASE_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="organization"
                  className="block text-xs font-semibold text-text-secondary"
                >
                  Empresa o Family Office
                </label>
                <input
                  id="organization"
                  name="organization"
                  type="text"
                  autoComplete="organization"
                  placeholder="Opcional"
                  value={form.organization}
                  onChange={(e) => updateField('organization', e.target.value)}
                  className={INPUT_BASE_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="investmentProfile"
                  className="block text-xs font-semibold text-text-secondary"
                >
                  Perfil de consulta
                </label>
                <select
                  id="investmentProfile"
                  name="investmentProfile"
                  value={form.investmentProfile}
                  onChange={(e) =>
                    updateField(
                      'investmentProfile',
                      e.target.value as ConsultationRequest['investmentProfile'],
                    )
                  }
                  className={INPUT_BASE_CLASS}
                >
                  <option value="patrimonial">Inversión Patrimonial</option>
                  <option value="corporate">Espacio Corporativo</option>
                  <option value="family-office">Family Office / Institucional</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="notes" className="block text-xs font-semibold text-text-secondary">
                Comentarios o disponibilidad
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                placeholder="Indícanos el enfoque de tu interés o horario preferido..."
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                className={INPUT_BASE_CLASS}
              />
            </div>

            {result && (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-medium sm:text-sm ${
                  result.ok ? 'text-status-success' : 'text-status-error'
                }`}
              >
                {result.message}
              </p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center rounded-lg bg-accent-primary px-6 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? 'Registrando solicitud...' : 'Solicitar consulta privada'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
