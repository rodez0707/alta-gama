import { type FormEvent, useCallback, useMemo, useState } from 'react';
import { ConsultationService } from '../../application/consultationService';
import type {
  ConsultationRequest,
  ConsultationSubmissionResult,
} from '../../domain/consultation';
import { LocalConsultationGateway } from '../../infrastructure/localConsultationGateway';

const INITIAL_FORM: ConsultationRequest = {
  fullName: '',
  email: '',
  organization: '',
  investmentProfile: 'patrimonial',
  notes: '',
};

/** Hook managing private consultation form state and submission via ConsultationService. */
export function useConsultationForm() {
  const service = useMemo(
    () => new ConsultationService(new LocalConsultationGateway()),
    [],
  );

  const [form, setForm] = useState<ConsultationRequest>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<ConsultationSubmissionResult | null>(null);

  const updateField = useCallback(
    <K extends keyof ConsultationRequest>(field: K, value: ConsultationRequest[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setResult(null);
    },
    [],
  );

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setIsSubmitting(true);
      try {
        const submission = await service.submit(form);
        setResult(submission);
        if (submission.ok) {
          setForm(INITIAL_FORM);
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [form, service],
  );

  return {
    form,
    isSubmitting,
    result,
    updateField,
    handleSubmit,
  };
}
