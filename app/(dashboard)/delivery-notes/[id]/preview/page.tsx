import DeliveryNotePreviewView from '@/app/nolemont/view/DeliveryNotePreviewView';

export default function DeliveryNotePreviewPage({
  params,
}: {
  params: { id: string };
}) {
  return <DeliveryNotePreviewView noteId={params.id} />;
}
