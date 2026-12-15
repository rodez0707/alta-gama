import type {
  ConsultationGateway,
  ConsultationRequest,
  ConsultationSubmissionResult,
} from '../domain/consultation';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and submits private wealth advisory requests through an injected
 * ConsultationGateway port.
 */
export class ConsultationService {
  private readonly gateway: ConsultationGateway;

  constructor(gateway: ConsultationGateway) {
    this.gateway = gateway;
  }

  validate(request: ConsultationRequest): string | null {
    if (request.fullName.trim().length < 2) {
      return 'Ingresa tu nombre completo para coordinar la asesoría.';
    }
    if (!EMAIL_PATTERN.test(request.email.trim())) {
      return 'Ingresa un correo electrónico corporativo o personal válido.';
    }
    return null;
  }

  async submit(request: ConsultationRequest): Promise<ConsultationSubmissionResult> {
    const validationError = this.validate(request);
    if (validationError) {
      return { ok: false, message: validationError };
    }

    return this.gateway.submit({
      ...request,
      fullName: request.fullName.trim(),
      email: request.email.trim(),
      organization: request.organization.trim(),
      notes: request.notes.trim(),
    });
  }
}
