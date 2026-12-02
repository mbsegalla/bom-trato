'use client';

import { X } from 'lucide-react';
import { type ReactNode, useId } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FormPanelProps {
  title: string;
  description: string;
  submitting: boolean;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}

export function FormPanel({ title, description, submitting, onClose, wide = false, children }: FormPanelProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <div className="fixed inset-0 z-60 flex justify-end bg-foreground/20 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={submitting || undefined}
        className={cn(
          'flex h-dvh w-full min-w-0 flex-col overflow-hidden border-l border-border bg-background shadow-xl',
          wide ? 'max-w-2xl' : 'max-w-xl',
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="font-heading text-xl font-semibold tracking-tight wrap-break-word sm:text-2xl">
              {title}
            </h2>

            <p id={descriptionId} className="mt-1 text-sm leading-relaxed wrap-break-word text-muted-foreground">
              {description}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Fechar"
            disabled={submitting}
            onClick={onClose}
            className="size-11 cursor-pointer"
          >
            <X aria-hidden="true" className="size-5" />
          </Button>
        </header>

        {children}
      </section>
    </div>
  );
}

export function FormPanelBody({ children, spacious = false }: { children: ReactNode; spacious?: boolean }) {
  return (
    <div
      className={cn(
        'relative min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-5 sm:px-6 sm:py-6',
        spacious ? 'space-y-6' : 'space-y-5',
      )}
    >
      {children}
    </div>
  );
}

export function FormPanelFooter({ children, spread = false }: { children: ReactNode; spread?: boolean }) {
  return (
    <footer
      className={cn(
        'flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-background px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:px-6 [&>button]:min-h-11 [&>button]:whitespace-normal',
        spread ? 'sm:items-center sm:justify-between' : 'sm:justify-end',
      )}
    >
      {children}
    </footer>
  );
}
