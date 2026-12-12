import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  ConfirmDialog,
  EditorLayout,
  Field,
  ImageUploader,
  SelectField,
} from '../components/AdminUi';

const CERTIFICATE_CATEGORIES = [
  { value: 'Bootcamps & Courses', label: 'Pelatihan & Kursus (Bootcamps & Courses)' },
  { value: 'Competition Participation', label: 'Partisipasi Kompetisi (Competition Participation)' },
  { value: 'Seminars & Workshops', label: 'Seminar & Lokakarya (Seminars & Workshops)' },
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMPTY_ARRAY = [];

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
    title: '',
    issuer: '',
    issueDate: '',
    category: 'Bootcamps & Courses',
    pdfUrl: '',
    credentialUrl: '',
    image: '',
  };
}

function buildFormFromItem(item) {
  if (!item) return createEmptyForm();
  return {
    id: item.id || '',
    title: item.title || '',
    issuer: item.issuer || '',
    issueDate: item.issueDate || '',
    category: item.category || 'Bootcamps & Courses',
    pdfUrl: item.pdfUrl || '',
    credentialUrl: item.credentialUrl || '',
    image: item.image || '',
  };
}

export default function CertificatesEditor({ data, onSaveMany }) {
  const certificates = Array.isArray(data?.certificates) ? data.certificates : EMPTY_ARRAY;

  const [selectedId, setSelectedId] = useState(() => certificates[0]?.id ?? null);
  const [isNew, setIsNew] = useState(false);
  const [idManuallyEdited, setIdManuallyEdited] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState(() => buildFormFromItem(certificates[0]));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const filteredCertificates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return certificates;
    return certificates.filter(
      (item) =>
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.issuer || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q)
    );
  }, [certificates, searchQuery]);

  const categoryOptions = useMemo(() => {
    const known = new Set(CERTIFICATE_CATEGORIES.map((c) => c.value));
    if (form.category && !known.has(form.category)) {
      return [...CERTIFICATE_CATEGORIES, { value: form.category, label: form.category }];
    }
    return CERTIFICATE_CATEGORIES;
  }, [form.category]);

  const handleSelect = (id) => {
    const target = certificates.find((item) => item.id === id);
    if (!target) return;
    setIsNew(false);
    setSelectedId(id);
    setIdManuallyEdited(true);
    setForm(buildFormFromItem(target));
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

    if (!form.title.trim()) {
      nextErrors.title = 'Judul sertifikat belum diisi. Judul resmi sertifikat ditampilkan di kartu. Isi judul sertifikat.';
    }

    if (!cleanId) {
      nextErrors.id = 'ID sertifikat belum diisi. ID dipakai sebagai pengenal unik di daftar data. Isi dengan huruf kecil, angka, dan tanda hubung.';
    } else if (!SLUG_REGEX.test(cleanId)) {
      nextErrors.id = 'Format ID tidak valid. ID hanya boleh berisi huruf kecil, angka, dan tanda hubung. Contoh: azure-ai-fundamentals.';
    } else if (isNew && certificates.some((item) => item.id === cleanId)) {
      nextErrors.id = 'ID sertifikat sudah dipakai item lain. Setiap sertifikat memerlukan ID unik. Ubah ID ke nilai lain.';
    }

    if (!form.issuer.trim()) {
      nextErrors.issuer = 'Penerbit sertifikat belum diisi. Nama penerbit membantu verifikasi kredensial. Isi nama lembaga penerbit.';
    }

    if (!form.issueDate.trim()) {
      nextErrors.issueDate = 'Tanggal terbit belum diisi. Tanggal dipakai untuk mengurutkan dan menampilkan masa terbit. Pilih tanggal terbit.';
    }

    if (!form.category.trim()) {
      nextErrors.category = 'Kategori sertifikat belum dipilih. Kategori dipakai untuk filter di halaman Sertifikat. Pilih kategori yang sesuai.';
    }

    if (form.pdfUrl.trim() && !isValidHttpUrl(form.pdfUrl.trim())) {
      nextErrors.pdfUrl = 'URL file PDF tidak valid. Tautan harus dimulai dengan http:// atau https://. Periksa kembali tautan PDF.';
    }

    if (form.credentialUrl.trim() && !isValidHttpUrl(form.credentialUrl.trim())) {
      nextErrors.credentialUrl = 'URL verifikasi kredensial tidak valid. Tautan harus dimulai dengan http:// atau https://. Periksa kembali tautan verifikasi.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Data sertifikat belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah di bawah.');
      return;
    }

    const cleanId = form.id.trim();
    const certificatePayload = {
      id: cleanId,
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      issueDate: form.issueDate.trim(),
      category: form.category.trim(),
      pdfUrl: form.pdfUrl.trim(),
      credentialUrl: form.credentialUrl.trim(),
      image: form.image.trim(),
    };

    const nextCertificates = isNew
      ? [...certificates, certificatePayload]
      : certificates.map((item) => (item.id === selectedId ? certificatePayload : item));

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([{ key: 'certificates', value: nextCertificates }]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menyimpan sertifikat. Server lokal gagal memproses permintaan. Coba simpan ulang.');
        return;
      }
      setIsNew(false);
      setSelectedId(cleanId);
      setIdManuallyEdited(true);
      setForm(buildFormFromItem(certificatePayload));
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan sertifikat. Pastikan server dev Vite aktif lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedId || isNew) {
      setConfirmDeleteOpen(false);
      return;
    }

    const nextCertificates = certificates.filter((item) => item.id !== selectedId);
    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([{ key: 'certificates', value: nextCertificates }]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menghapus sertifikat. Server lokal gagal menyimpan perubahan. Coba lagi.');
        setConfirmDeleteOpen(false);
        return;
      }
      setConfirmDeleteOpen(false);
      const nextSelected = nextCertificates[0] || null;
      setSelectedId(nextSelected?.id ?? null);
      setIsNew(false);
      setForm(buildFormFromItem(nextSelected));
      setErrors({});
    } catch (err) {
      setFormError(err?.message || 'Gagal menghapus sertifikat. Periksa koneksi server dev lalu coba lagi.');
      setConfirmDeleteOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const currentCertificate = !isNew && selectedId ? certificates.find((c) => c.id === selectedId) : null;
  const showForm = isNew || Boolean(currentCertificate);

  return (
    <section aria-labelledby="certificates-editor-heading">
      <EditorLayout
        items={filteredCertificates}
        selectedId={isNew ? null : selectedId}
        onSelect={handleSelect}
        onAdd={handleAdd}
        addLabel="Tambah Sertifikat"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari judul, penerbit, atau kategori..."
        emptyTitle="Tidak ada sertifikat yang cocok"
        emptyMessage="Ubah kata kunci pencarian atau tambah sertifikat baru."
        renderListItem={(item) => (
          <div className="min-w-0">
            <p className="truncate font-semibold text-text-main">{item.title}</p>
            <p className="mt-0.5 truncate text-xs text-text-muted">
              {item.issuer} · {item.issueDate}
            </p>
          </div>
        )}
      >
        {showForm ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 id="certificates-editor-heading" className="text-lg font-bold text-text-main">
                  {isNew ? 'Tambah Sertifikat Baru' : `Ubah Sertifikat: ${currentCertificate?.title || form.title}`}
                </h2>
                <p className="mt-0.5 text-sm text-text-muted">
                  Judul sertifikat tetap mengikuti nama resmi pada dokumen sertifikat.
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
                  Hapus Sertifikat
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
                id="cert-title"
                label="Judul Sertifikat"
                value={form.title}
                onChange={(val) => updateField('title', val)}
                placeholder="Contoh: Cyber Security Awareness Training"
                error={errors.title}
                required
              />
              <Field
                id="cert-id"
                label="ID Sertifikat"
                value={form.id}
                onChange={(val) => {
                  setIdManuallyEdited(true);
                  updateField('id', val.toLowerCase());
                }}
                placeholder="contoh-id-sertifikat"
                hint={
                  isNew
                    ? 'Otomatis dibuat dari judul. Anda dapat mengubahnya sebelum menyimpan.'
                    : 'ID dikunci setelah dibuat agar referensi tetap konsisten.'
                }
                error={errors.id}
                required
                disabled={!isNew}
              />
              <Field
                id="cert-issuer"
                label="Penerbit / Penyelenggara"
                value={form.issuer}
                onChange={(val) => updateField('issuer', val)}
                placeholder="Contoh: Digitalent Komdigi"
                error={errors.issuer}
                required
              />
              <Field
                id="cert-issue-date"
                label="Tanggal Terbit"
                type="date"
                value={form.issueDate}
                onChange={(val) => updateField('issueDate', val)}
                error={errors.issueDate}
                required
              />
              <SelectField
                id="cert-category"
                label="Kategori"
                value={form.category}
                onChange={(val) => updateField('category', val)}
                options={categoryOptions}
                error={errors.category}
                required
              />
              <ImageUploader
                id="cert-image"
                label="Gambar Sertifikat"
                currentPath={form.image}
                folder="certificates"
                suggestedName={form.id || 'sertifikat'}
                onUploaded={(path) => updateField('image', path)}
                hint="Unggah foto atau pratinjau sertifikat. Otomatis dikonversi ke WebP."
                error={errors.image}
              />
              <Field
                id="cert-pdf-url"
                label="Tautan PDF Sertifikat"
                type="url"
                value={form.pdfUrl}
                onChange={(val) => updateField('pdfUrl', val)}
                placeholder="https://drive.google.com/file/d/..."
                hint="Tautan Google Drive otomatis diubah menjadi tautan unduhan di kartu sertifikat."
                error={errors.pdfUrl}
              />
              <Field
                id="cert-credential-url"
                label="Tautan Verifikasi Kredensial"
                type="url"
                value={form.credentialUrl}
                onChange={(val) => updateField('credentialUrl', val)}
                placeholder="https://codepolitan.com/c/..."
                error={errors.credentialUrl}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 dark:text-slate-950"
              >
                <Save size={16} aria-hidden="true" />
                {isSaving ? 'Menyimpan sertifikat...' : 'Simpan Sertifikat'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-start justify-center gap-3 py-8">
            <h2 id="certificates-editor-heading" className="text-base font-semibold text-text-main">
              Belum ada sertifikat dipilih
            </h2>
            <p className="text-sm text-text-muted">
              Pilih sertifikat dari daftar di sebelah kiri, atau tambah sertifikat baru.
            </p>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-slate-950"
            >
              <Plus size={16} aria-hidden="true" />
              Tambah Sertifikat
            </button>
          </div>
        )}
      </EditorLayout>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Hapus Sertifikat"
        message={`Sertifikat "${currentCertificate?.title || form.title}" akan dihapus permanen dari file data. Lanjutkan?`}
        confirmLabel="Hapus Sertifikat"
        cancelLabel="Batal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
}
