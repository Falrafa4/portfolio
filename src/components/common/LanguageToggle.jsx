import { useLanguage } from '../../hooks/useLanguage';

export default function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex h-8 items-center rounded-full border border-border" role="group" aria-label={t('language.label')}>
      {['id', 'en'].map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          aria-label={option === 'id' ? t('language.indonesian') : t('language.english')}
          className={`h-8 min-w-11 rounded-full px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${language === option ? 'bg-primary text-white' : 'text-text-muted hover:bg-background hover:text-text-main'}`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
