import { useMemo, useRef, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  ConfirmDialog,
  EditorLayout,
  Field,
  SelectField,
} from '../components/AdminUi';

const SKILL_CATEGORIES = [
  { value: 'Frontend', label: 'Frontend' },
  { value: 'Backend', label: 'Backend' },
  { value: 'Database', label: 'Basis Data (Database)' },
  { value: 'DevOps', label: 'DevOps' },
  { value: 'Other Tools', label: 'Tools Lainnya (Other Tools)' },
];

const SKILL_LEVELS = [
  { value: 'Beginner', label: 'Pemula (Beginner)' },
  { value: 'Intermediate', label: 'Menengah (Intermediate)' },
  { value: 'Advanced', label: 'Lanjutan (Advanced)' },
];

const TECH_STACK_CATEGORIES = [
  { value: 'Library', label: 'Library' },
  { value: 'Framework', label: 'Framework' },
  { value: 'Backend', label: 'Backend' },
  { value: 'Database', label: 'Basis Data (Database)' },
  { value: 'Frontend', label: 'Frontend' },
  { value: 'DevOps', label: 'DevOps' },
  { value: 'Other Tools', label: 'Tools Lainnya (Other Tools)' },
];

const ID_REGEX = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const EMPTY_ARRAY = [];

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isValidHttpUrl(value) {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function createEmptySkillForm() {
  return {
    id: '',
    name: '',
    category: 'Frontend',
    icon: '',
    level: 'Intermediate',
  };
}

function buildSkillForm(item) {
  if (!item) return createEmptySkillForm();
  return {
    id: item.id || '',
    name: item.name || '',
    category: item.category || 'Frontend',
    icon: item.icon || '',
    level: item.level || 'Intermediate',
  };
}

function createEmptyTechForm() {
  return {
    id: '',
    name: '',
    category: 'Library',
    icon: '',
    officialWebsite: '',
  };
}

function buildTechForm(item) {
  if (!item) return createEmptyTechForm();
  return {
    id: item.id || '',
    name: item.name || '',
    category: item.category || 'Library',
    icon: item.icon || '',
    officialWebsite: item.officialWebsite || '',
  };
}

function IconSelector({ idPrefix, value, techIcons, onChange, error }) {
  const normalizedIcons = Array.isArray(techIcons) ? techIcons : [];
  const selectedPreset = normalizedIcons.includes(value) ? value : '';
  const presetOptions = [
    { value: '', label: 'Path kustom atau ketik manual di bawah' },
    ...normalizedIcons.map((iconPath) => ({
      value: iconPath,
      label: iconPath.replace('/tech-icons/', ''),
    })),
  ];

  return (
    <div className="space-y-3">
      <SelectField
        id={`${idPrefix}-preset`}
        label="Pilih Ikon Bawaan"
        value={selectedPreset}
        onChange={(val) => {
          if (val) onChange(val);
        }}
        options={presetOptions}
        hint="Pilih file SVG dari folder public/tech-icons atau masukkan path sendiri di bawah."
      />
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Field
            id={`${idPrefix}-path`}
            label="Path Ikon"
            value={value}
            onChange={onChange}
            placeholder="/tech-icons/react.svg"
            error={error}
            required
          />
        </div>
        <div
          className="mt-7 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-background p-2"
          aria-hidden="true"
        >
          {value ? (
            <img
              src={value}
              alt=""
              className="h-6 w-6 object-contain dark:invert"
            />
          ) : (
            <span className="text-[10px] text-text-muted">Kosong</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SkillsTechEditor({ data, techIcons = [], onSaveMany }) {
  const skills = Array.isArray(data?.skills) ? data.skills : EMPTY_ARRAY;
  const techStack = Array.isArray(data?.techStack) ? data.techStack : EMPTY_ARRAY;

  const [activeSubTab, setActiveSubTab] = useState('skills');
  const subTabRefs = useRef({});

  const handleSubTabKeyDown = (e) => {
    const order = ['skills', 'tech'];
    const currentIndex = order.indexOf(activeSubTab);
    let nextTab = null;

    if (e.key === 'ArrowRight') {
      nextTab = order[(currentIndex + 1) % order.length];
    } else if (e.key === 'ArrowLeft') {
      nextTab = order[(currentIndex - 1 + order.length) % order.length];
    } else if (e.key === 'Home') {
      nextTab = order[0];
    } else if (e.key === 'End') {
      nextTab = order[order.length - 1];
    }

    if (nextTab) {
      e.preventDefault();
      setActiveSubTab(nextTab);
      subTabRefs.current[nextTab]?.focus();
    }
  };

  // Skills state
  const [selectedSkillId, setSelectedSkillId] = useState(() => skills[0]?.id ?? null);
  const [isNewSkill, setIsNewSkill] = useState(false);
  const [skillIdEdited, setSkillIdEdited] = useState(false);
  const [skillQuery, setSkillQuery] = useState('');
  const [skillForm, setSkillForm] = useState(() => buildSkillForm(skills[0]));
  const [skillErrors, setSkillErrors] = useState({});
  const [skillFormError, setSkillFormError] = useState('');

  // Tech Stack state
  const [selectedTechId, setSelectedTechId] = useState(() => techStack[0]?.id ?? null);
  const [isNewTech, setIsNewTech] = useState(false);
  const [techIdEdited, setTechIdEdited] = useState(false);
  const [techQuery, setTechQuery] = useState('');
  const [techForm, setTechForm] = useState(() => buildTechForm(techStack[0]));
  const [techErrors, setTechErrors] = useState({});
  const [techFormError, setTechFormError] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState(null);

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter(
      (item) =>
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.level || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q)
    );
  }, [skills, skillQuery]);

  const filteredTechStack = useMemo(() => {
    const q = techQuery.trim().toLowerCase();
    if (!q) return techStack;
    return techStack.filter(
      (item) =>
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q)
    );
  }, [techStack, techQuery]);

  const skillCategoryOptions = useMemo(() => {
    const known = new Set(SKILL_CATEGORIES.map((c) => c.value));
    if (skillForm.category && !known.has(skillForm.category)) {
      return [...SKILL_CATEGORIES, { value: skillForm.category, label: skillForm.category }];
    }
    return SKILL_CATEGORIES;
  }, [skillForm.category]);

  const techCategoryOptions = useMemo(() => {
    const known = new Set(TECH_STACK_CATEGORIES.map((c) => c.value));
    if (techForm.category && !known.has(techForm.category)) {
      return [...TECH_STACK_CATEGORIES, { value: techForm.category, label: techForm.category }];
    }
    return TECH_STACK_CATEGORIES;
  }, [techForm.category]);

  // Skill handlers
  const handleSelectSkill = (id) => {
    const target = skills.find((item) => item.id === id);
    if (!target) return;
    setIsNewSkill(false);
    setSelectedSkillId(id);
    setSkillIdEdited(true);
    setSkillForm(buildSkillForm(target));
    setSkillErrors({});
    setSkillFormError('');
  };

  const handleAddSkill = () => {
    setIsNewSkill(true);
    setSelectedSkillId(null);
    setSkillIdEdited(false);
    setSkillForm(createEmptySkillForm());
    setSkillErrors({});
    setSkillFormError('');
  };

  const updateSkillField = (key, value) => {
    setSkillForm((prev) => {
      const next = { ...prev, [key]: value };
      if (isNewSkill && key === 'name' && !skillIdEdited) {
        next.id = toSlug(value);
      }
      return next;
    });
    if (skillErrors[key]) setSkillErrors((prev) => ({ ...prev, [key]: '' }));
    if (skillFormError) setSkillFormError('');
  };

  const validateSkill = () => {
    const nextErrors = {};
    const cleanId = skillForm.id.trim();

    if (!skillForm.name.trim()) {
      nextErrors.name = 'Nama keahlian belum diisi. Nama ini tampil pada kartu keahlian. Isi nama teknologi atau alat.';
    }
    if (!cleanId) {
      nextErrors.id = 'ID keahlian belum diisi. ID dipakai sebagai pengenal unik di daftar keahlian. Isi huruf kecil, angka, titik, atau tanda hubung.';
    } else if (!ID_REGEX.test(cleanId)) {
      nextErrors.id = 'Format ID tidak valid. ID hanya boleh berisi huruf kecil, angka, titik, atau tanda hubung. Contoh: tailwind-css.';
    } else if (isNewSkill && skills.some((item) => item.id === cleanId)) {
      nextErrors.id = 'ID keahlian sudah dipakai item lain. Setiap keahlian memerlukan ID unik. Ubah ID ke nilai lain.';
    }
    if (!skillForm.category.trim()) {
      nextErrors.category = 'Kategori belum dipilih. Kategori mengelompokkan kartu keahlian. Pilih salah satu kategori.';
    }
    if (!skillForm.level.trim()) {
      nextErrors.level = 'Tingkat penguasaan belum dipilih. Pilih tingkat Pemula, Menengah, atau Lanjutan.';
    }
    if (!skillForm.icon.trim()) {
      nextErrors.icon = 'Path ikon belum diisi. Kartu keahlian menampilkan ikon SVG. Pilih ikon bawaan atau ketik path ikon.';
    }
    return nextErrors;
  };

  const handleSubmitSkill = async (e) => {
    e.preventDefault();
    const nextErrors = validateSkill();
    if (Object.keys(nextErrors).length > 0) {
      setSkillErrors(nextErrors);
      setSkillFormError('Data keahlian belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah.');
      return;
    }

    const cleanId = skillForm.id.trim();
    const payload = {
      id: cleanId,
      name: skillForm.name.trim(),
      category: skillForm.category.trim(),
      icon: skillForm.icon.trim(),
      level: skillForm.level,
    };

    const nextSkills = isNewSkill
      ? [...skills, payload]
      : skills.map((item) => (item.id === selectedSkillId ? payload : item));

    setIsSaving(true);
    setSkillFormError('');
    try {
      const result = await onSaveMany([{ key: 'skills', value: nextSkills }]);
      if (result && result.ok === false) {
        setSkillFormError(result.error || 'Gagal menyimpan keahlian. Server lokal gagal memproses perubahan. Coba lagi.');
        return;
      }
      setIsNewSkill(false);
      setSelectedSkillId(cleanId);
      setSkillIdEdited(true);
      setSkillForm(buildSkillForm(payload));
    } catch (err) {
      setSkillFormError(err?.message || 'Gagal menyimpan keahlian. Pastikan server dev Vite aktif lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  // Tech Stack handlers
  const handleSelectTech = (id) => {
    const target = techStack.find((item) => item.id === id);
    if (!target) return;
    setIsNewTech(false);
    setSelectedTechId(id);
    setTechIdEdited(true);
    setTechForm(buildTechForm(target));
    setTechErrors({});
    setTechFormError('');
  };

  const handleAddTech = () => {
    setIsNewTech(true);
    setSelectedTechId(null);
    setTechIdEdited(false);
    setTechForm(createEmptyTechForm());
    setTechErrors({});
    setTechFormError('');
  };

  const updateTechField = (key, value) => {
    setTechForm((prev) => {
      const next = { ...prev, [key]: value };
      if (isNewTech && key === 'name' && !techIdEdited) {
        next.id = toSlug(value);
      }
      return next;
    });
    if (techErrors[key]) setTechErrors((prev) => ({ ...prev, [key]: '' }));
    if (techFormError) setTechFormError('');
  };

  const validateTech = () => {
    const nextErrors = {};
    const cleanId = techForm.id.trim();

    if (!techForm.name.trim()) {
      nextErrors.name = 'Nama teknologi belum diisi. Nama ini tampil pada daftar Tech Stack utama. Isi nama teknologi.';
    }
    if (!cleanId) {
      nextErrors.id = 'ID Tech Stack belum diisi. ID dipakai sebagai pengenal unik di daftar. Isi huruf kecil, angka, titik, atau tanda hubung.';
    } else if (!ID_REGEX.test(cleanId)) {
      nextErrors.id = 'Format ID tidak valid. ID hanya boleh berisi huruf kecil, angka, titik, atau tanda hubung. Contoh: ts-react.';
    } else if (isNewTech && techStack.some((item) => item.id === cleanId)) {
      nextErrors.id = 'ID Tech Stack sudah dipakai item lain. Setiap item memerlukan ID unik. Ubah ID ke nilai lain.';
    }
    if (!techForm.category.trim()) {
      nextErrors.category = 'Kategori belum dipilih. Pilih kategori Library, Framework, Backend, Database, atau lainnya.';
    }
    if (!techForm.icon.trim()) {
      nextErrors.icon = 'Path ikon belum diisi. Pilih ikon bawaan atau ketik path ikon SVG.';
    }
    if (!techForm.officialWebsite.trim()) {
      nextErrors.officialWebsite = 'URL situs resmi belum diisi. Kartu Tech Stack menautkan pengunjung ke dokumentasi resmi. Isi URL situs resmi.';
    } else if (!isValidHttpUrl(techForm.officialWebsite.trim())) {
      nextErrors.officialWebsite = 'URL situs resmi tidak valid. Tautan harus dimulai dengan http:// atau https://. Periksa kembali alamat URL.';
    }
    return nextErrors;
  };

  const handleSubmitTech = async (e) => {
    e.preventDefault();
    const nextErrors = validateTech();
    if (Object.keys(nextErrors).length > 0) {
      setTechErrors(nextErrors);
      setTechFormError('Data Tech Stack belum lengkap atau masih ada kesalahan. Periksa kolom yang ditandai merah.');
      return;
    }

    const cleanId = techForm.id.trim();
    const payload = {
      id: cleanId,
      name: techForm.name.trim(),
      category: techForm.category.trim(),
      icon: techForm.icon.trim(),
      officialWebsite: techForm.officialWebsite.trim(),
    };

    const nextTechStack = isNewTech
      ? [...techStack, payload]
      : techStack.map((item) => (item.id === selectedTechId ? payload : item));

    setIsSaving(true);
    setTechFormError('');
    try {
      const result = await onSaveMany([{ key: 'techStack', value: nextTechStack }]);
      if (result && result.ok === false) {
        setTechFormError(result.error || 'Gagal menyimpan Tech Stack. Server lokal gagal memproses perubahan. Coba lagi.');
        return;
      }
      setIsNewTech(false);
      setSelectedTechId(cleanId);
      setTechIdEdited(true);
      setTechForm(buildTechForm(payload));
    } catch (err) {
      setTechFormError(err?.message || 'Gagal menyimpan Tech Stack. Pastikan server dev Vite aktif lalu coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteTarget) return;

    setIsSaving(true);
    try {
      if (confirmDeleteTarget === 'skill' && selectedSkillId && !isNewSkill) {
        const nextSkills = skills.filter((item) => item.id !== selectedSkillId);
        const result = await onSaveMany([{ key: 'skills', value: nextSkills }]);
        if (result && result.ok === false) {
          setSkillFormError(result.error || 'Gagal menghapus keahlian. Coba lagi.');
          setConfirmDeleteTarget(null);
          return;
        }
        const nextSelected = nextSkills[0] || null;
        setSelectedSkillId(nextSelected?.id ?? null);
        setIsNewSkill(false);
        setSkillForm(buildSkillForm(nextSelected));
        setSkillErrors({});
      } else if (confirmDeleteTarget === 'tech' && selectedTechId && !isNewTech) {
        const nextTechStack = techStack.filter((item) => item.id !== selectedTechId);
        const result = await onSaveMany([{ key: 'techStack', value: nextTechStack }]);
        if (result && result.ok === false) {
          setTechFormError(result.error || 'Gagal menghapus Tech Stack. Coba lagi.');
          setConfirmDeleteTarget(null);
          return;
        }
        const nextSelected = nextTechStack[0] || null;
        setSelectedTechId(nextSelected?.id ?? null);
        setIsNewTech(false);
        setTechForm(buildTechForm(nextSelected));
        setTechErrors({});
      }
      setConfirmDeleteTarget(null);
    } catch (err) {
      if (confirmDeleteTarget === 'skill') {
        setSkillFormError(err?.message || 'Gagal menghapus keahlian. Periksa koneksi server dev.');
      } else {
        setTechFormError(err?.message || 'Gagal menghapus Tech Stack. Periksa koneksi server dev.');
      }
      setConfirmDeleteTarget(null);
    } finally {
      setIsSaving(false);
    }
  };

  const currentSkill = !isNewSkill && selectedSkillId ? skills.find((s) => s.id === selectedSkillId) : null;
  const showSkillForm = isNewSkill || Boolean(currentSkill);

  const currentTech = !isNewTech && selectedTechId ? techStack.find((t) => t.id === selectedTechId) : null;
  const showTechForm = isNewTech || Boolean(currentTech);

  return (
    <section aria-labelledby="skills-tech-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div>
          <h2 id="skills-tech-heading" className="text-lg font-bold text-text-main">
            Keahlian & Tech Stack
          </h2>
          <p className="text-sm text-text-muted">
            Kelola daftar keahlian per kategori dan teknologi inti yang tampil di halaman Beranda.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih bagian Keahlian atau Tech Stack"
          onKeyDown={handleSubTabKeyDown}
          className="inline-flex rounded-lg border border-border bg-background p-1"
        >
          <button
            ref={(el) => {
              subTabRefs.current.skills = el;
            }}
            type="button"
            role="tab"
            id="subtab-skills"
            tabIndex={activeSubTab === 'skills' ? 0 : -1}
            aria-selected={activeSubTab === 'skills'}
            aria-controls="subpanel-skills"
            onClick={() => setActiveSubTab('skills')}
            className={`min-h-[44px] rounded-md px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              activeSubTab === 'skills'
                ? 'bg-primary text-white dark:text-slate-950'
                : 'text-text-muted hover:text-text-main'
            }`}
          >
            Keahlian ({skills.length})
          </button>
          <button
            ref={(el) => {
              subTabRefs.current.tech = el;
            }}
            type="button"
            role="tab"
            id="subtab-tech"
            tabIndex={activeSubTab === 'tech' ? 0 : -1}
            aria-selected={activeSubTab === 'tech'}
            aria-controls="subpanel-tech"
            onClick={() => setActiveSubTab('tech')}
            className={`min-h-[44px] rounded-md px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              activeSubTab === 'tech'
                ? 'bg-primary text-white dark:text-slate-950'
                : 'text-text-muted hover:text-text-main'
            }`}
          >
            Tech Stack ({techStack.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'skills' ? (
        <div role="tabpanel" id="subpanel-skills" aria-labelledby="subtab-skills">
          <EditorLayout
            items={filteredSkills}
            selectedId={isNewSkill ? null : selectedSkillId}
            onSelect={handleSelectSkill}
            onAdd={handleAddSkill}
            addLabel="Tambah Keahlian"
            searchQuery={skillQuery}
            onSearchChange={setSkillQuery}
            searchPlaceholder="Cari nama keahlian, kategori, atau level..."
            emptyTitle="Tidak ada keahlian yang cocok"
            emptyMessage="Ubah kata kunci pencarian atau tambah keahlian baru."
            renderListItem={(item) => (
              <div className="flex items-center gap-3 min-w-0">
                {item.icon && (
                  <img
                    src={item.icon}
                    alt=""
                    className="h-5 w-5 shrink-0 object-contain dark:invert"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-text-main">{item.name}</p>
                  <p className="truncate text-xs text-text-muted">
                    {item.category} · {item.level === 'Beginner' ? 'Pemula' : item.level === 'Intermediate' ? 'Menengah' : 'Lanjutan'}
                  </p>
                </div>
              </div>
            )}
          >
            {showSkillForm ? (
              <form onSubmit={handleSubmitSkill} noValidate className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h3 className="text-base font-bold text-text-main">
                      {isNewSkill ? 'Tambah Keahlian Baru' : `Ubah Keahlian: ${currentSkill?.name || skillForm.name}`}
                    </h3>
                    <p className="mt-0.5 text-sm text-text-muted">
                      Data disimpan ke src/data/skills.json.
                    </p>
                  </div>
                  {!isNewSkill && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteTarget('skill')}
                      disabled={isSaving}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-red-300 bg-surface px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50 dark:border-red-800/70 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Hapus Keahlian
                    </button>
                  )}
                </div>

                {skillFormError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {skillFormError}
                  </div>
                )}

                <div className="space-y-4">
                  <Field
                    id="skill-name"
                    label="Nama Keahlian"
                    value={skillForm.name}
                    onChange={(val) => updateSkillField('name', val)}
                    placeholder="Contoh: React.js"
                    error={skillErrors.name}
                    required
                  />
                  <Field
                    id="skill-id"
                    label="ID Keahlian"
                    value={skillForm.id}
                    onChange={(val) => {
                      setSkillIdEdited(true);
                      updateSkillField('id', val.toLowerCase());
                    }}
                    placeholder="contoh-id-keahlian"
                    hint={
                      isNewSkill
                        ? 'Otomatis dibuat dari nama keahlian. Anda dapat mengubahnya sebelum menyimpan.'
                        : 'ID dikunci setelah dibuat.'
                    }
                    error={skillErrors.id}
                    required
                    disabled={!isNewSkill}
                  />
                  <SelectField
                    id="skill-category"
                    label="Kategori"
                    value={skillForm.category}
                    onChange={(val) => updateSkillField('category', val)}
                    options={skillCategoryOptions}
                    error={skillErrors.category}
                    required
                  />
                  <SelectField
                    id="skill-level"
                    label="Tingkat Penguasaan"
                    value={skillForm.level}
                    onChange={(val) => updateSkillField('level', val)}
                    options={SKILL_LEVELS}
                    error={skillErrors.level}
                    required
                  />
                  <IconSelector
                    idPrefix="skill-icon"
                    value={skillForm.icon}
                    techIcons={techIcons}
                    onChange={(val) => updateSkillField('icon', val)}
                    error={skillErrors.icon}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 dark:text-slate-950"
                  >
                    <Save size={16} aria-hidden="true" />
                    {isSaving ? 'Menyimpan keahlian...' : 'Simpan Keahlian'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col items-start justify-center gap-3 py-8">
                <h3 className="text-base font-semibold text-text-main">Belum ada keahlian dipilih</h3>
                <p className="text-sm text-text-muted">
                  Pilih keahlian dari daftar di sebelah kiri, atau tambah keahlian baru.
                </p>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-slate-950"
                >
                  <Plus size={16} aria-hidden="true" />
                  Tambah Keahlian
                </button>
              </div>
            )}
          </EditorLayout>
        </div>
      ) : (
        <div role="tabpanel" id="subpanel-tech" aria-labelledby="subtab-tech">
          <EditorLayout
            items={filteredTechStack}
            selectedId={isNewTech ? null : selectedTechId}
            onSelect={handleSelectTech}
            onAdd={handleAddTech}
            addLabel="Tambah Tech Stack"
            searchQuery={techQuery}
            onSearchChange={setTechQuery}
            searchPlaceholder="Cari nama atau kategori Tech Stack..."
            emptyTitle="Tidak ada Tech Stack yang cocok"
            emptyMessage="Ubah kata kunci pencarian atau tambah Tech Stack baru."
            renderListItem={(item) => (
              <div className="flex items-center gap-3 min-w-0">
                {item.icon && (
                  <img
                    src={item.icon}
                    alt=""
                    className="h-5 w-5 shrink-0 object-contain dark:invert"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-text-main">{item.name}</p>
                  <p className="truncate text-xs text-text-muted">{item.category}</p>
                </div>
              </div>
            )}
          >
            {showTechForm ? (
              <form onSubmit={handleSubmitTech} noValidate className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h3 className="text-base font-bold text-text-main">
                      {isNewTech ? 'Tambah Tech Stack Baru' : `Ubah Tech Stack: ${currentTech?.name || techForm.name}`}
                    </h3>
                    <p className="mt-0.5 text-sm text-text-muted">
                      Data disimpan ke src/data/tech-stack.json dan ditampilkan di kartu Stack Utama.
                    </p>
                  </div>
                  {!isNewTech && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteTarget('tech')}
                      disabled={isSaving}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-red-300 bg-surface px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50 dark:border-red-800/70 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Hapus Tech Stack
                    </button>
                  )}
                </div>

                {techFormError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {techFormError}
                  </div>
                )}

                <div className="space-y-4">
                  <Field
                    id="tech-name"
                    label="Nama Teknologi"
                    value={techForm.name}
                    onChange={(val) => updateTechField('name', val)}
                    placeholder="Contoh: React"
                    error={techErrors.name}
                    required
                  />
                  <Field
                    id="tech-id"
                    label="ID Tech Stack"
                    value={techForm.id}
                    onChange={(val) => {
                      setTechIdEdited(true);
                      updateTechField('id', val.toLowerCase());
                    }}
                    placeholder="contoh-id-tech"
                    hint={
                      isNewTech
                        ? 'Otomatis dibuat dari nama teknologi. Anda dapat mengubahnya sebelum menyimpan.'
                        : 'ID dikunci setelah dibuat.'
                    }
                    error={techErrors.id}
                    required
                    disabled={!isNewTech}
                  />
                  <SelectField
                    id="tech-category"
                    label="Kategori"
                    value={techForm.category}
                    onChange={(val) => updateTechField('category', val)}
                    options={techCategoryOptions}
                    error={techErrors.category}
                    required
                  />
                  <IconSelector
                    idPrefix="tech-icon"
                    value={techForm.icon}
                    techIcons={techIcons}
                    onChange={(val) => updateTechField('icon', val)}
                    error={techErrors.icon}
                  />
                  <Field
                    id="tech-website"
                    label="Situs Resmi"
                    type="url"
                    value={techForm.officialWebsite}
                    onChange={(val) => updateTechField('officialWebsite', val)}
                    placeholder="https://react.dev"
                    error={techErrors.officialWebsite}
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
                    {isSaving ? 'Menyimpan Tech Stack...' : 'Simpan Tech Stack'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col items-start justify-center gap-3 py-8">
                <h3 className="text-base font-semibold text-text-main">Belum ada Tech Stack dipilih</h3>
                <p className="text-sm text-text-muted">
                  Pilih Tech Stack dari daftar di sebelah kiri, atau tambah Tech Stack baru.
                </p>
                <button
                  type="button"
                  onClick={handleAddTech}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-slate-950"
                >
                  <Plus size={16} aria-hidden="true" />
                  Tambah Tech Stack
                </button>
              </div>
            )}
          </EditorLayout>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteTarget)}
        title={confirmDeleteTarget === 'skill' ? 'Hapus Keahlian' : 'Hapus Tech Stack'}
        message={
          confirmDeleteTarget === 'skill'
            ? `Keahlian "${currentSkill?.name || skillForm.name}" akan dihapus permanen dari daftar keahlian. Lanjutkan?`
            : `Tech Stack "${currentTech?.name || techForm.name}" akan dihapus permanen dari daftar Stack Utama. Lanjutkan?`
        }
        confirmLabel={confirmDeleteTarget === 'skill' ? 'Hapus Keahlian' : 'Hapus Tech Stack'}
        cancelLabel="Batal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteTarget(null)}
      />
    </section>
  );
}
