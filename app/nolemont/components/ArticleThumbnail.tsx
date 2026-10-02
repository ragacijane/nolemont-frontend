'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import { Box, CircularProgress, IconButton, Tooltip } from '@mui/material';
import toast from 'react-hot-toast';
import { nolemontApi } from '@/app/nolemont/api';
import { InventoryItem } from '@/app/nolemont/types';
import {
  IMAGE_ACCEPT,
  validateImageFile,
} from '@/app/nolemont/utils/imageUpload';

interface ArticleThumbnailProps {
  item: InventoryItem;
  onChanged: (item: InventoryItem) => void;
  size?: number;
}

/** Thumbnail artikla sa mini uploadom (kamera u uglu) preko nolemontApi. */
export default function ArticleThumbnail({
  item,
  onChanged,
  size = 96,
}: ArticleThumbnailProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(item.imagePath) && !broken;
  const label = item.imagePath ? 'Promeni sliku' : 'Dodaj sliku';

  useEffect(() => setBroken(false), [item.imagePath]);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset omogućava ponovni izbor istog fajla.
    event.target.value = '';
    if (!file) return;
    const validationError = validateImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setUploading(true);
    try {
      onChanged(await nolemontApi.inventory.updateImage(item.id, file));
      toast.success('Slika artikla je ažurirana.');
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : 'Slika nije sačuvana.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box
      aria-busy={uploading}
      sx={{
        position: 'relative',
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 2,
        bgcolor: 'grey.100',
        border: theme => `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
        '& .thumbnail-upload': {
          opacity: 0,
          transition: 'opacity 120ms',
          '@media (hover: none)': { opacity: 1 },
        },
        '&:hover .thumbnail-upload, &:focus-within .thumbnail-upload': {
          opacity: 1,
        },
      }}
    >
      {showImage ? (
        <Box
          component="img"
          src={item.imagePath}
          alt={item.name}
          onError={() => setBroken(true)}
          sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 0.5 }}
        />
      ) : (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'text.disabled',
          }}
        >
          <ImageOutlinedIcon />
        </Box>
      )}
      <Tooltip title={label}>
        <IconButton
          className="thumbnail-upload"
          size="small"
          aria-label={label}
          disabled={uploading}
          onClick={event => {
            event.stopPropagation();
            inputRef.current?.click();
          }}
          sx={{
            position: 'absolute',
            right: 4,
            bottom: 4,
            p: 0.5,
            bgcolor: 'background.paper',
            border: theme => `1px solid ${theme.palette.divider}`,
            boxShadow: 1,
            '&:hover': { bgcolor: 'grey.100' },
          }}
        >
          {item.imagePath ? (
            <PhotoCameraOutlinedIcon sx={{ fontSize: 16 }} />
          ) : (
            <AddAPhotoOutlinedIcon sx={{ fontSize: 16 }} />
          )}
        </IconButton>
      </Tooltip>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={IMAGE_ACCEPT}
        onChange={handleFile}
        onClick={event => event.stopPropagation()}
      />
      {uploading && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(255,255,255,0.7)',
          }}
        >
          <CircularProgress size={24} />
        </Box>
      )}
    </Box>
  );
}
