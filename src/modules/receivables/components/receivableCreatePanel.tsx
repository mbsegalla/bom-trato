'use client';

import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { FormPanel, FormPanelBody, FormPanelFooter } from '@/components/formPanel';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/datePicker';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatDateInput } from '@/shared/formatters/date.formatter';

import { createReceivableFormSchema } from '../schemas/receivable.schema';
import { createReceivableFromWorkOrder } from '../services/receivable.service';
import type { Receivable } from '../types/receivable.types';

interface ReceivableCreatePanelProps {
  organizationId: string;
  workOrderId: string;
  title: string;
  onClose(): void;
  onCreated(receivable: Receivable): void;
}

export function ReceivableCreatePanel({
  organizationId,
  workOrderId,
  title,
  onClose,
  onCreated,
}: ReceivableCreatePanelProps) {
  const submittingRef = useRef(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [defaultDueAt] = useState(() => formatDateInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)));

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (event) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const data = new FormData(event.currentTarget);

    const parsed = createReceivableFormSchema.safeParse({
      dueAt: String(data.get('dueAt') ?? ''),
      notes: String(data.get('notes') ?? ''),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Confira os dados informados.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const receivable = await createReceivableFromWorkOrder(organizationId, workOrderId, parsed.data);

      toast.success('Recebível criado com sucesso.');

      onCreated(receivable);
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível criar o recebível.';

      setError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <FormPanel title="Criar recebível" description={title} submitting={submitting} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <fieldset disabled={submitting} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <FormPanelBody>
            <div className="space-y-2">
              <Label htmlFor="create-receivable-due">Vencimento *</Label>

              <DatePicker
                id="create-receivable-due"
                name="dueAt"
                defaultValue={defaultDueAt}
                placeholder="Selecione o vencimento"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-receivable-notes">Observações</Label>

              <Textarea id="create-receivable-notes" name="notes" maxLength={2000} className="min-h-32 rounded-xl" />
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </FormPanelBody>

          <FormPanelFooter>
            <Button type="button" variant="outline" disabled={submitting} onClick={onClose}>
              Cancelar
            </Button>

            <Button type="submit" disabled={submitting} className="cursor-pointer">
              {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              Criar recebível
            </Button>
          </FormPanelFooter>
        </fieldset>
      </form>
    </FormPanel>
  );
}
