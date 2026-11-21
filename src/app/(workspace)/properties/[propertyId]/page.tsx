import PropertyDetailPage from "@/components/admin/property-detail-page";

interface PropertyDetailsRouteProps {
  readonly params: Promise<{ propertyId: string }>;
}

export default async function PropertyDetailsRoute({ params }: PropertyDetailsRouteProps) {
  const { propertyId } = await params;
  return <PropertyDetailPage propertyId={propertyId} />;
}
