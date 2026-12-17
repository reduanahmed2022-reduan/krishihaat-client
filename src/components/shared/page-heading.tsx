import { cn } from '@/lib/utils';

interface PageHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeading({
  eyebrow,
  title,
  description,
  children,
  className,
}: PageHeadingProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">
          {eyebrow}
        </p>
      )}
      <h1 className="max-w-3xl text-3xl font-bold text-brand-deep sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h1>
      {description && <p className="max-w-2xl leading-relaxed text-muted">{description}</p>}
      {children}
    </div>
  );
}
