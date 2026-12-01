interface LegalContentsProps {
  sections: string[];
}

export function LegalContents({ sections }: LegalContentsProps) {
  return (
    <nav aria-label="Índice do documento" className="mt-8 rounded-xl border border-border bg-muted/20 p-5 sm:p-6">
      <h2 className="text-base font-semibold">Neste documento</h2>

      <ol className="mt-4 grid list-decimal gap-x-6 gap-y-3 pl-5 text-sm sm:grid-cols-2">
        {sections.map((section, index) => (
          <li key={section}>
            <a
              href={`#section-${index + 1}`}
              className="text-muted-foreground hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {section}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
