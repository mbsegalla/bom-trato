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

import { updateReceivableFormSchema } from '../schemas/receivable.schema';
import { updateReceivable } from '../services/receivable.service';
import type { Receivable } from '../types/receivable.types';

interface ReceivableEditPanelProps {
  receivable: Receivable;
  onClose(): void;
  onSaved(receivable: Receivable): void;
}

export function ReceivableEditPanel({ receivable, onClose, onSaved }: ReceivableEditPanelProps) {
  const submittingRef = useRef(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (event) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const data = new FormData(event.currentTarget);

    const parsed = updateReceivableFormSchema.safeParse({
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
      const updated = await updateReceivable(receivable.organizationId, receivable.id, receivable.version, parsed.data);

      toast.success('Recebível atualizado com sucesso.');

      onSaved(updated);
      onClose();
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível atualizar o recebível.';

      setError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <FormPanel
      title="Editar recebível"
      description="Atualize o vencimento ou as observações."
      submitting={submitting}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <fieldset disabled={submitting} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <FormPanelBody>
            <div className="space-y-2">
              <Label htmlFor="receivable-due-at">Vencimento *</Label>

              <DatePicker
                id="receivable-due-at"
                name="dueAt"
                defaultValue={formatDateInput(receivable.dueAt)}
                placeholder="Selecione o vencimento"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="receivable-notes">Observações</Label>

              <Textarea
                id="receivable-notes"
                name="notes"
                maxLength={2000}
                defaultValue={receivable.notes ?? ''}
                className="min-h-36 rounded-xl"
              />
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

            <Button type="submit" disabled={submitting}>
              {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              Salvar alterações
            </Button>
          </FormPanelFooter>
        </fieldset>
      </form>
    </FormPanel>
  );
}
