import localizedId from './localized-id.json';

export function localizeProject(project, language) {
  if (language !== 'id' || !project) return project;
  const translated = localizedId.projects?.[project.id];
  if (!translated) return project;
  const role = project.role?.replace('Idea & Web Developer', 'Ide & Web Developer');
  return {
    ...project,
    shortDescription: translated.shortDescription || project.shortDescription,
    description: translated.description || project.description,
    features: Array.isArray(translated.features) && translated.features.length > 0
      ? translated.features
      : project.features,
    role,
  };
}

export function localizeAchievement(item, language) {
  if (language !== 'id' || !item) return item;
  const translated = localizedId.achievements?.[item.id];
  if (!translated) return item;
  return {
    ...item,
    title: translated.title || item.title,
    achievement: translated.achievement || item.achievement,
    description: translated.description || item.description,
  };
}

export function localizeExperience(item, language) {
  if (language !== 'id' || !item) return item;
  const translated = localizedId.experiences?.[item.id];
  if (!translated) return item;
  return {
    ...item,
    title: translated.title || item.title,
    type: translated.type || item.type,
    description: translated.description || item.description,
  };
}

export function localizeProfile(profile, language) {
  if (language !== 'id' || !profile) return profile;
  const translated = localizedId.profile;
  if (!translated) return profile;
  return {
    ...profile,
    professionalTitle: translated.professionalTitle || profile.professionalTitle,
    secondaryTitle: translated.secondaryTitle || profile.secondaryTitle,
    location: translated.location || profile.location,
    shortBio: translated.shortBio || profile.shortBio,
    longBio: translated.longBio || profile.longBio,
    availabilityStatus: translated.availabilityStatus || profile.availabilityStatus,
  };
}
