import ArticleDetailsView from '@/app/nolemont/view/ArticleDetailsView';

export default function EditToolPage({ params }: { params: { id: string } }) {
  return <ArticleDetailsView itemId={decodeURIComponent(params.id)} />;
}
