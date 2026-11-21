import OwnerDetailPage from "@/components/admin/owner-detail-page";

interface OwnerDetailsRouteProps {
  readonly params: Promise<{ ownerId: string }>;
}

export default async function OwnerDetailsRoute({ params }: OwnerDetailsRouteProps) {
  const { ownerId } = await params;
  return <OwnerDetailPage ownerId={ownerId} />;
}
