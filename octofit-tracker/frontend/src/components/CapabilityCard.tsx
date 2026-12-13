import type { ReactNode } from 'react';

type Props = { title: string; description: string };
type CapabilityCardProps = Props & {
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
  emptyMessage: string;
  children: ReactNode;
};

export function CapabilityCard({ title, description, loading, error, isEmpty, emptyMessage, children }: CapabilityCardProps) {
  return (
    <section className="card h-100" aria-busy={loading}>
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading ? (
          <p role="status">Loading {title.toLowerCase()}...</p>
        ) : error ? (
          <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>
        ) : isEmpty ? (
          <p role="status">{emptyMessage}</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
