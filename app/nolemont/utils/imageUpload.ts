import i18n from '@/i18n';

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',');
export const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024;

export const validateImageFile = (file: {
  type: string;
  size: number;
}): string | null => {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return i18n.t('errors.image_type');
  }
  if (file.size > MAX_IMAGE_FILE_SIZE) {
    return i18n.t('errors.image_size');
  }
  return null;
};
