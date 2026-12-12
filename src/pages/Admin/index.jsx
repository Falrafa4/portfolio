import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import ThemeToggle from '../../components/common/ThemeToggle';
import ProjectsEditor from './editors/ProjectsEditor';
import CertificatesEditor from './editors/CertificatesEditor';
import AchievementsEditor from './editors/AchievementsEditor';
import ExperiencesEditor from './editors/ExperiencesEditor';
import SkillsTechEditor from './editors/SkillsTechEditor';
import ProfileContactsEditor from './editors/ProfileContactsEditor';

const ADMIN_TABS = [
  { id: 'projects', label: 'Proyek', Component: ProjectsEditor },
  { id: 'certificates', label: 'Sertifikat', Component: CertificatesEditor },
  { id: 'achievements', label: 'Prestasi', Component: AchievementsEditor },
  { id: 'experiences', label: 'Pengalaman', Component: ExperiencesEditor },
  { id: 'skillsTech', label: 'Keahlian & Tech Stack', Component: SkillsTechEditor },
  { id: 'profileContacts', label: 'Profil & Kontak', Component: ProfileContactsEditor },
];

const DATA_KEY_LABELS = {
  projects: 'Proyek',
  certificates: 'Sertifikat',
  achievements: 'Prestasi',
  experiences: 'Pengalaman',
  skills: 'Keahlian',
  techStack: 'Tech Stack',
  profile: 'Profil',
  contacts: 'Kontak',
  localizedId: 'Teks Bahasa Indonesia',
};

function formatSavedKeys(keys) {
  const labels = keys.map((key) => DATA_KEY_LABELS[key] || key);
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} dan ${labels[1]}`;
  return `${labels.slice(0, -1).join(', ')}, dan ${labels[labels.length - 1]}`;
}

async function fetchLocalAdminData(signal) {
  try {
    const response = await fetch('/__local-admin/data', { signal });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok || !payload?.data) {
      const reason =
        payload?.error ||
        `Server lokal mengembalikan status ${response.status}.`;
      throw new Error(
        `Gagal memuat data portofolio lokal karena ${reason} Jalankan aplikasi lewat pnpm dev di localhost lalu klik Muat Ulang Data.`
      );
    }

    return {
      data: payload.data,
      techIcons: Array.isArray(payload.techIcons) ? payload.techIcons : [],
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    const fallback =
      'Gagal terhubung ke API admin lokal karena server pengembangan Vite tidak merespons. Jalankan pnpm dev di localhost lalu klik Muat Ulang Data.';
    throw new Error(
      err?.message && err.message !== 'Failed to fetch' ? err.message : fallback,
      { cause: err }
    );
  }
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('projects');
  const [data, setData] = useState(null);
  const [techIcons, setTechIcons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusBanner, setStatusBanner] = useState(null);
  const tabRefs = useRef({});

  useEffect(() => {
    document.title = 'Panel Admin Lokal | Portofolio Naufal';
    document.documentElement.lang = 'id';
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchLocalAdminData(controller.signal)
      .then((result) => {
        setData(result.data);
        setTechIcons(result.techIcons);
        setLoadError('');
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setLoadError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const handleRetryLoad = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await fetchLocalAdminData();
      setData(result.data);
      setTechIcons(result.techIcons);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSaveMany = useCallback(async (updates) => {
    if (!Array.isArray(updates) || updates.length === 0) {
      return { ok: true };
    }

    const savedPatch = {};
    const savedKeys = [];

    try {
      for (const item of updates) {
        const key = item?.key;
        const value = item?.value;
        if (!key) continue;

        const response = await fetch(
          `/__local-admin/data/${encodeURIComponent(key)}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ value }),
          }
        );

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          const reason =
            payload?.error ||
            `Server lokal mengembalikan status ${response.status}.`;
          throw new Error(
            `Gagal menyimpan data ${DATA_KEY_LABELS[key] || key} karena ${reason} Periksa kembali isian formulir dan pastikan server pnpm dev masih berjalan, lalu coba simpan ulang.`
          );
        }

        savedPatch[key] = value;
        savedKeys.push(key);
      }

      if (savedKeys.length > 0) {
        setData((prev) => (prev ? { ...prev, ...savedPatch } : prev));
        setStatusBanner({
          type: 'success',
          message: `Perubahan berhasil disimpan ke file ${formatSavedKeys(savedKeys)}.`,
        });
      }

      return { ok: true };
    } catch (err) {
      if (savedKeys.length > 0) {
        setData((prev) => (prev ? { ...prev, ...savedPatch } : prev));
      }

      const message =
        err?.message && err.message !== 'Failed to fetch'
          ? err.message
          : 'Gagal menyimpan perubahan karena koneksi ke server admin lokal terputus. Pastikan pnpm dev berjalan lalu klik simpan lagi.';

      setStatusBanner({
        type: 'error',
        message,
      });

      return { ok: false, error: message };
    }
  }, []);

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % ADMIN_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + ADMIN_TABS.length) % ADMIN_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = ADMIN_TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = ADMIN_TABS[nextIndex];
      setActiveTab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  const activeTabConfig =
    ADMIN_TABS.find((tab) => tab.id === activeTab) || ADMIN_TABS[0];
  const ActiveEditor = activeTabConfig.Component;

  return (
    <div className="h-dvh w-full overflow-y-auto overflow-x-hidden bg-background text-text-main">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-text-main sm:text-2xl">
              Panel Admin Lokal
            </h1>
            <p className="inline-flex max-w-full items-start gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-text-main sm:items-center">
              <ShieldCheck
                size={15}
                className="mt-0.5 shrink-0 text-primary sm:mt-0"
                aria-hidden="true"
              />
              <span>
                Mode Admin Lokal: perubahan disimpan ke file data &amp; gambar proyek
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-text-main transition-colors hover:border-primary/60 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
            >
              <span>Lihat Portofolio</span>
              <ExternalLink size={15} aria-hidden="true" />
            </Link>
            <div className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border bg-surface [&>button]:inline-flex [&>button]:min-h-[44px] [&>button]:min-w-[44px] [&>button]:cursor-pointer [&>button]:items-center [&>button]:justify-center [&>button]:rounded-md [&>button]:focus:outline-none [&>button]:focus:ring-2 [&>button]:focus:ring-primary [&>button]:focus:ring-offset-2 [&>button]:focus:ring-offset-surface">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-5" aria-live="polite">
          {statusBanner && (
            <div
              role={statusBanner.type === 'error' ? 'alert' : 'status'}
              className={clsx(
                'flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium',
                statusBanner.type === 'error'
                  ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              )}
            >
              <div className="flex min-w-0 items-start gap-2.5 pt-1">
                {statusBanner.type === 'error' ? (
                  <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span className="break-words">{statusBanner.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusBanner(null)}
                aria-label="Tutup notifikasi status"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-primary dark:hover:bg-white/10"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-border bg-surface p-6"
          >
            <p className="text-sm font-semibold text-text-main">
              Memuat data portofolio lokal...
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="h-56 animate-pulse rounded-lg bg-background" />
              <div className="h-72 animate-pulse rounded-lg bg-background" />
            </div>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-surface p-6 dark:border-red-800"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-700 dark:text-red-300"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-3">
                <h2 className="text-base font-bold text-text-main">
                  Data Admin Tidak Dapat Dimuat
                </h2>
                <p className="text-sm leading-relaxed text-text-muted">
                  {loadError}
                </p>
                <button
                  type="button"
                  onClick={handleRetryLoad}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface dark:text-slate-950"
                >
                  <RefreshCw size={16} aria-hidden="true" />
                  <span>Muat Ulang Data</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <nav aria-label="Menu penyuntingan data" className="mb-6">
              <div
                role="tablist"
                aria-label="Kategori data portofolio"
                className="flex flex-wrap gap-2 border-b border-border pb-3"
              >
                {ADMIN_TABS.map((tab, index) => {
                  const isSelected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[tab.id] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`admin-tab-${tab.id}`}
                      aria-selected={isSelected}
                      aria-controls={`admin-panel-${tab.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, index)}
                      className={clsx(
                        'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
                        isSelected
                          ? 'border-primary bg-primary text-white dark:text-slate-950'
                          : 'border-border bg-surface text-text-main hover:border-primary/60 hover:text-primary'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </nav>

            <div
              role="tabpanel"
              id={`admin-panel-${activeTabConfig.id}`}
              aria-labelledby={`admin-tab-${activeTabConfig.id}`}
              tabIndex={0}
              className="focus:outline-none"
            >
              <ActiveEditor
                data={data}
                techIcons={techIcons}
                onSaveMany={handleSaveMany}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
