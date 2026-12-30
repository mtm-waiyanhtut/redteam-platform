interface Props {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

export function SectionCard({ title, description, badge, children }: Props) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card/70 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-3.5">
        <div>
          <h2 className="font-editorial text-base font-medium text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {badge}
      </div>
      {children}
    </section>
  );
}
