'use client';

import { CheckCircle2, LoaderCircle, Send } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useRef, useState } from 'react';

import { FormPanel, FormPanelBody, FormPanelFooter } from '@/components/formPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatBrazilianPhoneInput } from '@/shared/formatters/phone.formatter';

import { publicLeadFormSchema } from '../schemas/lead.schema';
import { createPublicLead } from '../services/publicLead.service';

interface PublicLeadService {
  id: string;
  name: string;
}

interface PublicLeadRequestProps {
  slug: string;
  professionalName: string;
  services: PublicLeadService[];
}

export function PublicLeadRequest({ slug, professionalName, services }: PublicLeadRequestProps) {
  const requestKeyRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const serviceOptions = [
    {
      value: null,
      label: 'Ainda não sei / outro serviço',
    },
    ...services.map((service) => ({
      value: service.id,
      label: service.name,
    })),
  ];

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    const data = new FormData(event.currentTarget);

    const parsed = publicLeadFormSchema.safeParse({
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      phone,
      catalogServiceId: String(data.get('catalogServiceId') ?? '') || null,
      message: String(data.get('message') ?? ''),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Confira os dados informados.');
      return;
    }

    const requestKey = requestKeyRef.current ?? crypto.randomUUID();

    requestKeyRef.current = requestKey;

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      await createPublicLead(slug, requestKey, parsed.data);

      requestKeyRef.current = null;
      setSubmitted(true);
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível enviar sua solicitação.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <Button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="min-h-12 cursor-pointer rounded-xl px-4"
      >
        <Send aria-hidden="true" className="size-4" />
        {submitted ? 'Ver solicitação enviada' : 'Solicitar orçamento'}
      </Button>
    );
  }

  return (
    <FormPanel
      title="Solicitar orçamento"
      description={`Envie sua solicitação para ${professionalName}.`}
      submitting={submitting}
      onClose={() => setOpen(false)}
    >
      {submitted ? (
        <div
          role="status"
          className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-5 text-center sm:p-8"
        >
          <div className="max-w-sm min-w-0">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success-surface text-success">
              <CheckCircle2 aria-hidden="true" className="size-7" />
            </span>

            <h3 className="mt-5 text-xl font-semibold">Solicitação enviada</h3>

            <p className="mt-3 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
              {professionalName} recebeu sua solicitação e poderá entrar em contato pelos dados informados.
            </p>

            <Button type="button" onClick={() => setOpen(false)} className="mt-6 min-h-11 cursor-pointer">
              Concluir
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <fieldset disabled={submitting} className="flex min-h-0 min-w-0 flex-1 flex-col">
            <FormPanelBody>
              <div className="space-y-2">
                <Label htmlFor="lead-name">Nome *</Label>
                <Input id="lead-name" name="name" autoComplete="name" maxLength={100} className="h-12 rounded-xl" />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="lead-email">E-mail</Label>
                  <Input
                    id="lead-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    className="h-12 rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-phone">Telefone *</Label>
                  <Input
                    id="lead-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    maxLength={15}
                    required
                    onChange={(event) => setPhone(formatBrazilianPhoneInput(event.currentTarget.value))}
                    placeholder="(34) 99999-9999"
                    className="h-12 rounded-xl"
                  />
                </div>
              </div>

              {services.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="lead-service">Serviço</Label>

                  <Select<string | null> name="catalogServiceId" items={serviceOptions} defaultValue={null}>
                    <SelectTrigger id="lead-service" className="h-12 w-full min-w-0 cursor-pointer rounded-xl px-3">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {serviceOptions.map((option) => (
                        <SelectItem key={option.value ?? 'other'} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="lead-message">O que você precisa? *</Label>

                <Textarea
                  id="lead-message"
                  name="message"
                  maxLength={2000}
                  placeholder="Conte o que precisa, detalhes do serviço e informações que podem ajudar no orçamento."
                  className="min-h-40 rounded-xl"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <p className="text-xs leading-relaxed text-muted-foreground">
                Seus dados serão compartilhados com {professionalName} exclusivamente para atendimento desta
                solicitação. O profissional poderá entrar em contato pelo WhatsApp. Consulte o nosso{' '}
                <a
                  href="/privacidade"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  Aviso de Privacidade
                </a>
                .
              </p>
            </FormPanelBody>

            <FormPanelFooter>
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setOpen(false)}
                className="cursor-pointer"
              >
                Cancelar
              </Button>

              <Button type="submit" disabled={submitting} className="cursor-pointer">
                {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                Enviar solicitação
              </Button>
            </FormPanelFooter>
          </fieldset>
        </form>
      )}
    </FormPanel>
  );
}
