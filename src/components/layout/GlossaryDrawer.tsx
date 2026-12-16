import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { GLOSSARY_ENTRIES } from '@/config/glossary';

export interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Auftrag 185 (Welle 6): zentrales Glossar im Header. Listet alle Fachkürzel der
 * Oberfläche alphabetisch, filterbar über ein Suchfeld. Die Erklärungen erscheinen
 * zusätzlich überall dort als Tooltip, wo Kürzel im Text ausgezeichnet sind.
 */
export function GlossaryDrawer({ open, onClose }: GlossaryDrawerProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(needle) ||
        entry.definition.toLowerCase().includes(needle),
    );
  }, [query]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Glossar"
      description="Fachkürzel der Oberfläche kurz erklärt."
      width="480px"
    >
      <Input
        label="Glossar durchsuchen"
        placeholder="Kürzel oder Begriff, z. B. ARR"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={<Search size={16} aria-hidden="true" />}
        sizeVariant="sm"
        data-testid="glossary-search"
      />

      {filtered.length === 0 ? (
        <p
          role="status"
          data-testid="glossary-empty"
          className="m-0 text-meta text-[var(--color-text-muted)]"
        >
          Kein Begriff zu „{query}“ gefunden.
        </p>
      ) : (
        <dl data-testid="glossary-list" className="m-0 flex flex-col gap-[var(--space-3)]">
          {filtered.map((entry) => (
            <div
              key={entry.term}
              className="border-0 border-b border-solid border-[var(--color-border-soft)] pb-[var(--space-3)] last:border-b-0 last:pb-0"
            >
              <dt className="font-display font-semibold text-text">{entry.term}</dt>
              <dd className="m-0 mt-[2px] text-meta leading-relaxed text-[var(--color-text-muted)]">
                {entry.definition}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="m-0 text-badge text-[var(--color-text-muted)]">
        Ausgezeichnete Kürzel im Text zeigen ihre Erklärung beim Darüberfahren oder per
        Tastaturfokus.
      </p>
    </Drawer>
  );
}
