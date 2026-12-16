'use client';

import { LoaderCircle, X } from 'lucide-react';
import { useId } from 'react';

import { Button } from '@/components/ui/button';

interface ConfirmationDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  loading?: boolean;
  onCancel(): void;
  onConfirm(): void;
}

export function ConfirmationDialog({
  title,
  description,
  confirmLabel,
  destructive = false,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-sm">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={loading || undefined}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md min-w-0 overflow-y-auto overscroll-y-contain rounded-2xl border border-border bg-background p-4 shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="font-heading text-xl font-semibold wrap-break-word">
              {title}
            </h2>

            <p id={descriptionId} className="mt-2 text-sm leading-relaxed wrap-break-word text-muted-foreground">
              {description}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={loading}
            onClick={onCancel}
            aria-label="Fechar"
            className="size-11 cursor-pointer"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={onCancel}
            className="min-h-11 cursor-pointer whitespace-normal"
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant={destructive ? 'destructive' : 'default'}
            disabled={loading}
            onClick={onConfirm}
            className="min-h-11 cursor-pointer whitespace-normal"
          >
            {loading && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}

            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
