import { BriefcaseBusiness } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { localizeExperience } from '../../data/localizedContent';

export default function ExperienceItem({ experience }) {
  const { language, t } = useLanguage();
  const content = localizeExperience(experience, language);

  const formatDate = (dateString) => {
    if (!dateString) return t('common.present');
    const normalized = /^\d{4}-\d{2}$/.test(dateString) ? `${dateString}-01` : dateString;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(normalized)
      ? new Date(`${normalized}T00:00:00`)
      : new Date(normalized);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  const dateRange = `${formatDate(experience.startDate)} - ${
    experience.endDate ? formatDate(experience.endDate) : t('common.present')
  }`;

  return (
    <div className="relative border-l border-border pb-8 pl-6 last:pb-0">
      <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-surface" />

      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border p-1.5 ${
            experience.logo ? 'bg-white/95' : 'bg-background'
          }`}
        >
          {experience.logo ? (
            <img
              src={experience.logo}
              alt={experience.organization}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          ) : (
            <BriefcaseBusiness size={18} className="text-primary" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-text-main sm:text-lg">
                {content.title}
              </h3>
              {experience.current && (
                <span className="inline-flex items-center rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 text-[0.7rem] font-semibold text-primary">
                  {t('common.active')}
                </span>
              )}
            </div>
            <span className="shrink-0 font-mono text-xs text-text-muted sm:text-sm">
              {dateRange}
            </span>
          </div>

          <div className="mb-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-medium text-primary">
            <span>{experience.organization}</span>
            {content.type && (
              <>
                <span className="font-normal text-text-muted" aria-hidden="true">•</span>
                <span>{content.type}</span>
              </>
            )}
            {experience.location && (
              <>
                <span className="font-normal text-text-muted" aria-hidden="true">•</span>
                <span className="font-normal text-text-muted">{experience.location}</span>
              </>
            )}
          </div>

          {content.description && (
            <p className="mb-3 text-sm leading-relaxed text-text-muted">
              {content.description}
            </p>
          )}

          {experience.technologies && experience.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {experience.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-border bg-background/80 px-2 py-0.5 font-mono text-xs text-text-muted"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
