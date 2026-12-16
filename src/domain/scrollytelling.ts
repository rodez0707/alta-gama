/** Identifier for each sequential scrollytelling stage. */
export type StageId = 'foundation' | 'structure' | 'facade' | 'interiors' | 'legacy';

/** Responsive asset variant for frame sequences. */
export type FrameVariant = 'desktop' | 'mobile';

/** Individual milestone or highlight within a scrollytelling stage. */
export interface StageMilestone {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly description: string;
}

/** Pure domain contract for a scrollytelling stage. */
export interface ScrollytellingStage {
  readonly id: StageId;
  readonly anchorId: string;
  readonly stepNumber: number;
  readonly frameCount: number;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly summary: string;
  readonly mediaAlt: string;
  readonly blurOnReveal?: boolean;
  readonly textAlign?: 'left' | 'right';
  readonly milestones: readonly StageMilestone[];
}

/** Descriptor for resolving individual frame URLs of a stage sequence. */
export interface StageFrameSequence {
  readonly stageId: StageId;
  readonly frameCount: number;
  getFrameUrl(frameIndex: number, variant: FrameVariant): string;
}

/** Resolved stage paired with its backup video URL and WebP frame sequence descriptor. */
export interface ResolvedScrollytellingStage {
  readonly stage: ScrollytellingStage;
  readonly videoSrc: string;
  readonly sequence?: StageFrameSequence;
}

/** Port for resolving stage media assets (Dependency Inversion). */
export interface StageMediaResolver {
  resolveVideo(stageId: StageId): string | undefined;
  resolveSequence?(stageId: StageId, frameCount: number): StageFrameSequence | undefined;
}

/** Stage 1: Subsuelo, Protección Legal y Estructura (5.0s @ 24fps = 120 frames). */
export const STAGE_ONE_FOUNDATION: ScrollytellingStage = {
  id: 'foundation',
  anchorId: 'etapa-1',
  stepNumber: 1,
  frameCount: 120,
  eyebrow: 'Etapa 01 · Subsuelo, Protección Legal y Estructura',
  title: 'De los Cimientos al Legado',
  subtitle: 'Ingeniería geotécnica, blindaje jurídico y cimentación de alta precisión.',
  summary:
    'Cada obra trascendente comienza bajo la superficie: estudios de suelo profundos, certeza registral absoluta y una estructura calculada para perdurar generaciones.',
  mediaAlt: 'Secuencia visual del subsuelo, cimentación y estructura inicial del proyecto.',
  milestones: [
    {
      id: 'subsoil',
      label: '01 · Subsuelo',
      title: 'Estudio geotécnico y excavación controlada',
      description: 'Análisis estructural del terreno y contención perimetral de alta resistencia.',
    },
    {
      id: 'legal',
      label: '02 · Blindaje Legal',
      title: 'Certeza jurídica y trazabilidad documental',
      description: 'Licencias, fideicomiso y cumplimiento normativo verificable desde el día uno.',
    },
    {
      id: 'structure',
      label: '03 · Cimentación',
      title: 'Núcleo estructural antisísmico',
      description: 'Concreto de alto desempeño y acero certificado para máxima estabilidad.',
    },
  ],
};

/** Stage 2: Infraestructura, Financiamiento y Viabilidad (6.0s @ 24fps = 144 frames). */
export const STAGE_TWO_INFRASTRUCTURE: ScrollytellingStage = {
  id: 'structure',
  anchorId: 'etapa-2',
  stepNumber: 2,
  frameCount: 144,
  eyebrow: 'Etapa 02 · Infraestructura, Financiamiento y Viabilidad',
  title: 'Estructura y Viabilidad',
  subtitle:
    'Columnas de acero y vigas maestras sobre cota cero respaldadas por capital estructurado.',
  summary:
    'La emergencia sobre cota cero integra ingeniería de acero, apalancamiento financiero disciplinado, flujo de caja proyectado y supervisión técnica con planos lumínicos de precisión.',
  mediaAlt:
    'Secuencia visual de la emergencia sobre cota cero, columnas de acero, vigas maestras y planos lumínicos.',
  milestones: [
    {
      id: 'elevation',
      label: '01 · Cota Cero',
      title: 'Columnas de acero y vigas maestras',
      description:
        'Montaje estructural sobre cota cero con tolerancias milimétricas y rigidez certificada.',
    },
    {
      id: 'finance',
      label: '02 · Capital Estructurado',
      title: 'Apalancamiento, flujo de caja y diversificación',
      description:
        'Modelo financiero con control de tasas, cobertura de liquidez y estructura de inversión sólida.',
    },
    {
      id: 'supervision',
      label: '03 · Supervisión Técnica',
      title: 'Auditoría de obra y planos lumínicos',
      description:
        'Trazabilidad técnica continua e integración temprana de ingeniería lumínica y redes.',
    },
  ],
};

/** Stage 3: El Núcleo y la Envolvente — Soluciones Integrales (6.0s @ 24fps = 144 frames). */
export const STAGE_THREE_FACADE: ScrollytellingStage = {
  id: 'facade',
  anchorId: 'etapa-3',
  stepNumber: 3,
  frameCount: 144,
  eyebrow: 'Etapa 03 · El Núcleo y la Envolvente',
  title: 'Soluciones Integrales',
  subtitle:
    'Cristal tintado, piedra arquitectónica y líneas de luz dorada conectando corporativo, residencial y comercial.',
  summary:
    'Grúas de precisión ensamblan la envolvente mientras los cortes abiertos revelan salas de juntas ejecutivas, atrios residenciales de lujo y áreas comerciales articuladas en un solo ecosistema.',
  mediaAlt:
    'Secuencia visual de la envolvente de cristal tintado y piedra arquitectónica, grúas de precisión y cortes abiertos con luz dorada.',
  milestones: [
    {
      id: 'envelope',
      label: '01 · Envolvente',
      title: 'Cristal tintado y piedra arquitectónica',
      description:
        'Fachada de alto desempeño térmico y acústico montada con grúas de precisión.',
    },
    {
      id: 'programs',
      label: '02 · Tres Frentes',
      title: 'Salas ejecutivas, atrios de lujo y comercio',
      description:
        'Cortes abiertos que integran espacios corporativos, residenciales y comerciales.',
    },
    {
      id: 'light-integration',
      label: '03 · Conexión Lumínica',
      title: 'Líneas de luz dorada en un solo núcleo',
      description:
        'Trazos lumínicos arquitectónicos que unifican circulaciones, atmósferas y experiencias.',
    },
  ],
};

/** Stage 4: El Legado Consolidado — Bienvenida en el Distrito Financiero (7.0s @ 24fps = 168 frames). */
export const STAGE_FOUR_LEGACY: ScrollytellingStage = {
  id: 'legacy',
  anchorId: 'etapa-4',
  stepNumber: 4,
  frameCount: 168,
  eyebrow: 'Etapa 04 · El Legado Consolidado',
  title: 'Bienvenido a Alta Gama',
  subtitle:
    'Tu patrimonio en lo más alto del distrito financiero: arquitectura terminada, habitada y lista para recibirte.',
  summary:
    'La culminación de la obra trasciende la arquitectura: un activo terminado, operado y habitado que consolida valor patrimonial y presencia en el corazón financiero de la ciudad.',
  mediaAlt:
    'Secuencia visual del ascenso al ático y terrazas al atardecer hasta el plano general del edificio terminado en el distrito financiero.',
  blurOnReveal: false,
  textAlign: 'right',
  milestones: [
    {
      id: 'penthouse',
      label: '01 · Ático y Terrazas',
      title: 'Espacios panorámicos al atardecer',
      description: 'Terrazas privadas en altura diseñadas para contemplación y hospitalidad ejecutiva.',
    },
    {
      id: 'district',
      label: '02 · Distrito Financiero',
      title: 'Presencia urbana consolidada',
      description: 'Edificio terminado e integrado en el eje corporativo de mayor plusvalía.',
    },
    {
      id: 'heritage',
      label: '03 · Legado Activo',
      title: 'Valor patrimonial en operación',
      description: 'Inmueble habitado con gobernanza técnica, jurídica y financiera de largo plazo.',
    },
  ],
};

/** Ordered collection of active scrollytelling stages (complete 4-stage journey). */
export const SCROLLYTELLING_STAGES: readonly ScrollytellingStage[] = [
  STAGE_ONE_FOUNDATION,
  STAGE_TWO_INFRASTRUCTURE,
  STAGE_THREE_FACADE,
  STAGE_FOUR_LEGACY,
];
