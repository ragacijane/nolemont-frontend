import DeliveryNoteDetailsView from '@/app/nolemont/view/DeliveryNoteDetailsView';

export default function DeliveryNotePage({
  params,
}: {
  params: { id: string };
}) {
  return <DeliveryNoteDetailsView noteId={params.id} />;
}
