'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Box, Button, Paper, Typography, WhatsAppIcon } from './ui';
import ProductImage from './ProductImage';
import InquiryModal from './InquiryModal';
import { inr, productPath } from '@/lib/utils';
import type { IProduct } from '@/types';

function resolveCategoryName(p: any, availableCategories: any[] = []): string {
  if (!p) return '';
  if (typeof p.categoryName === 'string' && p.categoryName.trim()) {
    return p.categoryName.trim();
  }
  if (typeof p.categoryTitle === 'string' && p.categoryTitle.trim()) {
    return p.categoryTitle.trim();
  }
  if (typeof p.category === 'object' && p.category) {
    return String(p.category.name || p.category.title || '').trim();
  }
  if (typeof p.category === 'string' && p.category.trim()) {
    const rawCat = p.category.trim();
    const matched = availableCategories.find(
      (c: any) => String(c?._id ?? c?.id ?? '').trim() === rawCat
    );
    if (matched) {
      return String(matched.name || matched.title || '').trim();
    }
    if (!/^[a-f\d]{24}$/i.test(rawCat)) {
      return rawCat;
    }
  }
  return '';
}

function extractProductImages(p: any): string[] {
  const list: string[] = [];
  const seen = new Set<string>();

  const addSrc = (val: unknown) => {
    if (!val) return;
    const src =
      typeof val === 'string'
        ? val.trim()
        : typeof val === 'object'
        ? String((val as any)?.url || (val as any)?.src || '').trim()
        : '';
    if (src && !seen.has(src)) {
      seen.add(src);
      list.push(src);
    }
  };

  if (Array.isArray(p?.images)) {
    for (const img of p.images) addSrc(img);
  }
  if (Array.isArray(p?.gallery)) {
    for (const img of p.gallery) addSrc(img);
  }
  addSrc(p?.image);

  return list;
}

export default function ProductCard({
  p,
  wa,
  showDescription = false,
  availableProducts = [],
  availableCategories = [],
}: {
  p?: IProduct | null;
  wa?: string;
  showDescription?: boolean;
  availableProducts?: any[];
  availableCategories?: any[];
}) {
  const [openModal, setOpenModal] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const images = useMemo(() => extractProductImages(p), [p]);
  const productKey = (p as any)?._id || (p as any)?.id || '';

  useEffect(() => {
    setActiveImgIdx(0);
  }, [productKey, images.length]);

  useEffect(() => {
    if (!isHovered || images.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveImgIdx((prev) => (prev + 1) % images.length);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [isHovered, images.length]);

  if (!p) return null;

  const href = productPath(p);
  const desc =
    typeof (p as any)?.description === 'string' ? (p as any).description.trim() : '';
  const categoryName = resolveCategoryName(p, availableCategories);
  const categoryRef =
    typeof (p as any)?.category === 'object' && (p as any)?.category
      ? (p as any).category
      : categoryName || (p as any)?.category || '';

  const currentImage = images[activeImgIdx] || p.image;

  return (
    <>
      <Paper
        component="article"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setActiveImgIdx(0);
        }}
        sx={{
          p: showDescription ? { xs: 2, sm: 2.5 } : 2,
          width: '100%',
          display: 'grid',
          gap: showDescription ? 1.5 : 1.25,
          borderRadius: 4,
          alignContent: 'start',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          background:
            'linear-gradient(180deg, rgba(24, 16, 22, 0.95) 0%, rgba(15, 10, 14, 0.99) 100%)',
          transition: 'border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease',
          '&:hover': {
            borderColor: 'rgba(255, 46, 147, 0.48)',
            transform: 'translateY(-3px)',
            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.65)',
          },
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <Link href={href} style={{ display: 'block', textDecoration: 'none' }}>
            <ProductImage
              src={currentImage}
              alt={`${p.name || 'Product'}${images.length > 1 ? ` (${activeImgIdx + 1})` : ''}`}
              radius={2.5}
              bg="#f4efe9"
            />
          </Link>

          {images.length > 1 && (
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                bottom: 8,
                transform: 'translateX(-50%)',
                px: 0.9,
                py: 0.4,
                borderRadius: 999,
                bgcolor: 'rgba(15, 10, 14, 0.72)',
                backdropFilter: 'blur(6px)',
                display: 'flex',
                alignItems: 'center',
                gap: 0.55,
              }}
            >
              {images.map((_, idx) => {
                const active = idx === activeImgIdx;
                return (
                  <Box
                    key={idx}
                    component="button"
                    type="button"
                    aria-label={`View image ${idx + 1}`}
                    onClick={(e: React.MouseEvent) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveImgIdx(idx);
                    }}
                    sx={{
                      width: active ? 14 : 6,
                      height: 6,
                      p: 0,
                      border: 0,
                      borderRadius: 999,
                      cursor: 'pointer',
                      bgcolor: active ? 'primary.main' : 'rgba(255, 255, 255, 0.45)',
                      transition: 'all 0.2s ease',
                    }}
                  />
                );
              })}
            </Box>
          )}
        </Box>

        {/* Product Title (Left) + Price (Right) */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 1.5,
            mt: 0.25,
          }}
        >
          <Typography
            component="h3"
            sx={{
              fontSize: showDescription ? { xs: 17, sm: 18.5 } : 15.5,
              fontWeight: 700,
              lineHeight: 1.3,
              minWidth: 0,
              flex: 1,
            }}
          >
            <Link
              href={href}
              style={{
                color: '#f3e8ee',
                textDecoration: 'none',
              }}
            >
              {p.name}
            </Link>
          </Typography>

          <Typography
            sx={{
              fontWeight: 800,
              fontSize: showDescription ? { xs: 20, sm: 22 } : 19,
              color: 'primary.main',
              lineHeight: 1.15,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {inr(p.price)}
          </Typography>
        </Box>

        {showDescription && desc && (
          <Typography
            sx={{
              fontSize: { xs: 13.5, sm: 14 },
              lineHeight: 1.55,
              color: '#cfc0c9',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {desc}
          </Typography>
        )}

        <Button
          type="button"
          variant="contained"
          startIcon={<WhatsAppIcon />}
          size={showDescription ? 'medium' : 'small'}
          fullWidth
          onClick={() => setOpenModal(true)}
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
      </Paper>

      <InquiryModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        whatsappNumber={wa || '9072177570'}
        availableProducts={availableProducts}
        availableCategories={availableCategories}
        product={{
          id: (p as any)?._id || (p as any)?.id,
          name: p.name || 'Boutique Item',
          category: categoryRef,
          categoryName,
          image: currentImage,
          price: p.price,
        }}
      />
    </>
  );
}