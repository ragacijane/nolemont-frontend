import LocationDetailsView from '@/app/nolemont/view/LocationDetailsView';

export default function LocationDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  return <LocationDetailsView locationId={decodeURIComponent(params.id)} />;
}
