import type { Judge } from '@/lib/judges';
import { T } from '@/lib/i18n';

const KEYS = ['gender', 'orientation', 'politics', 'income', 'religion', 'education', 'profession', 'personality', 'quirk'] as const;

export default function Traits({ judge, t }: { judge: Judge; t: (typeof T)['en'] }) {
  return (
    <div className="traits">
      {KEYS.map((k) => (
        <div key={k}>
          <small>{t.traitLabels[k]}</small>
          <span>{judge[k]}</span>
        </div>
      ))}
    </div>
  );
}
