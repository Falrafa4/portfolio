import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { convertImageToWebp } from '../imageToWebp';

const INPUT_BASE_CLASS =
  'w-full min-h-[44px] rounded-md border bg-surface px-3 py-2 text-sm text-text-main placeholder:text-text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface disabled:cursor-not-allowed disabled:bg-background disabled:opacity-60';

function getInputBorderClass(hasError) {
  return hasError
    ? 'border-red-600 dark:border-red-400'
    : 'border-border hover:border-text-muted/60';
}

function FieldMeta({ hintId, errorId, hint, error }) {
  return (
    <>
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700 dark:text-red-300"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </>
  );
}

/**
 * Single-line text or standard HTML input field with accessible label, hint, and error.
 *
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string | number} [props.value]
 * @param {(value: string) => void} props.onChange
 * @param {string} [props.type]
 * @param {string} [props.placeholder]
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 * @param {boolean} [props.disabled]
 */
export function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
  error,
  required = false,
  disabled = false,
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-text-main"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-700 dark:text-red-300" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={clsx(INPUT_BASE_CLASS, getInputBorderClass(Boolean(error)))}
      />
      <FieldMeta hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  );
}

/**
 * Multi-line textarea field with accessible label, hint, and error.
 *
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string} [props.value]
 * @param {(value: string) => void} props.onChange
 * @param {number} [props.rows]
 * @param {string} [props.placeholder]
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 */
export function TextAreaField({
  id,
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
  hint,
  error,
  required = false,
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-text-main"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-700 dark:text-red-300" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        required={required}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={clsx(
          INPUT_BASE_CLASS,
          'min-h-[96px] resize-y leading-relaxed',
          getInputBorderClass(Boolean(error))
        )}
      />
      <FieldMeta hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  );
}

/**
 * Native select field styled to match AdminUi tokens.
 *
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string} [props.value]
 * @param {(value: string) => void} props.onChange
 * @param {Array<{ value: string, label: string }>} [props.options]
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 */
export function SelectField({
  id,
  label,
  value,
  onChange,
  options = [],
  hint,
  error,
  required = false,
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-text-main"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-700 dark:text-red-300" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        required={required}
        aria-required={required ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={clsx(INPUT_BASE_CLASS, getInputBorderClass(Boolean(error)))}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <FieldMeta hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  );
}

/**
 * Accessible checkbox toggle with minimum 44px touch target and optional hint.
 *
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {boolean} [props.checked]
 * @param {(checked: boolean) => void} props.onChange
 * @param {string} [props.hint]
 */
export function CheckboxField({ id, label, checked = false, onChange, hint }) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md border border-border bg-surface px-3 py-2 transition-colors hover:border-text-muted/60"
      >
        <input
          id={id}
          type="checkbox"
          checked={Boolean(checked)}
          onChange={(e) => onChange?.(e.target.checked)}
          aria-describedby={hintId}
          className="h-5 w-5 shrink-0 rounded border-border accent-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
        />
        <span className="text-sm font-medium text-text-main">{label}</span>
      </label>
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/**
 * Editable ordered list of string tags or bullet items (add, remove, reorder).
 *
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string[]} [props.items]
 * @param {(items: string[]) => void} props.onChange
 * @param {string} [props.placeholder]
 * @param {string} [props.addLabel]
 * @param {string} [props.emptyText]
 * @param {string} [props.hint]
 * @param {string} [props.error]
 */
export function TagListEditor({
  id,
  label,
  items = [],
  onChange,
  placeholder = 'Tulis item baru',
  addLabel = 'Tambah Item',
  emptyText = 'Belum ada item.',
  hint,
  error,
}) {
  const [draft, setDraft] = useState('');
  const [localError, setLocalError] = useState('');
  const safeItems = Array.isArray(items) ? items : [];
  const hintId = hint ? `${id}-hint` : undefined;
  const effectiveError = error || localError;
  const errorId = effectiveError ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setLocalError(
        'Teks item masih kosong. Ketik isi item terlebih dahulu sebelum menekan tombol tambah.'
      );
      return;
    }
    setLocalError('');
    onChange?.([...safeItems, trimmed]);
    setDraft('');
  };

  const handleRemove = (index) => {
    onChange?.(safeItems.filter((_, idx) => idx !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= safeItems.length) return;
    const next = [...safeItems];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onChange?.(next);
  };

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-text-main"
      >
        {label}
      </label>

      <div className="flex flex-wrap items-stretch gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (localError) setLocalError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          aria-invalid={effectiveError ? 'true' : undefined}
          aria-describedby={describedBy}
          className={clsx(
            INPUT_BASE_CLASS,
            'min-w-[180px] flex-1',
            getInputBorderClass(Boolean(effectiveError))
          )}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface dark:text-slate-950"
        >
          <Plus size={16} aria-hidden="true" />
          <span>{addLabel}</span>
        </button>
      </div>

      <FieldMeta
        hintId={hintId}
        errorId={errorId}
        hint={hint}
        error={effectiveError}
      />

      {safeItems.length === 0 ? (
        <p className="mt-2 rounded-md border border-dashed border-border bg-background/60 px-3 py-2.5 text-xs text-text-muted">
          {emptyText}
        </p>
      ) : (
        <ul className="mt-2.5 space-y-2" aria-label={`Daftar ${label}`}>
          {safeItems.map((item, index) => (
            <li
              key={`${index}-${item}`}
              className="flex items-center gap-2 rounded-md border border-border bg-background/60 px-3 py-1.5"
            >
              <span className="min-w-0 flex-1 break-words text-sm text-text-main">
                {item}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(index, -1)}
                  disabled={index === 0}
                  aria-label={`Naikkan urutan ${item}`}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-transparent text-text-muted transition-colors hover:border-border hover:bg-surface hover:text-text-main focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(index, 1)}
                  disabled={index === safeItems.length - 1}
                  aria-label={`Turunkan urutan ${item}`}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-transparent text-text-muted transition-colors hover:border-border hover:bg-surface hover:text-text-main focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  aria-label={`Hapus ${item}`}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-transparent text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-surface dark:text-red-300 dark:hover:border-red-800 dark:hover:bg-red-950/50"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatKilobytes(bytes) {
  const kb = Math.max(0.1, bytes / 1024);
  return kb >= 100 ? `${Math.round(kb)} KB` : `${kb.toFixed(1)} KB`;
}

/**
 * Image uploader that converts selected images to WebP in-browser and uploads them
 * to the local Vite admin endpoint.
 *
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string} [props.currentPath]
 * @param {'projects' | 'certificates' | 'achievements' | 'profile'} props.folder
 * @param {string} [props.suggestedName]
 * @param {(path: string) => void} props.onUploaded
 * @param {string} [props.hint]
 * @param {string} [props.error]
 */
export function ImageUploader({
  id,
  label,
  currentPath,
  folder,
  suggestedName,
  onUploaded,
  hint,
  error,
}) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadInfo, setUploadInfo] = useState(null);
  const [failedSrc, setFailedSrc] = useState('');

  const hintId = hint ? `${id}-hint` : undefined;
  const combinedError = error || uploadError;
  const errorId = combinedError ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const previewSrc = currentPath
    ? uploadInfo?.path === currentPath && uploadInfo?.cacheBust
      ? `${currentPath}?t=${uploadInfo.cacheBust}`
      : currentPath
    : '';
  const previewFailed = Boolean(previewSrc) && failedSrc === previewSrc;

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsUploading(true);
    setUploadError('');

    try {
      const converted = await convertImageToWebp(file);
      const fallbackName = file.name.replace(/\.[^.]+$/, '') || 'gambar';
      const filename = (suggestedName || fallbackName).trim() || 'gambar';

      const response = await fetch('/__local-admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folder,
          filename,
          dataUrl: converted.dataUrl,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.path) {
        throw new Error(
          payload?.error ||
            'Gambar gagal disimpan ke folder proyek. Pastikan server pengembangan Vite berjalan lalu coba unggah ulang.'
        );
      }

      setUploadInfo({
        path: payload.path,
        originalKb: formatKilobytes(converted.originalSize),
        webpKb: formatKilobytes(converted.webpSize),
        width: converted.width,
        height: converted.height,
        cacheBust: Date.now(),
      });
      setFailedSrc('');
      onUploaded?.(payload.path);
    } catch (err) {
      setUploadError(
        err?.message ||
          'Gagal memproses atau mengunggah gambar. Pilih file JPG, PNG, WebP, atau GIF yang valid lalu coba lagi.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-text-main"
      >
        {label}
      </label>

      <div className="rounded-lg border border-border bg-background/60 p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface">
            {previewSrc && !previewFailed ? (
              <img
                src={previewSrc}
                alt={`Pratinjau ${label}`}
                onError={() => setFailedSrc(previewSrc)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="px-2 text-center text-xs text-text-muted">
                Belum ada pratinjau
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <input
              ref={fileInputRef}
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              aria-describedby={describedBy}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-text-main transition-colors hover:border-primary/60 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ImagePlus size={16} aria-hidden="true" />
              <span>
                {isUploading
                  ? 'Mengonversi ke WebP dan mengunggah...'
                  : currentPath
                    ? 'Ganti Gambar (Konversi ke WebP)'
                    : 'Pilih Gambar (Konversi ke WebP)'}
              </span>
            </button>

            <p className="break-all font-mono text-xs text-text-muted">
              {currentPath ? `Path aktif: ${currentPath}` : 'Belum ada path gambar.'}
            </p>
          </div>
        </div>

        {uploadInfo && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 flex items-start gap-2 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          >
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Konversi selesai: {uploadInfo.originalKb} menjadi {uploadInfo.webpKb} (WebP,{' '}
              {uploadInfo.width} x {uploadInfo.height} px).
            </span>
          </p>
        )}
      </div>

      <FieldMeta
        hintId={hintId}
        errorId={errorId}
        hint={hint}
        error={combinedError}
      />
    </div>
  );
}

/**
 * Accessible confirmation modal dialog with Escape close, focus trap, and focus restoration.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {string} props.title
 * @param {string} props.message
 * @param {string} [props.confirmLabel]
 * @param {string} [props.cancelLabel]
 * @param {() => void} props.onConfirm
 * @param {() => void} props.onCancel
 */
export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const messageId = useId();
  const cancelButtonRef = useRef(null);
  const confirmButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current?.();
        return;
      }

      if (event.key === 'Tab') {
        const focusables = [cancelButtonRef.current, confirmButtonRef.current].filter(
          Boolean
        );
        if (focusables.length === 0) return;

        const currentIndex = focusables.indexOf(document.activeElement);
        event.preventDefault();
        if (event.shiftKey) {
          const prevIndex = currentIndex <= 0 ? focusables.length - 1 : currentIndex - 1;
          focusables[prevIndex].focus();
        } else {
          const nextIndex = currentIndex === focusables.length - 1 ? 0 : currentIndex + 1;
          focusables[nextIndex].focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onCancel?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-xl"
      >
        <h2 id={titleId} className="text-lg font-bold text-text-main">
          {title}
        </h2>
        <p id={messageId} className="mt-2 text-sm leading-relaxed text-text-muted">
          {message}
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-text-main transition-colors hover:bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmButtonRef}
            type="button"
            onClick={onConfirm}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border border-red-700 bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface dark:border-red-600 dark:bg-red-600 dark:hover:bg-red-500"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Responsive 2-pane editor layout: searchable item list on the left/top and
 * 1-column form area on the right/bottom.
 *
 * @param {object} props
 * @param {Array<{ id: string }>} [props.items]
 * @param {string | null} [props.selectedId]
 * @param {(id: string) => void} props.onSelect
 * @param {() => void} [props.onAdd]
 * @param {string} [props.addLabel]
 * @param {string} [props.searchQuery]
 * @param {(value: string) => void} [props.onSearchChange]
 * @param {string} [props.searchPlaceholder]
 * @param {string} [props.emptyTitle]
 * @param {string} [props.emptyMessage]
 * @param {(item: any, isSelected: boolean) => import('react').ReactNode} props.renderListItem
 * @param {import('react').ReactNode} props.children
 */
export function EditorLayout({
  items = [],
  selectedId,
  onSelect,
  onAdd,
  addLabel = 'Tambah Item',
  searchQuery = '',
  onSearchChange,
  searchPlaceholder = 'Cari item...',
  emptyTitle = 'Belum ada data',
  emptyMessage = 'Tambahkan item baru atau ubah kata kunci pencarian.',
  renderListItem,
  children,
}) {
  const safeItems = Array.isArray(items) ? items : [];
  const searchInputId = useId();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
      <aside
        aria-label="Daftar item"
        className="min-w-0 rounded-xl border border-border bg-surface p-3 sm:p-4"
      >
        <div className="space-y-3">
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface dark:text-slate-950"
            >
              <Plus size={16} aria-hidden="true" />
              <span>{addLabel}</span>
            </button>
          )}

          {typeof onSearchChange === 'function' && (
            <div className="relative">
              <label htmlFor={searchInputId} className="sr-only">
                {searchPlaceholder}
              </label>
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                id={searchInputId}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className={clsx(
                  INPUT_BASE_CLASS,
                  'pl-9 pr-11',
                  getInputBorderClass(false)
                )}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-0 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-text-muted hover:text-text-main focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-3 max-h-[280px] space-y-1.5 overflow-y-auto pr-0.5 lg:max-h-[calc(100dvh-290px)]">
          {safeItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-background/60 px-3 py-5 text-center">
              <p className="text-sm font-semibold text-text-main">{emptyTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-text-muted">
                {emptyMessage}
              </p>
              {searchQuery && typeof onSearchChange === 'function' ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-3 py-2 text-xs font-semibold text-text-main hover:border-primary/60 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  Reset Pencarian
                </button>
              ) : null}
            </div>
          ) : (
            safeItems.map((item, index) => {
              const itemId = item?.id ?? String(index);
              const isSelected = itemId === selectedId;

              return (
                <button
                  key={itemId}
                  type="button"
                  onClick={() => onSelect?.(itemId)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={clsx(
                    'min-h-[44px] w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-surface',
                    isSelected
                      ? 'border-primary bg-primary/10 text-text-main'
                      : 'border-border bg-background/40 text-text-main hover:border-primary/50 hover:bg-background'
                  )}
                >
                  {renderListItem ? renderListItem(item, isSelected) : itemId}
                </button>
              );
            })
          )}
        </div>
      </aside>

      <section
        aria-label="Formulir penyuntingan"
        className="min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-6"
      >
        {children || (
          <div className="py-10 text-center">
            <h2 className="text-base font-bold text-text-main">{emptyTitle}</h2>
            <p className="mt-1.5 text-sm text-text-muted">{emptyMessage}</p>
            {onAdd && (
              <button
                type="button"
                onClick={onAdd}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface dark:text-slate-950"
              >
                <Plus size={16} aria-hidden="true" />
                <span>{addLabel}</span>
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
