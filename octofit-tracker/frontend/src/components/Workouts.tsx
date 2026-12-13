import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`)
      .then(({ suggestions: result }) => {
        if (active) setSuggestions(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unexpected error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={loading}
      error={error}
      isEmpty={suggestions !== null && suggestions.length === 0}
      emptyMessage="No workout suggestions available."
    >
      <ul className="list-group">
        {suggestions?.map((suggestion, index) => (
          <li className="list-group-item" key={suggestion._id ?? `${suggestion.title}-${index}`}>
            <strong>{suggestion.title}</strong>
            {suggestion.focus ? ` - ${suggestion.focus}` : ''}
            {suggestion.minutes !== undefined ? `, ${suggestion.minutes} minutes` : ''}
            {suggestion.difficulty ? ` (${suggestion.difficulty})` : ''}
            {suggestion.reason ? <p className="mb-0">{suggestion.reason}</p> : null}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
