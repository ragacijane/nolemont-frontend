import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { DeliveryNote } from '@/app/nolemont/types';
import { downloadDeliveryNoteExcel } from '@/app/nolemont/utils/deliveryNoteExcel';
import { downloadDeliveryNotePdf } from '@/app/nolemont/utils/deliveryNotePdf';

export type DeliveryNoteFormat = 'pdf' | 'excel';

/** Downloads a delivery note as PDF or Excel and tells which one is being prepared. */
export const useDeliveryNoteDownload = () => {
  const { t } = useTranslation();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const download = useCallback(
    async (note: DeliveryNote, format: DeliveryNoteFormat) => {
      setDownloadingId(note.id);
      try {
        await (format === 'pdf'
          ? downloadDeliveryNotePdf(note, t)
          : downloadDeliveryNoteExcel(note, t));
      } catch (error) {
        console.error(error);
        toast.error(t('delivery_notes.download_failed'));
      } finally {
        setDownloadingId(null);
      }
    },
    [t]
  );

  return { download, downloadingId };
};
