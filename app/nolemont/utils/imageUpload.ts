export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',');
export const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024;
// Slike se čuvaju u localStorage mock skladištu, zato se smanjuju pre upisa.
const MAX_IMAGE_DIMENSION = 640;

export const validateImageFile = (file: {
  type: string;
  size: number;
}): string | null => {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Dozvoljeni formati slike su JPG, PNG i WebP.';
  }
  if (file.size > MAX_IMAGE_FILE_SIZE) {
    return 'Slika je prevelika. Maksimalna veličina je 5 MB.';
  }
  return null;
};

/** Smanjuje sliku na thumbnail-friendly dimenziju i vraća data URL. */
export const fileToStoredImage = async (file: File): Promise<string> => {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Obrada slike nije dostupna.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // WebP zadržava providnost; Safari ne enkoduje WebP pa pada na PNG.
    const webp = canvas.toDataURL('image/webp', 0.85);
    return webp.startsWith('data:image/webp')
      ? webp
      : canvas.toDataURL('image/png');
  } finally {
    bitmap.close();
  }
};
