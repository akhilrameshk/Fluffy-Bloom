import BoutiqueLiveFloor from '@/components/BoutiqueLiveFloor';
import { getCategories, getProducts, getSettings } from '@/lib/data';
import { pageMeta } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const HERO_FALLBACK = '/hero-banner.png';

function extractList(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.products)) return res.products;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export async function generateMetadata() {
  const s = await getSettings().catch(() => ({} as any));
  return pageMeta({
    title: s?.metaTitle || 'Fluffy Bloom',
    description: s?.metaDescription || '',
    keywords: s?.keywords,
    path: '/',
    absoluteTitle: true,
  });
}

export default async function Home() {
  const [s, rawCats, rawProds] = await Promise.all([
    getSettings().catch(() => ({} as any)),
    getCategories().catch(() => []),
    getProducts({}, 0).catch(() => []),
  ]);

  const cats = extractList(rawCats);
  const allProducts = extractList(rawProds);

  const seenIds = new Set<string>();
  const uniqueProducts = allProducts.filter((item: any) => {
    const id = String(item?._id || item?.id || '').trim();
    const title = String(item?.name || item?.title || '').trim();
    if (!id || !title || seenIds.has(id)) return false;
    seenIds.add(id);
    return true;
  });

  const featuredFour = uniqueProducts.slice(0, 4);
  const cleanWa = String(s?.whatsapp || '9746636555').replace(/\D/g, '');
  const generalWaText = encodeURIComponent(
    'Hello Fluffy Bloom! I would like to know more about your collections and store availability.'
  );

  return (
    <BoutiqueLiveFloor
      heroBg={HERO_FALLBACK}
      cleanWa={cleanWa}
      generalWaText={generalWaText}
      cats={cats}
      featuredFour={featuredFour}
      uniqueProducts={uniqueProducts}
      whatsappRaw={s?.whatsapp}
    />
  );
}