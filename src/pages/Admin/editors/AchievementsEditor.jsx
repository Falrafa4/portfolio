import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  ConfirmDialog,
  EditorLayout,
  Field,
  ImageUploader,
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
    organizer: '',
    year: String(new Date().getFullYear()),
    image: '',
    title: '',
    achievement: '',
    description: '',
    idTitle: '',
    idAchievement: '',
    idDescription: '',
  };
}

function buildFormFromItem(item, localizedAchievements) {
  if (!item) return createEmptyForm();
  const idText = localizedAchievements?.[item.id] || {};
  return {
    id: item.id || '',
    organizer: item.organizer || '',
    year: item.year || '',
    image: item.image || '',
    title: item.title || '',
    achievement: item.achievement || '',
    description: item.description || '',
    idTitle: idText.title || '',
    idAchievement: idText.achievement || '',
    idDescription: idText.description || '',
  };
}

export default function AchievementsEditor({ data, onSaveMany }) {
  const achievements = Array.isArray(data?.achievements) ? data.achievements : EMPTY_ARRAY;
  const localizedAchievements =
    data?.localizedId?.achievements && typeof data.localizedId.achievements === 'object'
      ? data.localizedId.achievements
      : EMPTY_OBJECT;

  const [selectedId, setSelectedId] = useState(() => achievements[0]?.id ?? null);
  const [isNew, setIsNew] = useState(false);
  const [idManuallyEdited, setIdManuallyEdited] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState(() => buildFormFromItem(achievements[0], localizedAchievements));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const filteredAchievements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return achievements;
    return achievements.filter(
      (item) =>
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.organizer || '').toLowerCase().includes(q) ||
        String(item.achievement || '').toLowerCase().includes(q) ||
        String(item.year || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q)
    );
  }, [achievements, searchQuery]);

  const handleSelect = (id) => {
    const target = achievements.find((item) => item.id === id);
    if (!target) return;
    setIsNew(false);
    setSelectedId(id);
    setIdManuallyEdited(true);
    setForm(buildFormFromItem(target, localizedAchievements));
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
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const nextErrors = {};
    const cleanId = form.id.trim();

    if (!cleanId) {
      nextErrors.id = 'ID prestasi belum diisi. ID dipakai untuk mencocokkan data utama dan terjemahan. Isi dengan huruf kecil, angka, dan tanda hubung.';
    } else if (!SLUG_REGEX.test(cleanId)) {
      nextErrors.id = 'Format ID tidak valid. ID hanya boleh berisi huruf kecil, angka, dan tanda hubung. Contoh: lks-jatim-2026.';
    } else if (isNew && achievements.some((item) => item.id === cleanId)) {
      nextErrors.id = 'ID prestasi sudah dipakai item lain. Setiap prestasi harus memiliki ID unik. Gunakan ID yang berbeda.';
    }

    if (!form.organizer.trim()) {
      nextErrors.organizer = 'Penyelenggara belum diisi. Nama penyelenggara memberi konteks kredibilitas penghargaan. Isi nama institusi penyelenggara.';
    }

    if (!form.year.trim()) {
      nextErrors.year = 'Tahun prestasi belum diisi. Tahun dipakai untuk metadata dan urutan tampilan. Isi tahun 4 digit, misalnya 2026.';
    } else if (!/^\d{4}$/.test(form.year.trim())) {
      nextErrors.year = 'Format tahun tidak valid. Tahun harus berupa 4 digit angka. Contoh: 2026.';
    }

    if (!form.title.trim()) {
      nextErrors.title = 'Judul prestasi Bahasa Inggris belum diisi. Judul ini tampil di kartu versi EN. Isi judul kompetisi atau penghargaan.';
    }

    if (!form.achievement.trim()) {
      nextErrors.achievement = 'Peringkat / pencapaian Bahasa Inggris belum diisi. Label ini tampil di pojok kartu versi EN. Contoh: 1st Place Winner.';
    }

    if (!form.description.trim()) {
      nextErrors.description = 'Deskripsi Bahasa Inggris belum diisi. Deskripsi menjelaskan capaian pada kartu versi EN. Tulis 1 sampai 2 kalimat.';
    }

    if (!form.idTitle.trim()) {
      nextErrors.idTitle = 'Judul prestasi Bahasa Indonesia belum diisi. Judul ini tampil di kartu versi ID. Isi judul kompetisi atau penghargaan.';
    }

    if (!form.idAchievement.trim()) {
      nextErrors.idAchievement = 'Peringkat / pencapaian Bahasa Indonesia belum diisi. Label ini tampil di pojok kartu versi ID. Contoh: Juara 1.';
    }

    if (!form.idDescription.trim()) {
      nextErrors.idDescription = 'Deskripsi Bahasa Indonesia belum diisi. Deskripsi menjelaskan capaian pada kartu versi ID. Tulis 1 sampai 2 kalimat.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Data prestasi belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah di bawah.');
      return;
    }

    const cleanId = form.id.trim();
    const achievementPayload = {
      id: cleanId,
      title: form.title.trim(),
      organizer: form.organizer.trim(),
      year: form.year.trim(),
      achievement: form.achievement.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
    };

    const nextAchievements = isNew
      ? [...achievements, achievementPayload]
      : achievements.map((item) => (item.id === selectedId ? achievementPayload : item));

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      achievements: {
        ...localizedAchievements,
        [cleanId]: {
          title: form.idTitle.trim(),
          achievement: form.idAchievement.trim(),
          description: form.idDescription.trim(),
        },
      },
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'achievements', value: nextAchievements },
        { key: 'localizedId', value: nextLocalizedId },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menyimpan prestasi. Server lokal gagal memproses perubahan. Coba simpan ulang.');
        return;
      }
      setIsNew(false);
      setSelectedId(cleanId);
      setIdManuallyEdited(true);
      setForm(buildFormFromItem(achievementPayload, nextLocalizedId.achievements));
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan prestasi. Pastikan server dev Vite aktif lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedId || isNew) {
      setConfirmDeleteOpen(false);
      return;
    }

    const nextAchievements = achievements.filter((item) => item.id !== selectedId);
    const nextLocalizedAchievements = { ...localizedAchievements };
    delete nextLocalizedAchievements[selectedId];

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      achievements: nextLocalizedAchievements,
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'achievements', value: nextAchievements },
        { key: 'localizedId', value: nextLocalizedId },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menghapus prestasi. Server lokal gagal menyimpan perubahan. Coba lagi.');
        setConfirmDeleteOpen(false);
        return;
      }
      setConfirmDeleteOpen(false);
      const nextSelected = nextAchievements[0] || null;
      setSelectedId(nextSelected?.id ?? null);
      setIsNew(false);
      setForm(buildFormFromItem(nextSelected, nextLocalizedAchievements));
      setErrors({});
    } catch (err) {
      setFormError(err?.message || 'Gagal menghapus prestasi. Periksa koneksi server dev lalu coba lagi.');
      setConfirmDeleteOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const currentAchievement = !isNew && selectedId ? achievements.find((a) => a.id === selectedId) : null;
  const showForm = isNew || Boolean(currentAchievement);

  return (
    <section aria-labelledby="achievements-editor-heading">
      <EditorLayout
        items={filteredAchievements}
        selectedId={isNew ? null : selectedId}
        onSelect={handleSelect}
        onAdd={handleAdd}
        addLabel="Tambah Prestasi"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari judul, penyelenggara, atau tahun..."
        emptyTitle="Tidak ada prestasi yang cocok"
        emptyMessage="Ubah kata kunci pencarian atau tambah prestasi baru."
        renderListItem={(item) => (
          <div className="min-w-0">
            <p className="truncate font-semibold text-text-main">{item.title}</p>
            <p className="mt-0.5 truncate text-xs text-text-muted">
              {item.achievement} · {item.organizer} ({item.year})
            </p>
          </div>
        )}
      >
        {showForm ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 id="achievements-editor-heading" className="text-lg font-bold text-text-main">
                  {isNew ? 'Tambah Prestasi Baru' : `Ubah Prestasi: ${currentAchievement?.title || form.title}`}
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
                  Hapus Prestasi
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
                id="achievement-id"
                label="ID Prestasi"
                value={form.id}
                onChange={(val) => {
                  setIdManuallyEdited(true);
                  updateField('id', val.toLowerCase());
                }}
                placeholder="contoh-id-prestasi"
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
                id="achievement-organizer"
                label="Penyelenggara"
                value={form.organizer}
                onChange={(val) => updateField('organizer', val)}
                placeholder="Contoh: Pusat Prestasi Nasional"
                error={errors.organizer}
                required
              />
              <Field
                id="achievement-year"
                label="Tahun"
                value={form.year}
                onChange={(val) => updateField('year', val)}
                placeholder="2026"
                error={errors.year}
                required
              />
              <ImageUploader
                id="achievement-image"
                label="Gambar Dokumentasi / Trofi"
                currentPath={form.image}
                folder="achievements"
                suggestedName={form.id || 'prestasi'}
                onUploaded={(path) => updateField('image', path)}
                hint="Unggah foto dokumentasi prestasi. Otomatis dikonversi ke WebP."
                error={errors.image}
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Teks Bahasa Inggris (EN)
              </h3>
              <Field
                id="achievement-en-title"
                label="Judul Kompetisi / Penghargaan (EN)"
                value={form.title}
                onChange={(val) => updateField('title', val)}
                placeholder="Contoh: LKS Web Technologies 2026 - East Java"
                error={errors.title}
                required
              />
              <Field
                id="achievement-en-rank"
                label="Pencapaian / Peringkat (EN)"
                value={form.achievement}
                onChange={(val) => updateField('achievement', val)}
                placeholder="Contoh: 2nd Place Winner"
                error={errors.achievement}
                required
              />
              <TextAreaField
                id="achievement-en-desc"
                label="Deskripsi (EN)"
                value={form.description}
                onChange={(val) => updateField('description', val)}
                rows={3}
                placeholder="Penjelasan singkat prestasi dalam bahasa Inggris..."
                error={errors.description}
                required
              />
            </div>

            <div className="space-y-4 border-t border-border pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Teks Bahasa Indonesia (ID)
              </h3>
              <Field
                id="achievement-id-title"
                label="Judul Kompetisi / Penghargaan (ID)"
                value={form.idTitle}
                onChange={(val) => updateField('idTitle', val)}
                placeholder="Contoh: LKS Web Technologies 2026 - Jawa Timur"
                error={errors.idTitle}
                required
              />
              <Field
                id="achievement-id-rank"
                label="Pencapaian / Peringkat (ID)"
                value={form.idAchievement}
                onChange={(val) => updateField('idAchievement', val)}
                placeholder="Contoh: Juara 2"
                error={errors.idAchievement}
                required
              />
              <TextAreaField
                id="achievement-id-desc"
                label="Deskripsi (ID)"
                value={form.idDescription}
                onChange={(val) => updateField('idDescription', val)}
                rows={3}
                placeholder="Penjelasan singkat prestasi dalam bahasa Indonesia..."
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
                {isSaving ? 'Menyimpan prestasi...' : 'Simpan Prestasi'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-start justify-center gap-3 py-8">
            <h2 id="achievements-editor-heading" className="text-base font-semibold text-text-main">
              Belum ada prestasi dipilih
            </h2>
            <p className="text-sm text-text-muted">
              Pilih prestasi dari daftar di sebelah kiri, atau tambah prestasi baru.
            </p>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-slate-950"
            >
              <Plus size={16} aria-hidden="true" />
              Tambah Prestasi
            </button>
          </div>
        )}
      </EditorLayout>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Hapus Prestasi"
        message={`Prestasi "${currentAchievement?.title || form.title}" beserta terjemahan Bahasa Indonesianya akan dihapus permanen dari file data. Lanjutkan?`}
        confirmLabel="Hapus Prestasi"
        cancelLabel="Batal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
}
