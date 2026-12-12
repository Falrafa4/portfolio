const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

/**
 * Decode an image File into a drawable source with natural dimensions.
 * Uses createImageBitmap when available and falls back to HTMLImageElement.
 *
 * @param {File} file
 * @returns {Promise<{ source: ImageBitmap | HTMLImageElement, width: number, height: number, cleanup: () => void }>}
 */
async function decodeImageFile(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => {
          if (typeof bitmap.close === 'function') {
            bitmap.close();
          }
        },
      };
    } catch {
      // Fall through to HTMLImageElement if createImageBitmap fails on a specific file
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(
          new Error(
            'Gagal membaca file gambar karena file rusak atau tidak valid. Pilih file gambar lain lalu coba lagi.'
          )
        );
      element.src = objectUrl;
    });

    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Calculate decoded byte length of a base64 payload.
 *
 * @param {string} base64
 * @returns {number}
 */
function getBase64ByteSize(base64) {
  let padding = 0;
  if (base64.endsWith('==')) {
    padding = 2;
  } else if (base64.endsWith('=')) {
    padding = 1;
  }
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

/**
 * Validate an image file, resize proportionally if wider than maxWidth,
 * and convert it to a WebP base64 data URL using an offscreen canvas.
 *
 * @param {File} file
 * @param {{ maxWidth?: number, quality?: number }} [options]
 * @returns {Promise<{ dataUrl: string, width: number, height: number, originalSize: number, webpSize: number }>}
 */
export async function convertImageToWebp(file, { maxWidth = 1600, quality = 0.85 } = {}) {
  if (!(file instanceof Blob)) {
    throw new Error(
      'File gambar belum dipilih. Pilih file JPG, PNG, WebP, atau GIF terlebih dahulu.'
    );
  }

  const normalizedType = String(file.type || '').toLowerCase();
  if (!ALLOWED_IMAGE_TYPES.has(normalizedType)) {
    const typeLabel = normalizedType || 'tidak dikenal';
    throw new Error(
      `Format file "${typeLabel}" belum didukung. Gunakan gambar berformat JPG, PNG, WebP, atau GIF.`
    );
  }

  const decoded = await decodeImageFile(file);
  try {
    const { source, width, height } = decoded;
    if (!width || !height) {
      throw new Error(
        'Ukuran gambar terbaca nol sehingga tidak dapat diproses. Pilih file gambar lain yang valid.'
      );
    }

    const shouldScale = maxWidth > 0 && width > maxWidth;
    const targetWidth = shouldScale ? maxWidth : width;
    const targetHeight = shouldScale
      ? Math.max(1, Math.round((height * maxWidth) / width))
      : height;

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error(
        'Browser gagal menyiapkan kanvas untuk mengonversi gambar. Muat ulang halaman lalu coba lagi.'
      );
    }

    context.drawImage(source, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL('image/webp', quality);
    const webpPrefix = 'data:image/webp;base64,';
    if (!dataUrl || !dataUrl.startsWith(webpPrefix)) {
      throw new Error(
        'Konversi ke format WebP gagal di browser ini. Gunakan browser Chromium/Firefox terbaru lalu coba lagi.'
      );
    }

    const base64Payload = dataUrl.slice(webpPrefix.length);
    const webpSize = getBase64ByteSize(base64Payload);

    return {
      dataUrl,
      width: targetWidth,
      height: targetHeight,
      originalSize: file.size || 0,
      webpSize,
    };
  } finally {
    decoded.cleanup();
  }
}
