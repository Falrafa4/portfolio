import clsx from 'clsx';
import ExperienceItem from '../cards/ExperienceItem';
import { useLanguage } from '../../hooks/useLanguage';

export default function ExperienceSection({ experiences, className = '' }) {
  const { t } = useLanguage();
  if (!experiences || experiences.length === 0) return null;

  return (
    <section
      aria-labelledby="experiences-heading"
      className={clsx(
        'border-2 border-dashed border-border bg-surface/80 p-5 backdrop-blur-xl sm:p-6',
        className,
      )}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-primary">
            {t('home.experienceEyebrow')}
          </p>
          <h2
            id="experiences-heading"
            className="text-lg font-bold tracking-tight text-text-main sm:text-xl"
          >
            {t('section.experiences')}
          </h2>
        </div>
        <span className="font-mono text-xs text-text-muted">
          {t('experiences.count', { count: experiences.length })}
        </span>
      </div>

      <div className="ml-1.5">
        {experiences.map((exp) => (
          <ExperienceItem key={exp.id} experience={exp} />
        ))}
      </div>
    </section>
  );
}
