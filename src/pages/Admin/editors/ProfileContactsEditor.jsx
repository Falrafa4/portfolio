import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { Field, ImageUploader, TextAreaField } from '../components/AdminUi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY_OBJECT = {};

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function buildInitialForm(profile, localizedProfile, contacts) {
  return {
    fullName: profile?.fullName || '',
    email: profile?.email || '',
    profileImage: profile?.profileImage || '/profile.webp',
    professionalTitle: profile?.professionalTitle || '',
    secondaryTitle: profile?.secondaryTitle || '',
    location: profile?.location || '',
    availabilityStatus: profile?.availabilityStatus || '',
    shortBio: profile?.shortBio || '',
    longBio: profile?.longBio || '',
    idProfessionalTitle: localizedProfile?.professionalTitle || '',
    idSecondaryTitle: localizedProfile?.secondaryTitle || '',
    idLocation: localizedProfile?.location || '',
    idAvailabilityStatus: localizedProfile?.availabilityStatus || '',
    idShortBio: localizedProfile?.shortBio || '',
    idLongBio: localizedProfile?.longBio || '',
    contactEmail: contacts?.email || '',
    github: contacts?.github || '',
    linkedin: contacts?.linkedin || '',
    instagram: contacts?.instagram || '',
    portfolio: contacts?.portfolio || '',
    cvUrl: contacts?.cvUrl || '',
  };
}

export default function ProfileContactsEditor({ data, onSaveMany }) {
  const profile = data?.profile || EMPTY_OBJECT;
  const localizedProfile = data?.localizedId?.profile || EMPTY_OBJECT;
  const contacts = data?.contacts || EMPTY_OBJECT;

  const [form, setForm] = useState(() => buildInitialForm(profile, localizedProfile, contacts));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  };

  const handleReset = () => {
    setForm(buildInitialForm(profile, localizedProfile, contacts));
    setErrors({});
    setFormError('');
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Nama lengkap belum diisi. Nama ini tampil pada bagian hero Beranda dan layar awal. Isi nama lengkap Anda.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email profil belum diisi. Email dipakai sebagai identitas utama profil. Masukkan alamat email yang valid.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Format email profil tidak valid. Alamat email harus menyertakan @ dan domain. Contoh: nama@domain.com.';
    }

    if (!form.professionalTitle.trim()) {
      nextErrors.professionalTitle = 'Jabatan utama Bahasa Inggris belum diisi. Jabatan ini tampil di bawah nama pada halaman Beranda. Contoh: Fullstack Web Developer.';
    }

    if (!form.secondaryTitle.trim()) {
      nextErrors.secondaryTitle = 'Judul sekunder Bahasa Inggris belum diisi. Teks ini menjelaskan fokus belajar atau keahlian tambahan versi EN. Isi judul sekunder.';
    }

    if (!form.location.trim()) {
      nextErrors.location = 'Lokasi Bahasa Inggris belum diisi. Informasi kota/negara tampil di kartu lokasi versi EN. Contoh: Sidoarjo, East Java, Indonesia.';
    }

    if (!form.availabilityStatus.trim()) {
      nextErrors.availabilityStatus = 'Status ketersediaan Bahasa Inggris belum diisi. Label ini tampil di kartu status versi EN. Contoh: Active Student.';
    }

    if (!form.shortBio.trim()) {
      nextErrors.shortBio = 'Bio singkat Bahasa Inggris belum diisi. Teks singkat ini dipakai untuk ringkasan profil versi EN. Tulis satu kalimat ringkas.';
    }

    if (!form.longBio.trim()) {
      nextErrors.longBio = 'Bio lengkap Bahasa Inggris belum diisi. Paragraf ini tampil pada bagian perkenalan versi EN. Tulis deskripsi singkat diri Anda.';
    }

    if (!form.idProfessionalTitle.trim()) {
      nextErrors.idProfessionalTitle = 'Jabatan utama Bahasa Indonesia belum diisi. Jabatan ini tampil di halaman Beranda versi ID. Contoh: Fullstack Web Developer.';
    }

    if (!form.idSecondaryTitle.trim()) {
      nextErrors.idSecondaryTitle = 'Judul sekunder Bahasa Indonesia belum diisi. Teks ini tampil di bawah jabatan utama versi ID. Isi judul sekunder.';
    }

    if (!form.idLocation.trim()) {
      nextErrors.idLocation = 'Lokasi Bahasa Indonesia belum diisi. Informasi kota/negara tampil di kartu lokasi versi ID. Contoh: Sidoarjo, Jawa Timur, Indonesia.';
    }

    if (!form.idAvailabilityStatus.trim()) {
      nextErrors.idAvailabilityStatus = 'Status ketersediaan Bahasa Indonesia belum diisi. Label ini tampil di kartu status versi ID. Contoh: Pelajar Aktif.';
    }

    if (!form.idShortBio.trim()) {
      nextErrors.idShortBio = 'Bio singkat Bahasa Indonesia belum diisi. Teks ini dipakai untuk ringkasan profil versi ID. Tulis satu kalimat ringkas.';
    }

    if (!form.idLongBio.trim()) {
      nextErrors.idLongBio = 'Bio lengkap Bahasa Indonesia belum diisi. Paragraf ini tampil pada bagian perkenalan versi ID. Tulis deskripsi singkat diri Anda.';
    }

    if (!form.contactEmail.trim()) {
      nextErrors.contactEmail = 'Email kontak belum diisi. Pengunjung memakai email ini untuk menghubungi Anda dari halaman Kontak. Masukkan alamat email aktif.';
    } else if (!EMAIL_REGEX.test(form.contactEmail.trim())) {
      nextErrors.contactEmail = 'Format email kontak tidak valid. Alamat email harus menyertakan @ dan domain. Contoh: nama@domain.com.';
    }

    const urlFields = [
      ['github', 'URL GitHub'],
      ['linkedin', 'URL LinkedIn'],
      ['instagram', 'URL Instagram'],
      ['portfolio', 'URL Portofolio'],
      ['cvUrl', 'URL Unduh CV'],
    ];

    for (const [key, label] of urlFields) {
      const value = form[key].trim();
      if (value && !isValidHttpUrl(value)) {
        nextErrors[key] = `${label} tidak valid. Tautan harus dimulai dengan http:// atau https://. Periksa kembali alamat URL.`;
      }
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Data profil atau kontak belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah di bawah.');
      return;
    }

    const nextProfile = {
      fullName: form.fullName.trim(),
      professionalTitle: form.professionalTitle.trim(),
      secondaryTitle: form.secondaryTitle.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      shortBio: form.shortBio.trim(),
      longBio: form.longBio.trim(),
      profileImage: form.profileImage.trim() || '/profile.webp',
      availabilityStatus: form.availabilityStatus.trim(),
    };

    const nextLocalizedId = {
      ...(data?.localizedId || {}),
      profile: {
        professionalTitle: form.idProfessionalTitle.trim(),
        secondaryTitle: form.idSecondaryTitle.trim(),
        location: form.idLocation.trim(),
        shortBio: form.idShortBio.trim(),
        longBio: form.idLongBio.trim(),
        availabilityStatus: form.idAvailabilityStatus.trim(),
      },
    };

    const nextContacts = {
      email: form.contactEmail.trim(),
      github: form.github.trim(),
      linkedin: form.linkedin.trim(),
      instagram: form.instagram.trim(),
      portfolio: form.portfolio.trim(),
      cvUrl: form.cvUrl.trim(),
    };

    setIsSaving(true);
    setFormError('');
    try {
      const result = await onSaveMany([
        { key: 'profile', value: nextProfile },
        { key: 'localizedId', value: nextLocalizedId },
        { key: 'contacts', value: nextContacts },
      ]);
      if (result && result.ok === false) {
        setFormError(result.error || 'Gagal menyimpan profil dan kontak. Server lokal gagal memproses perubahan. Coba lagi.');
        return;
      }
      setForm(buildInitialForm(nextProfile, nextLocalizedId.profile, nextContacts));
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan profil dan kontak. Pastikan server dev Vite aktif lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section aria-labelledby="profile-contacts-heading" className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="border-b border-border pb-4">
            <h2 id="profile-contacts-heading" className="text-lg font-bold text-text-main">
              Profil & Kontak
            </h2>
            <p className="mt-0.5 text-sm text-text-muted">
              Perbarui biodata diri untuk bahasa Inggris dan bahasa Indonesia beserta tautan kontak utama.
            </p>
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
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
              Data Umum
            </h3>
            <Field
              id="profile-fullname"
              label="Nama Lengkap"
              value={form.fullName}
              onChange={(val) => updateField('fullName', val)}
              placeholder="Contoh: Muhammad Naufal Rafa Al As'ad"
              error={errors.fullName}
              required
            />
            <Field
              id="profile-email"
              label="Email Profil"
              type="email"
              value={form.email}
              onChange={(val) => updateField('email', val)}
              placeholder="nama@gmail.com"
              error={errors.email}
              required
            />
            <ImageUploader
              id="profile-image"
              label="Foto Profil"
              currentPath={form.profileImage}
              folder="profile"
              suggestedName="profile"
              onUploaded={(path) => updateField('profileImage', path)}
              hint="Foto disimpan sebagai /profile.webp setelah dikonversi."
              error={errors.profileImage}
            />
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
              Teks Bahasa Inggris (EN)
            </h3>
            <Field
              id="profile-en-title"
              label="Jabatan / Peran Utama (EN)"
              value={form.professionalTitle}
              onChange={(val) => updateField('professionalTitle', val)}
              placeholder="Contoh: Fullstack Web Developer"
              hint="Gunakan istilah Developer, misalnya Fullstack Web Developer atau Frontend Developer."
              error={errors.professionalTitle}
              required
            />
            <Field
              id="profile-en-secondary"
              label="Judul Sekunder (EN)"
              value={form.secondaryTitle}
              onChange={(val) => updateField('secondaryTitle', val)}
              placeholder="Contoh: DevOps Enthusiast (Currently Learning)"
              error={errors.secondaryTitle}
              required
            />
            <Field
              id="profile-en-location"
              label="Lokasi (EN)"
              value={form.location}
              onChange={(val) => updateField('location', val)}
              placeholder="Contoh: Sidoarjo, East Java, Indonesia"
              error={errors.location}
              required
            />
            <Field
              id="profile-en-availability"
              label="Status Ketersediaan (EN)"
              value={form.availabilityStatus}
              onChange={(val) => updateField('availabilityStatus', val)}
              placeholder="Contoh: Active Student"
              error={errors.availabilityStatus}
              required
            />
            <TextAreaField
              id="profile-en-short-bio"
              label="Bio Singkat (EN)"
              value={form.shortBio}
              onChange={(val) => updateField('shortBio', val)}
              rows={2}
              error={errors.shortBio}
              required
            />
            <TextAreaField
              id="profile-en-long-bio"
              label="Bio Lengkap (EN)"
              value={form.longBio}
              onChange={(val) => updateField('longBio', val)}
              rows={3}
              error={errors.longBio}
              required
            />
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
              Teks Bahasa Indonesia (ID)
            </h3>
            <Field
              id="profile-id-title"
              label="Jabatan / Peran Utama (ID)"
              value={form.idProfessionalTitle}
              onChange={(val) => updateField('idProfessionalTitle', val)}
              placeholder="Contoh: Fullstack Web Developer"
              hint="Tetap gunakan istilah Developer agar konsisten dengan gaya penulisan portofolio."
              error={errors.idProfessionalTitle}
              required
            />
            <Field
              id="profile-id-secondary"
              label="Judul Sekunder (ID)"
              value={form.idSecondaryTitle}
              onChange={(val) => updateField('idSecondaryTitle', val)}
              placeholder="Contoh: Sedang mendalami DevOps"
              error={errors.idSecondaryTitle}
              required
            />
            <Field
              id="profile-id-location"
              label="Lokasi (ID)"
              value={form.idLocation}
              onChange={(val) => updateField('idLocation', val)}
              placeholder="Contoh: Sidoarjo, Jawa Timur, Indonesia"
              error={errors.idLocation}
              required
            />
            <Field
              id="profile-id-availability"
              label="Status Ketersediaan (ID)"
              value={form.idAvailabilityStatus}
              onChange={(val) => updateField('idAvailabilityStatus', val)}
              placeholder="Contoh: Pelajar Aktif"
              error={errors.idAvailabilityStatus}
              required
            />
            <TextAreaField
              id="profile-id-short-bio"
              label="Bio Singkat (ID)"
              value={form.idShortBio}
              onChange={(val) => updateField('idShortBio', val)}
              rows={2}
              error={errors.idShortBio}
              required
            />
            <TextAreaField
              id="profile-id-long-bio"
              label="Bio Lengkap (ID)"
              value={form.idLongBio}
              onChange={(val) => updateField('idLongBio', val)}
              rows={3}
              error={errors.idLongBio}
              required
            />
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
              Tautan Kontak & Dokumen
            </h3>
            <Field
              id="contact-email"
              label="Email Kontak"
              type="email"
              value={form.contactEmail}
              onChange={(val) => updateField('contactEmail', val)}
              placeholder="nama@gmail.com"
              error={errors.contactEmail}
              required
            />
            <Field
              id="contact-github"
              label="URL GitHub"
              type="url"
              value={form.github}
              onChange={(val) => updateField('github', val)}
              placeholder="https://github.com/username"
              error={errors.github}
            />
            <Field
              id="contact-linkedin"
              label="URL LinkedIn"
              type="url"
              value={form.linkedin}
              onChange={(val) => updateField('linkedin', val)}
              placeholder="https://www.linkedin.com/in/..."
              error={errors.linkedin}
            />
            <Field
              id="contact-instagram"
              label="URL Instagram"
              type="url"
              value={form.instagram}
              onChange={(val) => updateField('instagram', val)}
              placeholder="https://www.instagram.com/..."
              error={errors.instagram}
            />
            <Field
              id="contact-portfolio"
              label="URL Portofolio"
              type="url"
              value={form.portfolio}
              onChange={(val) => updateField('portfolio', val)}
              placeholder="https://naufalrafa.my.id"
              error={errors.portfolio}
            />
            <Field
              id="contact-cv"
              label="URL Unduh CV"
              type="url"
              value={form.cvUrl}
              onChange={(val) => updateField('cvUrl', val)}
              placeholder="https://drive.google.com/uc?export=download&id=..."
              error={errors.cvUrl}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSaving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text-main transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Reset Perubahan
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 dark:text-slate-950"
            >
              <Save size={16} aria-hidden="true" />
              {isSaving ? 'Menyimpan profil...' : 'Simpan Profil & Kontak'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
