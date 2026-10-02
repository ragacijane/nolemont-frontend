import ToolFormView from '@/app/nolemont/view/ToolFormView';

export default function EditToolPage({ params }: { params: { id: string } }) {
  return <ToolFormView mode="edit" itemId={decodeURIComponent(params.id)} />;
}
