import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  CheckboxField,
  ConfirmDialog,
  EditorLayout,
  Field,
  ImageUploader,
  SelectField,
  TagListEditor,
  TextAreaField,
} from '../components/AdminUi';

const PROJECT_CATEGORIES = [
  { value: 'Fullstack', label: 'Fullstack' },
  { value: 'Frontend', label: 'Frontend' },
  { value: 'Backend', label: 'Backend' },
  { value: 'IoT & Web', label: 'IoT & Web' },
  { value: 'Mobile & PWA', label: 'Mobile & PWA' },
];

const PROJECT_STATUSES = [
  { value: 'Finished', label: 'Selesai (Finished)' },
  { value: 'Ongoing', label: 'Berjalan (Ongoing)' },
  { value: 'Archived', label: 'Diarsipkan (Archived)' },
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function createEmptyForm() {
  return {
    id: '',
    slug: '',
    title: '',
    category: 'Fullstack',
    status: 'Finished',
    role: 'Fullstack Developer',
    featured: false,
    thumbnail: '',
    technologies: [],
    githubUrl: '',
    demoUrl: '',
    shortDescription: '',
    description: '',
    features: [],
    idShortDescription: '',
    idDescription: '',
    idFeatures: [],
  };
}

function buildFormFromItem(item, localizedProjects) {
  if (!item) return createEmptyForm();
  const idText = localizedProjects?.[item.id] || {};
  return {
    id: item.id || '',
    slug: item.slug || item.id || '',
    title: item.title || '',
    category: item.category || 'Fullstack',
    status: item.status || 'Finished',
    role: item.role || '',
    featured: Boolean(item.featured),
    thumbnail: item.thumbnail || '',
    technologies: Array.isArray(item.technologies) ? [...item.technologies] : [],
    githubUrl: item.githubUrl || '',
    demoUrl: item.demoUrl || '',
    shortDescription: item.shortDescription || '',
    description: item.description || '',
    features: Array.isArray(item.features) ? [...item.features] : [],
    idShortDescription: idText.shortDescription || '',
    idDescription: idText.description || '',
    idFeatures: Array.isArray(idText.features) ? [...idText.features] : [],
  };
}

export default function ProjectsEditor({ data, onSaveMany }) {
  const projects = Array.isArray(data?.projects) ? data.projects : EMPTY_ARRAY;
  const localizedProjects =
    data?.localizedId?.projects && typeof data.localizedId.projects === 'object'
      ? data.localizedId.projects
      : EMPTY_OBJECT;

  const [selectedId, setSelectedId] = useState(() => projects[0]?.id ?? null);
  const [isNew, setIsNew] = useState(false);
  const [idManuallyEdited, setIdManuallyEdited] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState(() => buildFormFromItem(projects[0], localizedProjects));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((item) => {
      const techs = Array.isArray(item.technologies) ? item.technologies.join(' ').toLowerCase() : '';
      return (
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q) ||
        techs.includes(q)
      );
    });
  }, [projects, searchQuery]);

  const categoryOptions = useMemo(() => {
    const known = new Set(PROJECT_CATEGORIES.map((c) => c.value));
    if (form.category && !known.has(form.category)) {
      return [...PROJECT_CATEGORIES, { value: form.category, label: form.category }];
    }
    return PROJECT_CATEGORIES;
  }, [form.category]);

  const handleSelect = (id) => {
    const target = projects.find((item) => item.id === id);
    if (!target) return;
    setIsNew(false);
    setSelectedId(id);
    setIdManuallyEdited(true);
    setSlugManuallyEdited(true);
    setForm(buildFormFromItem(target, localizedProjects));
    setErrors({});
    setFormError('');
  };

  const handleAdd = () => {
    setIsNew(true);
    setSelectedId(null);
    setIdManuallyEdited(false);
    setSlugManuallyEdited(false);
    setForm(createEmptyForm());
    setErrors({});
    setFormError('');
  };

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (isNew && key === 'title') {
        const generated = toSlug(value);
        if (!idManuallyEdited) next.id = generated;
        if (!slugManuallyEdited) next.slug = generated;
      }
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const nextErrors = {};
    const cleanId = form.id.trim();
    const cleanSlug = form.slug.trim();

    if (!form.title.trim()) {
      nextErrors.title = 'Judul proyek belum diisi. Judul tampil pada kartu dan detail proyek. Isi judul proyek terlebih dahulu.';
    }

    if (!cleanId) {
      nextErrors.id = 'ID proyek belum diisi. ID dipakai sebagai pengenal unik data dan terjemahan. Isi dengan huruf kecil, angka, dan tanda hubung.';
    } else if (!SLUG_REGEX.test(cleanId)) {
      nextErrors.id = 'Format ID proyek tidak valid. ID hanya boleh berisi huruf kecil, angka, dan tanda hubung. Contoh: proyek-portofolio-web.';
    } else if (isNew && projects.some((item) => item.id === cleanId)) {
      nextErrors.id = 'ID proyek sudah dipakai proyek lain. Setiap proyek harus punya ID unik agar data tidak tertimpa. Gunakan ID yang berbeda.';
    }

    if (!cleanSlug) {
      nextErrors.slug = 'Slug URL belum diisi. Slug dipakai untuk alamat halaman /projects/[slug]. Isi dengan huruf kecil, angka, dan tanda hubung.';
    } else if (!SLUG_REGEX.test(cleanSlug)) {
      nextErrors.slug = 'Format slug tidak valid. Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung. Contoh: proyek-portofolio-web.';
    } else if (projects.some((item) => item.slug === cleanSlug && (isNew || item.id !== selectedId))) {
      nextErrors.slug = 'Slug sudah dipakai proyek lain. Dua proyek tidak boleh memakai alamat URL yang sama. Ubah slug ke nilai lain.';
    }

    if (!form.category.trim()) {
      nextErrors.category = 'Kategori proyek belum dipilih. Kategori dipakai untuk filter di halaman Proyek. Pilih salah satu kategori.';
    }

    if (!form.status.trim()) {
      nextErrors.status = 'Status proyek belum dipilih. Status menunjukkan progres proyek kepada pengunjung. Pilih status yang sesuai.';
    }

    if (!form.role.trim()) {
      nextErrors.role = 'Peran dalam proyek belum diisi. Pengunjung perlu tahu kontribusi Anda di proyek ini. Isi peran dengan istilah Developer.';
    }

    if (form.githubUrl.trim() && !isValidHttpUrl(form.githubUrl.trim())) {
      nextErrors.githubUrl = 'URL GitHub tidak valid. Tautan harus dimulai dengan http:// atau https://. Periksa kembali alamat repositori.';
    }

    if (form.demoUrl.trim() && !isValidHttpUrl(form.demoUrl.trim())) {
      nextErrors.demoUrl = 'URL demo tidak valid. Tautan harus dimulai dengan http:// atau https://. Periksa kembali alamat demo.';
    }

    if (!form.shortDescription.trim()) {
      nextErrors.shortDescription = 'Ringkasan Bahasa Inggris belum diisi. Ringkasan ini tampil di kartu proyek versi EN. Tulis 1 sampai 2 kalimat singkat.';
    }

    if (!form.description.trim()) {
      nextErrors.description = 'Deskripsi lengkap Bahasa Inggris belum diisi. Teks ini tampil di halaman detail proyek versi EN. Lengkapi deskripsi proyek.';
    }

    if (!form.idShortDescription.trim()) {
      nextErrors.idShortDescription = 'Ringkasan Bahasa Indonesia belum diisi. Ringkasan ini tampil di kartu proyek versi ID. Tulis 1 sampai 2 kalimat singkat.';
    }

    if (!form.idDescription.trim()) {
      nextErrors.idDescription = 'Deskripsi lengkap Bahasa Indonesia belum diisi. Teks ini tampil di halaman detail proyek versi ID. Lengkapi deskripsi proyek.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Data proyek belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah di bawah.');
      return;
    }

    const cleanId = form.id.trim();
    const projectPayload = {
      id: cleanId,
      slug: form.slug.trim(),
      title: form.title.trim(),
      category: form.category.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      thumbnail: form.thumbnail.trim(),
      technologies: form.technologies.map((t) => t.trim()).filter(Boolean),
      features: form.features.map((f) => f.trim()).filter(Boolean),
      githubUrl: form.githubUrl.trim(),
      demoUrl: form.demoUrl.trim(),
      role: form.role.trim(),
      status: form.status,
      featured: Boolean(form.featured),
    };

    const nextProjects = isNew
      ? [...projects, projectPayload]
      : projects.map((item) => (item.id === selectedId ? projectPayload : item));

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      projects: {
        ...localizedProjects,
        [cleanId]: {
          shortDescription: form.idShortDescription.trim(),
          description: form.idDescription.trim(),
          features: form.idFeatures.map((f) => f.trim()).filter(Boolean),
        },
      },
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'projects', value: nextProjects },
        { key: 'localizedId', value: nextLocalizedId },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menyimpan proyek. Server lokal tidak merespons dengan benar. Coba simpan ulang.');
        return;
      }
      setIsNew(false);
      setSelectedId(cleanId);
      setIdManuallyEdited(true);
      setSlugManuallyEdited(true);
      setForm(buildFormFromItem(projectPayload, nextLocalizedId.projects));
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan proyek. Periksa apakah server dev Vite masih berjalan lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedId || isNew) {
      setConfirmDeleteOpen(false);
      return;
    }

    const nextProjects = projects.filter((item) => item.id !== selectedId);
    const nextLocalizedProjects = { ...localizedProjects };
    delete nextLocalizedProjects[selectedId];

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      projects: nextLocalizedProjects,
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'projects', value: nextProjects },
        { key: 'localizedId', value: nextLocalizedId },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menghapus proyek. Server lokal gagal menyimpan perubahan. Coba lagi.');
        setConfirmDeleteOpen(false);
        return;
      }
      setConfirmDeleteOpen(false);
      const nextSelected = nextProjects[0] || null;
      setSelectedId(nextSelected?.id ?? null);
      setIsNew(false);
      setForm(buildFormFromItem(nextSelected, nextLocalizedProjects));
      setErrors({});
    } catch (err) {
      setFormError(err?.message || 'Gagal menghapus proyek. Periksa koneksi server dev lalu coba lagi.');
      setConfirmDeleteOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const currentProject = !isNew && selectedId ? projects.find((p) => p.id === selectedId) : null;
  const showForm = isNew || Boolean(currentProject);

  return (
    <section aria-labelledby="projects-editor-heading">
      <EditorLayout
        items={filteredProjects}
        selectedId={isNew ? null : selectedId}
        onSelect={handleSelect}
        onAdd={handleAdd}
        addLabel="Tambah Proyek"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari judul, kategori, atau teknologi..."
        emptyTitle="Tidak ada proyek yang cocok"
        emptyMessage="Ubah kata kunci pencarian atau tambah proyek baru."
        renderListItem={(item) => (
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-text-main">{item.title}</span>
              {item.featured && (
                <span className="shrink-0 rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                  Unggulan
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-text-muted">
              {item.category} · {item.status === 'Finished' ? 'Selesai' : item.status === 'Ongoing' ? 'Berjalan' : 'Diarsipkan'}
            </p>
          </div>
        )}
      >
        {showForm ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 id="projects-editor-heading" className="text-lg font-bold text-text-main">
                  {isNew ? 'Tambah Proyek Baru' : `Ubah Proyek: ${currentProject?.title || form.title}`}
                </h2>
                <p className="mt-0.5 text-sm text-text-muted">
                  Lengkapi data umum serta teks Bahasa Inggris dan Bahasa Indonesia.
                </p>
              </div>
              {!isNew && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  disabled={isSaving}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-red-300 bg-surface px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50 dark:border-red-800/70 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Hapus Proyek
                </button>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-300"
              >
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">Data Umum</h3>
              <Field
                id="project-title"
                label="Judul Proyek"
                value={form.title}
                onChange={(val) => updateField('title', val)}
                placeholder="Contoh: Sistem Arsip Digital"
                error={errors.title}
                required
              />
              <Field
                id="project-id"
                label="ID Proyek"
                value={form.id}
                onChange={(val) => {
                  setIdManuallyEdited(true);
                  updateField('id', val.toLowerCase());
                }}
                placeholder="contoh-id-proyek"
                hint={
                  isNew
                    ? 'Otomatis dibuat dari judul. Anda dapat mengubahnya sebelum menyimpan.'
                    : 'ID dikunci setelah dibuat agar tautan terjemahan tetap cocok.'
                }
                error={errors.id}
                required
                disabled={!isNew}
              />
              <Field
                id="project-slug"
                label="Slug URL"
                value={form.slug}
                onChange={(val) => {
                  setSlugManuallyEdited(true);
                  updateField('slug', val.toLowerCase());
                }}
                placeholder="contoh-slug-proyek"
                hint="Dipakai pada alamat halaman detail /projects/[slug]."
                error={errors.slug}
                required
              />
              <SelectField
                id="project-category"
                label="Kategori"
                value={form.category}
                onChange={(val) => updateField('category', val)}
                options={categoryOptions}
                error={errors.category}
                required
              />
              <SelectField
                id="project-status"
                label="Status"
                value={form.status}
                onChange={(val) => updateField('status', val)}
                options={PROJECT_STATUSES}
                error={errors.status}
                required
              />
              <Field
                id="project-role"
                label="Peran"
                value={form.role}
                onChange={(val) => updateField('role', val)}
                placeholder="Contoh: Fullstack Developer"
                hint="Gunakan standar istilah Developer, seperti Fullstack Developer, Frontend Developer, Backend Developer, atau Idea & Web Developer."
                error={errors.role}
                required
              />
              <CheckboxField
                id="project-featured"
                label="Tampilkan sebagai proyek unggulan"
                checked={form.featured}
                onChange={(checked) => updateField('featured', checked)}
                hint="Proyek unggulan mendapat sorotan di halaman Beranda."
              />
              <ImageUploader
                id="project-thumbnail"
                label="Gambar Thumbnail Proyek"
                currentPath={form.thumbnail}
                folder="projects"
                suggestedName={form.slug || form.id || 'proyek'}
                onUploaded={(path) => updateField('thumbnail', path)}
                hint="Unggah JPG, PNG, WebP, atau GIF. Gambar otomatis dikonversi ke format WebP."
                error={errors.thumbnail}
              />
              <TagListEditor
                id="project-technologies"
                label="Teknologi yang Digunakan"
                items={form.technologies}
                onChange={(items) => updateField('technologies', items)}
                placeholder="Contoh: React.js"
                addLabel="Tambah Teknologi"
                emptyText="Belum ada teknologi ditambahkan."
                hint="Teknologi yang sama dengan nama ikon di folder tech-icons akan otomatis menampilkan ikon."
              />
              <Field
                id="project-github"
                label="Tautan GitHub"
                type="url"
                value={form.githubUrl}
                onChange={(val) => updateField('githubUrl', val)}
                placeholder="https://github.com/username/repo"
                error={errors.githubUrl}
              />
              <Field
                id="project-demo"
                label="Tautan Demo Langsung"
                type="url"
                value={form.demoUrl}
                onChange={(val) => updateField('demoUrl', val)}
                placeholder="https://contoh-demo.vercel.app"
                error={errors.demoUrl}
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Teks Bahasa Inggris (EN)
              </h3>
              <TextAreaField
                id="project-en-short"
                label="Ringkasan Singkat (EN)"
                value={form.shortDescription}
                onChange={(val) => updateField('shortDescription', val)}
                rows={2}
                placeholder="Ringkasan satu kalimat dalam bahasa Inggris..."
                error={errors.shortDescription}
                required
              />
              <TextAreaField
                id="project-en-desc"
                label="Deskripsi Lengkap (EN)"
                value={form.description}
                onChange={(val) => updateField('description', val)}
                rows={4}
                placeholder="Penjelasan lengkap proyek dalam bahasa Inggris..."
                error={errors.description}
                required
              />
              <TagListEditor
                id="project-en-features"
                label="Daftar Fitur Utama (EN)"
                items={form.features}
                onChange={(items) => updateField('features', items)}
                placeholder="Contoh: Responsive design for mobile and desktop"
                addLabel="Tambah Fitur (EN)"
                emptyText="Belum ada fitur (EN)."
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Teks Bahasa Indonesia (ID)
              </h3>
              <TextAreaField
                id="project-id-short"
                label="Ringkasan Singkat (ID)"
                value={form.idShortDescription}
                onChange={(val) => updateField('idShortDescription', val)}
                rows={2}
                placeholder="Ringkasan satu kalimat dalam bahasa Indonesia..."
                error={errors.idShortDescription}
                required
              />
              <TextAreaField
                id="project-id-desc"
                label="Deskripsi Lengkap (ID)"
                value={form.idDescription}
                onChange={(val) => updateField('idDescription', val)}
                rows={4}
                placeholder="Penjelasan lengkap proyek dalam bahasa Indonesia..."
                error={errors.idDescription}
                required
              />
              <TagListEditor
                id="project-id-features"
                label="Daftar Fitur Utama (ID)"
                items={form.idFeatures}
                onChange={(items) => updateField('idFeatures', items)}
                placeholder="Contoh: Tampilan responsif di ponsel dan desktop"
                addLabel="Tambah Fitur (ID)"
                emptyText="Belum ada fitur (ID)."
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 dark:text-slate-950"
              >
                <Save size={16} aria-hidden="true" />
                {isSaving ? 'Menyimpan proyek...' : 'Simpan Proyek'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-start justify-center gap-3 py-8">
            <h2 id="projects-editor-heading" className="text-base font-semibold text-text-main">
              Belum ada proyek dipilih
            </h2>
            <p className="text-sm text-text-muted">
              Pilih proyek dari daftar di sebelah kiri, atau buat proyek baru.
            </p>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-slate-950"
            >
              <Plus size={16} aria-hidden="true" />
              Tambah Proyek
            </button>
          </div>
        )}
      </EditorLayout>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Hapus Proyek"
        message={`Proyek "${currentProject?.title || form.title}" beserta terjemahan Bahasa Indonesianya akan dihapus permanen dari file data. Lanjutkan?`}
        confirmLabel="Hapus Proyek"
        cancelLabel="Batal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
}
