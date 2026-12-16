import { BadgeCheck, Star } from 'lucide-react';

import { formatDate } from '@/shared/formatters/date.formatter';

interface ReviewCardProps {
  reviewerDisplayName: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export function ReviewCard({ reviewerDisplayName, rating, comment, createdAt }: ReviewCardProps) {
  return (
    <article className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{reviewerDisplayName}</p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <BadgeCheck aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
            Serviço verificado
          </p>
        </div>

        <div role="img" className="flex shrink-0" aria-label={`${rating} de 5 estrelas`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              aria-hidden="true"
              fill={index < rating ? 'currentColor' : 'none'}
              className={index < rating ? 'size-4 text-primary' : 'size-4 text-muted-foreground/40'}
            />
          ))}
        </div>
      </div>

      {comment && (
        <p className="mt-4 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">
          {comment}
        </p>
      )}

      <p className="mt-4 text-xs text-muted-foreground">{formatDate(createdAt)}</p>
    </article>
  );
}
