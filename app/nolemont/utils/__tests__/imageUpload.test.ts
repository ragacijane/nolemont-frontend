import {
  MAX_IMAGE_FILE_SIZE,
  validateImageFile,
} from '@/app/nolemont/utils/imageUpload';

describe('validateImageFile', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s', type => {
    expect(validateImageFile({ type, size: 1024 })).toBeNull();
  });

  it('rejects unsupported formats', () => {
    expect(validateImageFile({ type: 'image/gif', size: 1024 })).toContain(
      'JPG, PNG i WebP'
    );
    expect(validateImageFile({ type: 'application/pdf', size: 1 })).not.toBe(
      null
    );
  });

  it('rejects files above the size limit', () => {
    expect(
      validateImageFile({ type: 'image/png', size: MAX_IMAGE_FILE_SIZE + 1 })
    ).toContain('5 MB');
    expect(
      validateImageFile({ type: 'image/png', size: MAX_IMAGE_FILE_SIZE })
    ).toBeNull();
  });
});
