import { useMemo } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  Download,
  Mail,
  MapPin,
  Sparkles,
  Terminal,
  User,
} from 'lucide-react';
import { useSearch } from '../../hooks/useSearch';
import EmptyState from '../../components/common/EmptyState';
import PageTransition from '../../components/common/PageTransition';
import BentoCard from '../../components/ui/BentoCard';
import IconResolver from '../../components/common/IconResolver';
import ExperienceSection from '../../components/sections/ExperienceSection';
import profileData from '../../data/profile.json';
import projectsData from '../../data/projects.json';
import experiencesData from '../../data/experiences.json';
import skillsData from '../../data/skills.json';
import techStackData from '../../data/tech-stack.json';
import contactsData from '../../data/contacts.json';
import Button from '../../components/ui/Button';
import { useLanguage } from '../../hooks/useLanguage';
import { localizeProfile, localizeProject, localizeExperience } from '../../data/localizedContent';

const socialLinks = [
  { label: 'GitHub', href: contactsData.github, icon: Code2 },
  { label: 'LinkedIn', href: contactsData.linkedin, icon: BriefcaseBusiness },
  { label: 'Instagram', href: contactsData.instagram, icon: Sparkles },
];

const toTimestamp = (dateString) => {
  if (!dateString) return 0;
  const normalized = /^\d{4}-\d{2}$/.test(dateString) ? `${dateString}-01` : dateString;
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(normalized)
    ? new Date(`${normalized}T00:00:00`)
    : new Date(normalized);
  const time = parsed.getTime();
  return Number.isNaN(time) ? 0 : time;
};

export default function Home() {
  const { searchQuery, setSearchQuery } = useSearch();
  const { language, t } = useLanguage();
  const profile = localizeProfile(profileData, language);
  const formatMonthYear = (dateString) => {
    if (!dateString) return t('common.present');
    const time = toTimestamp(dateString);
    if (!time) return dateString;
    return new Date(time).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      year: 'numeric',
    });
  };
  const query = searchQuery.trim().toLowerCase();
  const categoryText = (category) => language === 'id' ? ({ Frontend: t('category.frontend'), Backend: t('category.backend'), Database: t('category.database'), DevOps: t('category.devops'), 'Other Tools': t('category.otherTools'), Library: t('category.library'), Framework: t('category.framework') }[category] || category) : category;

  const filteredSkills = useMemo(() => {
    if (!query) return skillsData;
    return skillsData.filter((skill) =>
      `${skill.name} ${categoryText(skill.category)}`.toLowerCase().includes(query),
    );
  }, [query, language, t]);

  const filteredTechStack = useMemo(() => {
    if (!query) return techStackData;
    return techStackData.filter((tech) =>
      `${tech.name} ${categoryText(tech.category)}`.toLowerCase().includes(query),
    );
  }, [query, language, t]);

  const { row1Skills, row2Skills } = useMemo(() => {
    const midpoint = Math.ceil(filteredSkills.length / 2);
    return {
      row1Skills: filteredSkills.slice(0, midpoint),
      row2Skills: filteredSkills.slice(midpoint),
    };
  }, [filteredSkills]);

  const sortedExperiences = useMemo(() => {
    return [...experiencesData].sort((a, b) => {
      if (Boolean(a.current) !== Boolean(b.current)) {
        return a.current ? -1 : 1;
      }
      return toTimestamp(b.startDate) - toTimestamp(a.startDate);
    });
  }, []);

  const localizedExperiences = useMemo(
    () => sortedExperiences.map((exp) => localizeExperience(exp, language)),
    [sortedExperiences, language],
  );

  const filteredExperiences = useMemo(() => {
    if (!query) return localizedExperiences;
    return localizedExperiences.filter((exp) => {
      const searchable = [
        exp.title,
        exp.organization,
        exp.type,
        exp.location,
        exp.description,
        ...(exp.technologies || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return searchable.includes(query);
    });
  }, [localizedExperiences, query]);

  const featuredProject = localizeProject(projectsData.find((project) => project.featured) || projectsData[0], language);
  const currentExperience = localizedExperiences[0] || null;

  if (query && filteredSkills.length === 0 && filteredTechStack.length === 0 && filteredExperiences.length === 0) {
    return (
      <PageTransition>
        <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center">
          <EmptyState
            title={t('home.noSkills')}
            message={t('home.searchTip')}
            actionLabel={t('search.clear')}
            onAction={() => setSearchQuery('')}
          />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl pb-10">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              <User size={14} /> {t('home.eyebrow')}
            </p>
          <h1 className="max-w-[18ch] text-3xl font-black tracking-[-0.04em] text-text-main sm:max-w-xl sm:text-5xl">
              {t('home.headline')}
            </h1>
          </div>
          <span className="hidden font-mono text-xs text-text-muted sm:block">/home/naufal/portfolio</span>
        </div>

        <div className="grid auto-rows-[minmax(170px,auto)] grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <BentoCard className="md:col-span-2 lg:col-span-2 lg:row-span-2" eyebrow={t('home.hello')} interactive>
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
                <div className="relative shrink-0">
                  <div className="absolute -inset-2 rounded-xl bg-primary/20 blur-xl" />
                  <img
                    src={profile.profileImage}
                    alt={profile.fullName}
                    className="relative h-28 w-28 rounded-xl border border-white/30 object-cover sm:h-36 sm:w-36"
                  />
                </div>
                <div>
                  <h2 className="max-w-60 text-3xl font-black leading-[0.95] tracking-lighter text-text-main sm:text-4xl">
                    {profile.fullName}
                  </h2>
                  <p className="mt-4 text-base font-semibold text-primary">{profile.professionalTitle}</p>
                  <p className="mt-1 text-sm text-text-muted">{profile.secondaryTitle}</p>
                </div>
              </div>
              <p className="max-w-xl text-left text-base leading-8 text-text-muted sm:text-left">{profile.longBio}</p>
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-1" eyebrow={t('home.basedIn')} title={profile.location} interactive>
            <div className="flex h-full items-end justify-between gap-3">
              <MapPin className="text-primary" size={34} strokeWidth={1.5} />
              <span className="text-right text-xs leading-5 text-text-muted">
                {language === 'id' ? <>Jawa Timur<br />Indonesia</> : <>East Java<br />Indonesia</>}
              </span>
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-1" eyebrow={t('home.status')} interactive accent>
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-text-main">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_0_5px_rgba(52,211,153,0.14)]" />
                {profile.availabilityStatus}
              </div>
              <p className="mt-8 text-sm leading-6 text-text-muted">{t('home.openTo')}</p>
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-2" eyebrow={t('home.featured')} title={featuredProject.title} interactive>
            <Link to={`/projects/${featuredProject.slug}`} className="block">
              <div className="relative aspect-[2.4/1] overflow-hidden rounded-2xl bg-background">
                <img
                  src={featuredProject.thumbnail}
                  alt={featuredProject.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-4 text-white">
                  <span className="min-w-0 flex-1 line-clamp-2 text-sm font-medium">{featuredProject.shortDescription}</span>
                  <ArrowUpRight size={20} className="shrink-0" />
                </div>
              </div>
            </Link>
          </BentoCard>

          {currentExperience && (
            <BentoCard className="lg:col-span-2" eyebrow={t('home.currentChapter')} title={currentExperience.title}>
              <div className="flex h-full flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-3">
                    {currentExperience.logo && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white/95 p-1">
                        <img
                          src={currentExperience.logo}
                          alt={currentExperience.organization}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    )}
                    <p className="min-w-0 text-sm font-medium text-primary">{currentExperience.organization}</p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-text-muted">{currentExperience.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-text-muted">
                  <span className="font-mono">
                    {formatMonthYear(currentExperience.startDate)} - {currentExperience.endDate ? formatMonthYear(currentExperience.endDate) : t('common.present')}
                  </span>
                  <BriefcaseBusiness size={16} className="text-primary" aria-hidden="true" />
                </div>
              </div>
            </BentoCard>
          )}

          <BentoCard className="lg:col-span-1" eyebrow={t('home.toolkit')} title={t('home.coreTools', { count: filteredTechStack.length })}>
            <div className="flex flex-wrap gap-2">
              {filteredTechStack.map((tech) => (
                <a
                  key={tech.id}
                  href={tech.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-border bg-background/70 px-2.5 py-2 text-xs font-medium text-text-muted transition hover:border-primary/50 hover:text-primary"
                >
                  <IconResolver name={tech.icon} size={15} /> {tech.name}
                </a>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-1" eyebrow={t('home.connect')} title={t('home.findOnline')}>
            <div className="flex flex-wrap gap-2">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/70 text-text-muted transition hover:-translate-y-1 hover:border-primary/50 hover:text-primary">
                  <Icon size={17} />
                </a>
              ))}
              <a href={`mailto:${contactsData.email}`} aria-label="Email" className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/70 text-text-muted transition hover:-translate-y-1 hover:border-primary/50 hover:text-primary">
                <Mail size={17} />
              </a>
            </div>
            <p className="mt-4 truncate text-xs text-text-muted">{contactsData.email}</p>
          </BentoCard>

          <BentoCard className="lg:col-span-2" eyebrow={t('home.capabilities')} title={t('home.teamValue')}>
            <div className="flex flex-col gap-2.5 overflow-hidden py-1">
              {/* Row 1: Right to Left */}
              <div className="group relative flex overflow-hidden">
                <motion.div
                  className="flex min-w-max gap-2"
                  animate={{ x: ['0%', '-50%'] }}
                  transition={{ ease: 'linear', duration: 25, repeat: Infinity }}
                >
                  {[...row1Skills, ...row1Skills].map((skill, idx) => (
                    <div
                      key={`r1-${skill.id}-${idx}`}
                      className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-xs font-medium text-text-muted transition-all hover:border-primary/50 hover:text-text-main shrink-0 select-none"
                    >
                      <IconResolver name={skill.icon || skill.name} size={15} />
                      <span className="whitespace-nowrap">{skill.name}</span>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Row 2: Left to Right */}
              <div className="group relative flex overflow-hidden">
                <motion.div
                  className="flex min-w-max gap-2"
                  animate={{ x: ['-50%', '0%'] }}
                  transition={{ ease: 'linear', duration: 25, repeat: Infinity }}
                >
                  {[...row2Skills, ...row2Skills].map((skill, idx) => (
                    <div
                      key={`r2-${skill.id}-${idx}`}
                      className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2 text-xs font-medium text-text-muted transition-all hover:border-primary/50 hover:text-text-main shrink-0 select-none"
                    >
                      <IconResolver name={skill.icon || skill.name} size={15} />
                      <span className="whitespace-nowrap">{skill.name}</span>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-2" eyebrow={t('home.nextStep')} title={t('home.build')} interactive>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-text-muted"><Terminal size={18} className="text-primary" /> {t('home.available')}</div>
              <div className="flex gap-2">
                <Button target='/contact'>
                  {t('home.contact')} <ArrowUpRight size={16} />
                </Button>
                <a href={contactsData.cvUrl} className="inline-flex items-center justify-center rounded border-2 border-dashed border-border px-3 py-2.5 text-text-muted transition hover:border-primary/50 hover:text-primary" aria-label={t('home.downloadCv')}>
                  <Download size={16} />
                </a>
              </div>
            </div>
          </BentoCard>
        </div>

        <ExperienceSection experiences={filteredExperiences} className="mt-6" />
      </div>
    </PageTransition>
  );
}
