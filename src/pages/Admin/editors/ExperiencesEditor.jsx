import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  CheckboxField,
  ConfirmDialog,
  EditorLayout,
  Field,
  ImageUploader,
  TagListEditor,
  TextAreaField,
} from '../components/AdminUi';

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

function createEmptyForm() {
  return {
    id: '',
    organization: '',
    logo: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    technologies: [],
    title: '',
    type: '',
    description: '',
    idTitle: '',
    idType: '',
    idDescription: '',
  };
}

function buildFormFromItem(item, localizedExperiences) {
  if (!item) return createEmptyForm();
  const idText = localizedExperiences?.[item.id] || {};
  return {
    id: item.id || '',
    organization: item.organization || '',
    logo: item.logo || '',
    location: item.location || '',
    startDate: item.startDate || '',
    endDate: item.endDate || '',
    current: Boolean(item.current),
    technologies: Array.isArray(item.technologies) ? [...item.technologies] : [],
    title: item.title || '',
    type: item.type || '',
    description: item.description || '',
    idTitle: idText.title || '',
    idType: idText.type || '',
    idDescription: idText.description || '',
  };
}

export default function ExperiencesEditor({ data, onSaveMany }) {
  const experiences = Array.isArray(data?.experiences) ? data.experiences : EMPTY_ARRAY;
  const localizedExperiences =
    data?.localizedId?.experiences && typeof data.localizedId.experiences === 'object'
      ? data.localizedId.experiences
      : EMPTY_OBJECT;

  const [selectedId, setSelectedId] = useState(() => experiences[0]?.id ?? null);
  const [isNew, setIsNew] = useState(false);
  const [idManuallyEdited, setIdManuallyEdited] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState(() => buildFormFromItem(experiences[0], localizedExperiences));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const filteredExperiences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return experiences;
    return experiences.filter(
      (item) =>
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.organization || '').toLowerCase().includes(q) ||
        String(item.type || '').toLowerCase().includes(q) ||
        String(item.location || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q)
    );
  }, [experiences, searchQuery]);

  const handleSelect = (id) => {
    const target = experiences.find((item) => item.id === id);
    if (!target) return;
    setIsNew(false);
    setSelectedId(id);
    setIdManuallyEdited(true);
    setForm(buildFormFromItem(target, localizedExperiences));
    setErrors({});
    setFormError('');
  };

  const handleAdd = () => {
    setIsNew(true);
    setSelectedId(null);
    setIdManuallyEdited(false);
    setForm(createEmptyForm());
    setErrors({});
    setFormError('');
  };

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (isNew && key === 'title' && !idManuallyEdited) {
        next.id = toSlug(value);
      }
      return next;
    });
    if (errors[key] || (key === 'current' && errors.endDate)) {
      setErrors((prev) => ({
        ...prev,
        [key]: '',
        ...(key === 'current' ? { endDate: '' } : {}),
      }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const nextErrors = {};
    const cleanId = form.id.trim();

    if (!cleanId) {
      nextErrors.id = 'ID pengalaman belum diisi. ID dipakai untuk mencocokkan data dan terjemahan. Isi dengan huruf kecil, angka, dan tanda hubung.';
    } else if (!SLUG_REGEX.test(cleanId)) {
      nextErrors.id = 'Format ID tidak valid. ID hanya boleh berisi huruf kecil, angka, dan tanda hubung. Contoh: magang-frontend-2026.';
    } else if (isNew && experiences.some((item) => item.id === cleanId)) {
      nextErrors.id = 'ID pengalaman sudah dipakai item lain. Setiap pengalaman harus memiliki ID unik. Ubah ID ke nilai lain.';
    }

    if (!form.organization.trim()) {
      nextErrors.organization = 'Organisasi atau institusi belum diisi. Pengunjung perlu tahu tempat pengalaman berlangsung. Isi nama sekolah, perusahaan, atau komunitas.';
    }

    if (!form.location.trim()) {
      nextErrors.location = 'Lokasi belum diisi. Lokasi memberi konteks sistem kerja atau studi. Contoh: Sidoarjo atau Remote.';
    }

    const cleanStartDate = form.startDate.trim();
    const cleanEndDate = form.endDate.trim();

    if (!cleanStartDate) {
      nextErrors.startDate = 'Tanggal mulai belum diisi. Tanggal mulai dibutuhkan untuk linimasa pengalaman. Pilih tanggal mulai.';
    }

    if (!form.current && !cleanEndDate) {
      nextErrors.endDate = 'Tanggal selesai belum diisi. Pengalaman yang sudah selesai memerlukan tanggal berakhir. Pilih tanggal selesai atau centang "Masih berlangsung saat ini".';
    } else if (cleanEndDate && cleanStartDate && cleanEndDate < cleanStartDate) {
      nextErrors.endDate = 'Tanggal selesai lebih awal dari tanggal mulai. Urutan waktu pengalaman harus valid. Pilih tanggal yang sama atau setelah tanggal mulai.';
    }

    if (!form.title.trim()) {
      nextErrors.title = 'Judul pengalaman Bahasa Inggris belum diisi. Judul ini tampil pada linimasa versi EN. Isi peran atau posisi Anda.';
    }

    if (!form.type.trim()) {
      nextErrors.type = 'Jenis pengalaman Bahasa Inggris belum diisi. Label ini tampil di samping nama organisasi versi EN. Contoh: Internship atau Student.';
    }

    if (!form.description.trim()) {
      nextErrors.description = 'Deskripsi Bahasa Inggris belum diisi. Deskripsi menjelaskan aktivitas dan hasil kerja versi EN. Tulis 1 sampai 2 kalimat.';
    }

    if (!form.idTitle.trim()) {
      nextErrors.idTitle = 'Judul pengalaman Bahasa Indonesia belum diisi. Judul ini tampil pada linimasa versi ID. Isi peran atau posisi Anda.';
    }

    if (!form.idType.trim()) {
      nextErrors.idType = 'Jenis pengalaman Bahasa Indonesia belum diisi. Label ini tampil di samping nama organisasi versi ID. Contoh: Magang atau Pendidikan Vokasi.';
    }

    if (!form.idDescription.trim()) {
      nextErrors.idDescription = 'Deskripsi Bahasa Indonesia belum diisi. Deskripsi menjelaskan aktivitas dan hasil kerja versi ID. Tulis 1 sampai 2 kalimat.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Data pengalaman belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah di bawah.');
      return;
    }

    const cleanId = form.id.trim();
    const experiencePayload = {
      id: cleanId,
      title: form.title.trim(),
      organization: form.organization.trim(),
      logo: form.logo.trim(),
      type: form.type.trim(),
      startDate: form.startDate.trim(),
      endDate: form.endDate.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      technologies: form.technologies.map((t) => t.trim()).filter(Boolean),
      current: Boolean(form.current),
    };

    const nextExperiences = isNew
      ? [...experiences, experiencePayload]
      : experiences.map((item) => (item.id === selectedId ? experiencePayload : item));

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      experiences: {
        ...localizedExperiences,
        [cleanId]: {
          title: form.idTitle.trim(),
          type: form.idType.trim(),
          description: form.idDescription.trim(),
        },
      },
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'experiences', value: nextExperiences },
        { key: 'localizedId', value: nextLocalizedId },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menyimpan pengalaman. Server lokal gagal memproses perubahan. Coba simpan ulang.');
        return;
      }
      setIsNew(false);
      setSelectedId(cleanId);
      setIdManuallyEdited(true);
      setForm(buildFormFromItem(experiencePayload, nextLocalizedId.experiences));
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan pengalaman. Pastikan server dev Vite aktif lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedId || isNew) {
      setConfirmDeleteOpen(false);
      return;
    }

    const nextExperiences = experiences.filter((item) => item.id !== selectedId);
    const nextLocalizedExperiences = { ...localizedExperiences };
    delete nextLocalizedExperiences[selectedId];

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      experiences: nextLocalizedExperiences,
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'experiences', value: nextExperiences },
        { key: 'localizedId', value: nextLocalizedId },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menghapus pengalaman. Server lokal gagal menyimpan perubahan. Coba lagi.');
        setConfirmDeleteOpen(false);
        return;
      }
      setConfirmDeleteOpen(false);
      const nextSelected = nextExperiences[0] || null;
      setSelectedId(nextSelected?.id ?? null);
      setIsNew(false);
      setForm(buildFormFromItem(nextSelected, nextLocalizedExperiences));
      setErrors({});
    } catch (err) {
      setFormError(err?.message || 'Gagal menghapus pengalaman. Periksa koneksi server dev lalu coba lagi.');
      setConfirmDeleteOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const currentExperience = !isNew && selectedId ? experiences.find((e) => e.id === selectedId) : null;
  const showForm = isNew || Boolean(currentExperience);

  return (
    <section aria-labelledby="experiences-editor-heading">
      <EditorLayout
        items={filteredExperiences}
        selectedId={isNew ? null : selectedId}
        onSelect={handleSelect}
        onAdd={handleAdd}
        addLabel="Tambah Pengalaman"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari peran, organisasi, atau lokasi..."
        emptyTitle="Tidak ada pengalaman yang cocok"
        emptyMessage="Ubah kata kunci pencarian atau tambah pengalaman baru."
        renderListItem={(item) => (
          <div className="flex min-w-0 items-center gap-2.5">
            {item.logo && (
              <img
                src={item.logo}
                alt=""
                loading="lazy"
                className="h-8 w-8 shrink-0 rounded border border-border bg-white p-0.5 object-contain"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold text-text-main">{item.title}</span>
                {item.current && (
                  <span className="shrink-0 rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                    Aktif
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-text-muted">
                {item.organization} · {item.startDate}
              </p>
            </div>
          </div>
        )}
      >
        {showForm ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 id="experiences-editor-heading" className="text-lg font-bold text-text-main">
                  {isNew ? 'Tambah Pengalaman Baru' : `Ubah Pengalaman: ${currentExperience?.title || form.title}`}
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
                  Hapus Pengalaman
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
                id="exp-id"
                label="ID Pengalaman"
                value={form.id}
                onChange={(val) => {
                  setIdManuallyEdited(true);
                  updateField('id', val.toLowerCase());
                }}
                placeholder="contoh-id-pengalaman"
                hint={
                  isNew
                    ? 'Otomatis dibuat dari judul Bahasa Inggris. Anda dapat mengubahnya sebelum menyimpan.'
                    : 'ID dikunci setelah dibuat agar tautan terjemahan tetap cocok.'
                }
                error={errors.id}
                required
                disabled={!isNew}
              />
              <Field
                id="exp-org"
                label="Organisasi / Institusi"
                value={form.organization}
                onChange={(val) => updateField('organization', val)}
                placeholder="Contoh: SMK Telkom Sidoarjo"
                error={errors.organization}
                required
              />
              <ImageUploader
                id="exp-logo"
                label="Logo Instansi"
                currentPath={form.logo}
                folder="experiences"
                suggestedName={toSlug(form.organization) || form.id || 'logo-instansi'}
                onUploaded={(path) => updateField('logo', path)}
                hint="Opsional. Gambar otomatis dikonversi ke .webp (disarankan rasio persegi atau transparan)."
                error={errors.logo}
              />
              <Field
                id="exp-location"
                label="Lokasi"
                value={form.location}
                onChange={(val) => updateField('location', val)}
                placeholder="Contoh: Remote atau Hybrid (Remote & On-site)"
                error={errors.location}
                required
              />
              <Field
                id="exp-start-date"
                label="Tanggal Mulai"
                type="date"
                value={form.startDate}
                onChange={(val) => updateField('startDate', val)}
                error={errors.startDate}
                required
              />
              <CheckboxField
                id="exp-current"
                label="Masih berlangsung saat ini"
                checked={form.current}
                onChange={(checked) => updateField('current', checked)}
                hint="Jika dicentang, pengalaman ditandai Aktif. Tanggal selesai boleh dikosongkan (tampil sebagai Sekarang), atau diisi perkiraan tanggal selesai seperti masa studi 2024 sampai 2028."
              />
              <Field
                id="exp-end-date"
                label="Tanggal Selesai"
                type="date"
                value={form.endDate}
                onChange={(val) => updateField('endDate', val)}
                hint={
                  form.current
                    ? 'Opsional saat masih berlangsung. Kosongkan untuk menampilkan Sekarang, atau isi perkiraan tanggal selesai.'
                    : undefined
                }
                error={errors.endDate}
                required={!form.current}
              />
              <TagListEditor
                id="exp-technologies"
                label="Teknologi Terkait"
                items={form.technologies}
                onChange={(items) => updateField('technologies', items)}
                placeholder="Contoh: Laravel"
                addLabel="Tambah Teknologi"
                emptyText="Belum ada teknologi ditambahkan."
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Teks Bahasa Inggris (EN)
              </h3>
              <Field
                id="exp-en-title"
                label="Judul / Peran (EN)"
                value={form.title}
                onChange={(val) => updateField('title', val)}
                placeholder="Contoh: Frontend Developer Intern"
                hint="Gunakan istilah Developer bila relevan dengan peran teknis."
                error={errors.title}
                required
              />
              <Field
                id="exp-en-type"
                label="Jenis Pengalaman (EN)"
                value={form.type}
                onChange={(val) => updateField('type', val)}
                placeholder="Contoh: DTP Industry Project"
                error={errors.type}
                required
              />
              <TextAreaField
                id="exp-en-desc"
                label="Deskripsi (EN)"
                value={form.description}
                onChange={(val) => updateField('description', val)}
                rows={3}
                placeholder="Ringkasan tanggung jawab dan hasil kerja dalam bahasa Inggris..."
                error={errors.description}
                required
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Teks Bahasa Indonesia (ID)
              </h3>
              <Field
                id="exp-id-title"
                label="Judul / Peran (ID)"
                value={form.idTitle}
                onChange={(val) => updateField('idTitle', val)}
                placeholder="Contoh: Magang Frontend Developer"
                error={errors.idTitle}
                required
              />
              <Field
                id="exp-id-type"
                label="Jenis Pengalaman (ID)"
                value={form.idType}
                onChange={(val) => updateField('idType', val)}
                placeholder="Contoh: Proyek Industri DTP"
                error={errors.idType}
                required
              />
              <TextAreaField
                id="exp-id-desc"
                label="Deskripsi (ID)"
                value={form.idDescription}
                onChange={(val) => updateField('idDescription', val)}
                rows={3}
                placeholder="Ringkasan tanggung jawab dan hasil kerja dalam bahasa Indonesia..."
                error={errors.idDescription}
                required
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 dark:text-slate-950"
              >
                <Save size={16} aria-hidden="true" />
                {isSaving ? 'Menyimpan pengalaman...' : 'Simpan Pengalaman'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-start justify-center gap-3 py-8">
            <h2 id="experiences-editor-heading" className="text-base font-semibold text-text-main">
              Belum ada pengalaman dipilih
            </h2>
            <p className="text-sm text-text-muted">
              Pilih pengalaman dari daftar di sebelah kiri, atau tambah pengalaman baru.
            </p>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-slate-950"
            >
              <Plus size={16} aria-hidden="true" />
              Tambah Pengalaman
            </button>
          </div>
        )}
      </EditorLayout>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Hapus Pengalaman"
        message={`Pengalaman "${currentExperience?.title || form.title}" beserta terjemahan Bahasa Indonesianya akan dihapus permanen dari file data. Lanjutkan?`}
        confirmLabel="Hapus Pengalaman"
        cancelLabel="Batal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
}
