import { TabButton } from '@/components/ui/tabButton';
import { cn } from '@/lib/utils';

interface ListStatusFilterProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function ListStatusFilter<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: ListStatusFilterProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-x-4 gap-y-1', className)}>
      {options.map((option) => (
        <TabButton
          key={option.value}
          type="button"
          size="sm"
          active={value === option.value}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="min-h-11 px-2"
        >
          {option.label}
        </TabButton>
      ))}
    </div>
  );
}
