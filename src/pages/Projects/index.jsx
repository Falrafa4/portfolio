import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearch } from '../../hooks/useSearch';
import ProjectCard from '../../components/cards/ProjectCard';
import EmptyState from '../../components/common/EmptyState';
import PageTransition from '../../components/common/PageTransition';
import projectsData from '../../data/projects.json';
import { useLanguage } from '../../hooks/useLanguage';
import { localizeProject } from '../../data/localizedContent';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] } }
};

const allCategory = 'All';

export default function Projects() {
  const { searchQuery, setSearchQuery } = useSearch();
  const { language, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState(allCategory);

  const categories = useMemo(() => {
    const dataCategories = projectsData
      .map((project) => project.category?.trim())
      .filter(Boolean);

    return [allCategory, ...new Set(dataCategories)];
  }, []);

  const filteredAndSortedProjects = useMemo(() => {
    let result = [...projectsData];

    // 1. Category Filter
    if (activeCategory !== allCategory) {
      result = result.filter((project) => project.category === activeCategory);
    }

    // 2. Search Filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((project) => {
        const content = localizeProject(project, language);
        const matchTitle = content.title?.toLowerCase().includes(query);
        const matchDesc = content.description?.toLowerCase().includes(query) ||
                          content.shortDescription?.toLowerCase().includes(query);
        const matchTech = project.technologies?.some((tech) =>
          tech.toLowerCase().includes(query)
        );
        const matchFeatures = content.features?.some((feature) =>
          feature.toLowerCase().includes(query)
        );

        return matchTitle || matchDesc || matchTech || matchFeatures;
      });
    }

    // 3. Sort: Featured first
    return result.sort((a, b) => {
      if (a.featured === b.featured) return 0;
      return a.featured ? -1 : 1;
    });
  }, [activeCategory, searchQuery, language]);

  const categoryKeys = {
    [allCategory]: 'projects.all',
    Fullstack: 'category.fullstack',
    Frontend: 'category.frontend',
    Backend: 'category.backend',
    'IoT & Web': 'category.iotWeb',
    'Mobile & PWA': 'category.mobilePwa',
  };

  const categoryLabel = (category) => {
    const key = categoryKeys[category];
    if (!key) return category;
    const translated = t(key);
    return translated === key ? category : translated;
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory(allCategory);
  };

  return (
    <PageTransition>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="mb-6 border-b border-border pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-main flex items-center gap-2">
              {t('nav.projects')}
            </h1>
            <p className="text-text-muted mt-1 text-sm">
              {t('projects.description')}
            </p>
          </div>
          
          {(searchQuery || activeCategory !== allCategory) && (
            <div className="text-xs text-text-muted self-end sm:self-center font-mono">
              {t('projects.count', { shown: filteredAndSortedProjects.length, total: projectsData.length })}
            </div>
          )}
        </div>

        {/* Category Filters */}
        <div className="mb-6 overflow-x-auto pb-1" role="tablist" aria-label={t('projects.filter')}>
          <div className="flex min-w-max gap-2">
            {categories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-primary bg-primary text-white'
                      : 'border-border bg-surface text-text-muted hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {categoryLabel(category)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Grid or Empty State */}
        {filteredAndSortedProjects.length === 0 ? (
          <EmptyState
            title={t('projects.emptyTitle')}
            message={
              searchQuery
                ? t('projects.emptySearch', { query: searchQuery, category: categoryLabel(activeCategory) })
                : t('projects.emptyCategory', { category: categoryLabel(activeCategory) })
            }
            actionLabel={searchQuery ? t('search.clear') : t('filter.showAll')}
            onAction={handleResetFilters}
          />
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-8"
          >
            {filteredAndSortedProjects.map((project) => (
              <motion.div key={project.id} variants={itemVariants}>
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
