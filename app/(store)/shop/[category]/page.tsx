import { ShopView } from '@/components/ShopView';
export default async function Category({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <ShopView categorySlug={category} />;
}
