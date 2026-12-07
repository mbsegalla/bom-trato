import { CircleAlert, CloudOff, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getRequestErrorTitle, requestMessages } from '@/shared/http/requestError';

interface RequestErrorStateProps {
  message: string;
  onRetry: () => void;
  className?: string;
  title?: string;
  headingLevel?: 'h1' | 'h2';
}

export function RequestErrorState({
  message,
  onRetry,
  className,
  title,
  headingLevel: Heading = 'h2',
}: RequestErrorStateProps) {
  const connection =
    message === requestMessages.connection ||
    message === requestMessages.offline ||
    message === requestMessages.timeout ||
    message === requestMessages.unavailable;

  const Icon = connection ? CloudOff : CircleAlert;

  return (
    <div className={cn('rounded-xl border border-border bg-card px-4 py-10 text-center sm:px-6', className)}>
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon aria-hidden="true" className="size-6" />
        </div>

        <Heading className="mt-4 font-heading text-lg font-semibold tracking-tight">
          {title ?? getRequestErrorTitle(message)}
        </Heading>

        <p role="alert" className="mt-2 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
          {message}
        </p>

        <Button type="button" variant="outline" onClick={onRetry} className="mt-5 min-h-11 cursor-pointer">
          <RefreshCw aria-hidden="true" className="size-4" />
          Tentar novamente
        </Button>
      </div>
    </div>
  );
}
