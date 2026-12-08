'use client';

import { useEffect, useState } from 'react';
import { Button, WhatsAppIcon } from './ui';
import InquiryModal from './InquiryModal';

function extractArray(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.categories)) return payload.categories;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.categories)) return payload.data.categories;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  return [];
}

export default function ProductDetailInquiry({
  id,
  name,
  category,
  categoryName,
  image,
  price,
  wa,
  availableProducts = [],
  availableCategories = [],
}: {
  id?: string;
  name: string;
  category?: any;
  categoryName?: string;
  image?: string;
  price?: number | string;
  wa?: string;
  availableProducts?: any[];
  availableCategories?: any[];
}) {
  const [open, setOpen] = useState(false);
  const [fetchedProducts, setFetchedProducts] = useState<any[]>([]);
  const [fetchedCategories, setFetchedCategories] = useState<any[]>([]);

  useEffect(() => {
    if (!open) return;

    const hasPassedProducts = Array.isArray(availableProducts) && availableProducts.length > 0;
    const hasPassedCategories =
      Array.isArray(availableCategories) && availableCategories.length > 0;

    if (hasPassedProducts && hasPassedCategories) return;

    let active = true;

    async function loadCatalog() {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          !hasPassedCategories
            ? fetch('/api/categories', { cache: 'no-store' }).catch(() => null)
            : Promise.resolve(null),
          !hasPassedProducts
            ? fetch('/api/products?limit=200', { cache: 'no-store' }).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (!active) return;

        if (catsRes && catsRes.ok) {
          const catsJson = await catsRes.json().catch(() => null);
          const list = extractArray(catsJson);
          if (list.length > 0) setFetchedCategories(list);
        }

        if (prodsRes && prodsRes.ok) {
          const prodsJson = await prodsRes.json().catch(() => null);
          const list = extractArray(prodsJson);
          if (list.length > 0) setFetchedProducts(list);
        }
      } catch {
        // ignore fetch errors; InquiryModal will still work with whatever is available
      }
    }

    loadCatalog();

    return () => {
      active = false;
    };
  }, [open, availableProducts, availableCategories]);

  const resolvedCategoryName =
    categoryName ||
    (typeof category === 'object' ? category?.name || category?.title || '' : '');

  const finalProducts =
    Array.isArray(availableProducts) && availableProducts.length > 0
      ? availableProducts
      : fetchedProducts;

  const finalCategories =
    Array.isArray(availableCategories) && availableCategories.length > 0
      ? availableCategories
      : fetchedCategories;

  return (
    <>
      <Button
        type="button"
        variant="contained"
        startIcon={<WhatsAppIcon />}
        size="large"
        onClick={() => setOpen(true)}
        sx={{
          borderRadius: 2.5,
          fontWeight: 700,
          textTransform: 'none',
          bgcolor: 'primary.main',
          color: '#ffffff',
          boxShadow: '0 8px 22px rgba(255, 46, 147, 0.28)',
          '&:hover': {
            bgcolor: 'primary.main',
            filter: 'brightness(1.08)',
          },
        }}
      >
        Enquire via WhatsApp
      </Button>

      <InquiryModal
        open={open}
        onClose={() => setOpen(false)}
        whatsappNumber={wa || '9072177570'}
        availableProducts={finalProducts}
        availableCategories={finalCategories}
        product={{
          id,
          name,
          category,
          categoryName: resolvedCategoryName,
          image,
          price,
        }}
      />
    </>
  );
}