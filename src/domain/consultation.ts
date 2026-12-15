/** Key patrimonial pillar summarizing the institutional value proposition. */
export interface HeritagePillar {
  readonly id: 'protected' | 'structured' | 'maximized';
  readonly index: string;
  readonly title: string;
  readonly description: string;
}

/** Input payload for scheduling a private wealth advisory consultation. */
export interface ConsultationRequest {
  readonly fullName: string;
  readonly email: string;
  readonly organization: string;
  readonly investmentProfile: 'patrimonial' | 'corporate' | 'family-office';
  readonly notes: string;
}

/** Result of submitting a private consultation request. */
export interface ConsultationSubmissionResult {
  readonly ok: boolean;
  readonly message: string;
}

/** Port for submitting consultation requests (Dependency Inversion). */
export interface ConsultationGateway {
  submit(request: ConsultationRequest): Promise<ConsultationSubmissionResult>;
}

/** The three patrimonial pillars shown in the institutional closing section. */
export const HERITAGE_PILLARS: readonly HeritagePillar[] = [
  {
    id: 'protected',
    index: '01',
    title: 'Protegido',
    description:
      'Blindaje jurídico integral, trazabilidad registral y control geotécnico desde la cimentación.',
  },
  {
    id: 'structured',
    index: '02',
    title: 'Estructurado',
    description:
      'Capital disciplinado, flujo de caja proyectado y supervisión técnica verificable en cada hito.',
  },
  {
    id: 'maximized',
    index: '03',
    title: 'Maximizado',
    description:
      'Activo terminado y habitado en el distrito financiero con diseño atemporal y plusvalía sostenida.',
  },
];
