import type {
  ConsultationGateway,
  ConsultationRequest,
  ConsultationSubmissionResult,
} from '../domain/consultation';

/**
 * Default client-side adapter for private consultation requests.
 * Ready to be swapped for an HTTP/CRM gateway without touching domain or UI.
 */
export class LocalConsultationGateway implements ConsultationGateway {
  async submit(request: ConsultationRequest): Promise<ConsultationSubmissionResult> {
    const referenceCode = `AG-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    return {
      ok: true,
      message: `Solicitud registrada (${referenceCode}). Nuestro equipo patrimonial contactará a ${request.fullName} en breve.`,
    };
  }
}
