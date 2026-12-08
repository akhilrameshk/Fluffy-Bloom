import { notFound } from 'next/navigation';
import { Box, Typography } from '@/components/ui';
import Section from '@/components/Section';
import Breadcrumb from '@/components/Breadcrumb';
import ProductImage from '@/components/ProductImage';
import ProductRow from '@/components/ProductRow';
import ProductDetailInquiry from '@/components/ProductDetailInquiry';
import JsonLd from '@/components/JsonLd';
import { getCategories, getProduct, getProducts, getSettings } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { breadcrumbSchema, productSchema } from '@/lib/schema';
import { idFromSlug, inr, productPath } from '@/lib/utils';
import type { IProduct } from '@/types';

type Props = { params: { slug: string } };

function extractList(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.products)) return res.products;
  if (Array.isArray(res?.categories)) return res.categories;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function getCategoryId(cat: any): string {
  if (!cat) return '';
  if (typeof cat === 'string') return cat.trim();
  return String(cat?._id ?? cat?.id ?? '').trim();
}

function getCategoryTitle(cat: any): string {
  if (!cat) return '';
  if (typeof cat === 'string') {
    return /^[a-f\d]{24}$/i.test(cat.trim()) ? '' : cat.trim();
  }
  return String(cat?.name ?? cat?.title ?? '').trim();
}

export async function generateMetadata({ params }: Props) {
  const p = await getProduct(idFromSlug(params.slug));
  if (!p) return { title: 'Product not found', robots: { index: false } };

  const catName = getCategoryTitle((p as any)?.category);
  return pageMeta({
    title: `${p.name}${catName ? ` - ${catName}` : ''}`,
    description:
      p.description?.slice(0, 160) ||
      `${p.name} at Fluffy Bloom, ${inr(p.price)}. Enquire on WhatsApp.`,
    path: productPath(p),
    image: p.image,
  });
}

export default async function ProductDetail({ params }: Props) {
  const p = await getProduct(idFromSlug(params.slug));
  if (!p) notFound();

  const catId = getCategoryId((p as any)?.category);
  const prodId = (p as any)?._id ?? (p as any)?.id;

  const [s, rawCats, rawAllProds, related] = await Promise.all([
    getSettings(),
    getCategories().catch(() => []),
    getProducts({}, 0).catch(() => []),
    catId
      ? getProducts({ category: catId, _id: { $ne: prodId } }, 4).catch(() => [])
      : Promise.resolve([]),
  ]);

  const categories = extractList(rawCats);
  const allProducts = extractList(rawAllProds);
  const relatedItems = extractList(related) as IProduct[];

  const matchedCatObj =
    typeof (p as any)?.category === 'object' && (p as any)?.category
      ? (p as any).category
      : categories.find((c: any) => String(c?._id ?? c?.id ?? '').trim() === catId) || null;

  const categoryName =
    getCategoryTitle(matchedCatObj) || getCategoryTitle((p as any)?.category) || '';

  return (
    <>
      <JsonLd data={productSchema(p)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Products', path: '/products' },
          { name: p.name, path: productPath(p) },
        ])}
      />
      <Section>
        <Box sx={{ mb: 3.5 }}>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Products', href: '/products' },
              { label: p.name },
            ]}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 6, flexDirection: { xs: 'column', md: 'row' } }}>
          <Box sx={{ flex: 1.1 }}>
            <ProductImage
              src={p.image}
              alt={p.name}
              w={1000}
              radius={4}
              priority
              bg="#f4efe9"
            />
          </Box>
          <Box sx={{ flex: 1, display: 'grid', gap: 2.5, alignContent: 'start' }}>
            {categoryName && (
              <Typography
                sx={{
                  letterSpacing: 2,
                  fontSize: 13,
                  color: 'primary.main',
                  fontWeight: 600,
                }}
              >
                {categoryName}
              </Typography>
            )}
            <Typography
              component="h1"
              sx={{ fontSize: { xs: 30, md: 40 }, fontWeight: 700, lineHeight: 1.15 }}
            >
              {p.name}
            </Typography>
            <Typography sx={{ fontSize: 28, fontWeight: 700, color: 'primary.main' }}>
              {inr(p.price)}
            </Typography>
            <Typography sx={{ color: '#cfcfcf', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
              {p.description}
            </Typography>
            <ProductDetailInquiry
              id={prodId}
              name={p.name}
              category={matchedCatObj || (p as any)?.category}
              categoryName={categoryName}
              image={p.image}
              price={p.price}
              wa={s?.whatsapp}
              availableProducts={allProducts}
              availableCategories={categories}
            />
          </Box>
        </Box>
      </Section>
      {relatedItems.length > 0 && categoryName && (
        <ProductRow
          title={`More from ${categoryName}`}
          href={catId ? `/products?cat=${catId}` : '/products'}
          items={relatedItems}
          wa={s?.whatsapp || ''}
        />
      )}
    </>
  );
}