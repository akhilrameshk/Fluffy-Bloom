'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Box, Typography } from '@/components/ui';
import PillButton from '@/components/PillButton';
import ProductCard from '@/components/ProductCard';

const containerSx = {
  width: '100%',
  maxWidth: 1360,
  mx: 'auto',
  px: { xs: 2, sm: 3, md: 4 },
};

const CATEGORY_SUBTITLES: Record<string, string> = {
  bras: 'Comfortable everyday fits',
  panties: 'Premium cotton essentials',
  shapewear: 'Smooth contouring fits',
  sleepwear: 'Soft nightwear & loungewear',
  maternity: 'Gentle nursing support',
  'thermal & more': 'Daily active essentials',
};

const STORE_ZONES = [
  {
    id: 'entrance',
    code: '01',
    title: 'Boutique Entrance',
    subtitle: 'Step past the velvet curtain into Fluffy Bloom',
  },
  {
    id: 'aisles',
    code: '02',
    title: 'Category Aisles',
    subtitle: 'Walk through dedicated racks & collections',
  },
  {
    id: 'featured',
    code: '03',
    title: 'Featured Showcase',
    subtitle: 'Handpicked bestsellers & comfort staples',
  },
  {
    id: 'counter',
    code: '04',
    title: 'Stylist Counter',
    subtitle: 'Instant WhatsApp sizing & Cherthala / Alappuzha visits',
  },
];

function getCategorySubtitle(cat: any) {
  if (cat?.tagline) return cat.tagline;
  if (cat?.description) return cat.description;
  const key = String(cat?.name || '').trim().toLowerCase();
  return CATEGORY_SUBTITLES[key] || 'Comfort & everyday fit';
}

function getCategoryMonogram(name = '') {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'FB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export default function BoutiqueLiveFloor({
  heroBg,
  cleanWa,
  generalWaText,
  cats,
  featuredFour,
  uniqueProducts,
  whatsappRaw,
}: {
  heroBg: string;
  cleanWa: string;
  generalWaText: string;
  cats: any[];
  featuredFour: any[];
  uniqueProducts: any[];
  whatsappRaw?: string;
}) {
  const [enteredStore, setEnteredStore] = useState(false);
  const [currentZone, setCurrentZone] = useState<string>('entrance');
  const [selectedAisleIdx, setSelectedAisleIdx] = useState<number>(0);

  const visibleCategories = useMemo(
    () => (Array.isArray(cats) ? cats.slice(0, 6) : []),
    [cats]
  );

  const activeCategory =
    visibleCategories[selectedAisleIdx] || visibleCategories[0] || null;

  const focusZone = (zoneId: string) => {
    setEnteredStore(true);
    setCurrentZone(zoneId);
    const target = document.getElementById(`zone-${zoneId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeCatId = activeCategory?._id || activeCategory?.id || '';
  const activeCatWaText = encodeURIComponent(
    activeCategory
      ? `Hello Fluffy Bloom! I am browsing ${activeCategory.name} and would like to know available sizes and colors.`
      : 'Hello Fluffy Bloom! I would like to know more about your collections.'
  );

  return (
    <Box
      sx={{
        pb: 10,
        overflowX: 'hidden',
        background:
          'radial-gradient(circle at 50% 0%, rgba(255, 46, 147, 0.09) 0%, transparent 42%)',
      }}
    >
      {/* STICKY BOUTIQUE FLOOR NAVIGATOR (WALK-IN BAR) */}
      <Box
        sx={{
          ...containerSx,
          pt: { xs: 2, md: 2.75 },
          pb: 1.5,
        }}
      >
        <Box
          sx={{
            p: { xs: 1.25, sm: 1.5 },
            borderRadius: 4,
            background:
              'linear-gradient(90deg, rgba(28, 15, 25, 0.96) 0%, rgba(17, 10, 16, 0.98) 100%)',
            border: '1px solid rgba(255, 46, 147, 0.34)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
            gap: 1.25,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                px: 1.25,
                py: 0.45,
                borderRadius: 999,
                bgcolor: enteredStore
                  ? 'rgba(255, 46, 147, 0.24)'
                  : 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 46, 147, 0.5)',
                color: '#ffd6eb',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 1,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {enteredStore ? 'Inside Boutique' : 'Boutique Walk-In'}
            </Box>
            <Typography sx={{ fontSize: 12, color: '#d5c1cb', fontWeight: 600 }}>
              Cherthala &amp; Alappuzha Storefront
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              overflowX: 'auto',
            }}
          >
            {STORE_ZONES.map((z) => {
              const active = currentZone === z.id;
              return (
                <Box
                  key={z.id}
                  component="button"
                  type="button"
                  onClick={() => focusZone(z.id)}
                  sx={{
                    px: 1.35,
                    py: 0.55,
                    borderRadius: 999,
                    cursor: 'pointer',
                    border: active
                      ? '1px solid rgba(255, 46, 147, 0.8)'
                      : '1px solid rgba(255, 255, 255, 0.09)',
                    bgcolor: active
                      ? 'primary.main'
                      : 'rgba(255, 255, 255, 0.03)',
                    color: active ? '#ffffff' : '#d8c5cf',
                    fontSize: 11.5,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: active
                        ? 'primary.main'
                        : 'rgba(255, 46, 147, 0.16)',
                      color: '#ffffff',
                    },
                  }}
                >
                  {z.code} · {z.title}
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* ZONE 01: BOUTIQUE ENTRANCE / FOYER */}
      <Box
        id="zone-entrance"
        component="section"
        sx={{
          ...containerSx,
          pt: { xs: 1.5, md: 2.5 },
          pb: { xs: 3.5, md: 5 },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            borderRadius: { xs: 4, md: 5 },
            overflow: 'hidden',
            background:
              'radial-gradient(circle at 15% 20%, rgba(255, 46, 147, 0.24) 0%, transparent 45%), radial-gradient(circle at 85% 80%, rgba(255, 118, 186, 0.14) 0%, transparent 50%), linear-gradient(135deg, #170c15 0%, #0b060a 58%, #190d17 100%)',
            border:
              currentZone === 'entrance'
                ? '1px solid rgba(255, 46, 147, 0.55)'
                : '1px solid rgba(255, 46, 147, 0.28)',
            boxShadow:
              '0 32px 80px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.12fr 0.88fr' },
            alignItems: 'center',
            gap: { xs: 3.5, lg: 4 },
            p: { xs: 3, sm: 4.5, md: 6 },
            transition: 'border-color 0.25s ease',
          }}
        >
          {/* Left Storefront Welcome */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'center', lg: 'flex-start' },
              textAlign: { xs: 'center', lg: 'left' },
              gap: 2,
            }}
          >
            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: 1.6,
                textTransform: 'uppercase',
                color: '#ff8ec7',
              }}
            >
              01 · Boutique Foyer • Cherthala &amp; Alappuzha
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 32, sm: 44, md: 52 },
                fontWeight: 800,
                lineHeight: 1.06,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
              }}
            >
              <Box component="span" sx={{ color: '#ffffff', display: 'block' }}>
                INNERWEAR
              </Box>
              <Box
                component="span"
                sx={{
                  background: 'linear-gradient(90deg, #ff70ba 0%, #ff2e93 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                LINGERIE{' '}
              </Box>
              <Box component="span" sx={{ color: '#ffffff' }}>
                &amp; MORE
              </Box>
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: 14.5, sm: 16 },
                lineHeight: 1.65,
                maxWidth: 510,
                color: '#dfd0d8',
              }}
            >
              Step inside Fluffy Bloom like walking into our showroom—explore curated innerwear aisles, check featured pieces, and message our team directly on WhatsApp.
            </Typography>

            <Box
              sx={{
                mt: 0.5,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', lg: 'flex-start' },
                gap: 1.5,
              }}
            >
              <Box
                component="button"
                type="button"
                onClick={() => focusZone('aisles')}
                sx={{
                  px: 2.75,
                  py: 1.2,
                  borderRadius: 2,
                  border: 0,
                  cursor: 'pointer',
                  bgcolor: 'primary.main',
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 700,
                  boxShadow: '0 10px 26px rgba(255, 46, 147, 0.35)',
                  transition: 'all 0.22s ease',
                  '&:hover': {
                    filter: 'brightness(1.08)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Step Inside Aisles ↓
              </Box>

              <PillButton href="/products" radius={2}>
                Full Catalog
              </PillButton>
            </Box>
          </Box>

          {/* Right Boutique Showcase Window */}
          <Box
            sx={{
              width: '100%',
              maxWidth: { xs: 460, lg: '100%' },
              mx: 'auto',
            }}
          >
            <Box
              sx={{
                position: 'relative',
                borderRadius: 4,
                p: 1,
                background:
                  'linear-gradient(145deg, rgba(255, 92, 176, 0.45) 0%, rgba(255, 46, 147, 0.12) 55%, rgba(255, 255, 255, 0.12) 100%)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: 3.25,
                  overflow: 'hidden',
                  height: { xs: 310, sm: 370, md: 410 },
                  bgcolor: '#1b1118',
                }}
              >
                <Box
                  component="img"
                  src={heroBg}
                  alt="Fluffy Bloom Boutique Showcase"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 18%',
                    display: 'block',
                  }}
                />
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(14, 9, 13, 0.05) 45%, rgba(12, 7, 11, 0.86) 100%)',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    left: 14,
                    right: 14,
                    bottom: 14,
                    p: 1.75,
                    borderRadius: 2.75,
                    bgcolor: 'rgba(18, 10, 16, 0.78)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        letterSpacing: 1.1,
                        textTransform: 'uppercase',
                        color: 'primary.main',
                      }}
                    >
                      Showroom Window
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: '#ffffff',
                        lineHeight: 1.25,
                      }}
                    >
                      Soft Silk, Cotton &amp; Bridal Essentials
                    </Typography>
                  </Box>
                  <Box
                    component={Link}
                    href="/products"
                    sx={{
                      px: 1.5,
                      py: 0.7,
                      borderRadius: 999,
                      bgcolor: 'primary.main',
                      color: '#ffffff',
                      fontSize: 11,
                      fontWeight: 700,
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Browse All →
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ZONE 02: INTERACTIVE CATEGORY AISLES (WALK THROUGH RACKS) */}
      {visibleCategories.length > 0 && (
        <Box
          id="zone-aisles"
          component="section"
          sx={{ ...containerSx, py: { xs: 3, md: 4.5 } }}
        >
          <Box
            sx={{
              p: { xs: 2.25, sm: 3, md: 3.5 },
              borderRadius: 4,
              background:
                'linear-gradient(180deg, rgba(22, 13, 20, 0.96) 0%, rgba(13, 8, 12, 0.99) 100%)',
              border:
                currentZone === 'aisles'
                  ? '1px solid rgba(255, 46, 147, 0.55)'
                  : '1px solid rgba(255, 46, 147, 0.24)',
              display: 'grid',
              gap: 2.5,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'flex-end' },
                gap: 1.5,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: 1.4,
                    textTransform: 'uppercase',
                    color: 'primary.main',
                    mb: 0.4,
                  }}
                >
                  02 · Store Aisles &amp; Racks
                </Typography>
                <Typography
                  component="h2"
                  sx={{
                    fontSize: { xs: 24, md: 30 },
                    fontWeight: 800,
                    color: '#ffffff',
                    lineHeight: 1.15,
                  }}
                >
                  Shop by Category
                </Typography>
              </Box>

              <Typography sx={{ fontSize: 13, color: '#bfb0b8' }}>
                Select an aisle to highlight or open its collection
              </Typography>
            </Box>

            {/* Aisle Cards Row */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                  lg: 'repeat(6, 1fr)',
                },
                gap: 1.75,
              }}
            >
              {visibleCategories.map((cat: any, idx: number) => {
                const catId = cat?._id || cat?.id || idx;
                const isPicked = idx === selectedAisleIdx;
                const waText = encodeURIComponent(
                  `Hello Fluffy Bloom! I would like to enquire about ${cat.name}.`
                );

                return (
                  <Box
                    key={String(catId)}
                    onClick={() => setSelectedAisleIdx(idx)}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      cursor: 'pointer',
                      background: isPicked
                        ? 'linear-gradient(180deg, rgba(48, 22, 41, 0.98) 0%, rgba(22, 12, 20, 1) 100%)'
                        : 'linear-gradient(180deg, rgba(28, 19, 26, 0.92) 0%, rgba(16, 11, 16, 0.98) 100%)',
                      border: isPicked
                        ? '1px solid rgba(255, 46, 147, 0.75)'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow: isPicked
                        ? '0 14px 32px rgba(255, 46, 147, 0.2)'
                        : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      transition: 'all 0.22s ease',
                      '&:hover': {
                        borderColor: 'rgba(255, 46, 147, 0.6)',
                        transform: 'translateY(-3px)',
                      },
                    }}
                  >
                    <Box
                      component={Link}
                      href={`/products?cat=${cat?._id || cat?.id || ''}`}
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                      sx={{
                        textDecoration: 'none',
                        display: 'grid',
                        gap: 1.1,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 2.25,
                            bgcolor: 'rgba(255, 46, 147, 0.16)',
                            border: '1px solid rgba(255, 46, 147, 0.45)',
                            color: 'primary.main',
                            fontWeight: 800,
                            fontSize: 14,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {getCategoryMonogram(cat.name)}
                        </Box>

                        <Typography
                          component="span"
                          sx={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: isPicked ? '#ff8ec7' : '#cbb8c2',
                          }}
                        >
                          {isPicked ? 'ACTIVE AISLE' : `AISLE 0${idx + 1}`}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography
                          noWrap
                          sx={{
                            fontSize: 14.5,
                            fontWeight: 700,
                            color: '#ffffff',
                          }}
                        >
                          {cat.name}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 11.5,
                            color: '#b8a4ae',
                            mt: 0.35,
                            lineHeight: 1.35,
                          }}
                        >
                          {getCategorySubtitle(cat)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      component="a"
                      href={`https://wa.me/${cleanWa}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                      sx={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'center',
                        px: 1.25,
                        py: 0.7,
                        borderRadius: 999,
                        bgcolor: 'rgba(255, 46, 147, 0.14)',
                        border: '1px solid rgba(255, 46, 147, 0.4)',
                        color: '#ffd6eb',
                        fontSize: 11,
                        fontWeight: 700,
                        textDecoration: 'none',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: '#ffffff',
                        },
                      }}
                    >
                      Enquire on WhatsApp
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {/* Active Aisle Shelf Bar */}
            {activeCategory && (
              <Box
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 3,
                  bgcolor: 'rgba(255, 46, 147, 0.07)',
                  border: '1px solid rgba(255, 46, 147, 0.28)',
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#ff9ed0' }}>
                    CURRENTLY VIEWING AISLE 0{selectedAisleIdx + 1}
                  </Typography>
                  <Typography sx={{ fontSize: 15, fontWeight: 800, color: '#ffffff' }}>
                    {activeCategory.name} — {getCategorySubtitle(activeCategory)}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Box
                    component={Link}
                    href={`/products?cat=${activeCatId}`}
                    sx={{
                      px: 1.75,
                      py: 0.75,
                      borderRadius: 2,
                      bgcolor: 'primary.main',
                      color: '#ffffff',
                      fontSize: 12,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Open {activeCategory.name} →
                  </Box>

                  <Box
                    component="a"
                    href={`https://wa.me/${cleanWa}?text=${activeCatWaText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      px: 1.75,
                      py: 0.75,
                      borderRadius: 2,
                      bgcolor: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      color: '#ffffff',
                      fontSize: 12,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Ask Stylist on WhatsApp
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      )}

      {/* ZONE 03: FEATURED SHOWCASE RACK */}
      {featuredFour.length > 0 && (
        <Box
          id="zone-featured"
          component="section"
          sx={{ ...containerSx, py: { xs: 3, md: 4.5 } }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              mb: 2.5,
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  textTransform: 'uppercase',
                  color: 'primary.main',
                  mb: 0.4,
                }}
              >
                03 · Featured Rack
              </Typography>
              <Typography
                component="h2"
                sx={{
                  fontSize: { xs: 24, md: 30 },
                  fontWeight: 800,
                  color: '#ffffff',
                  lineHeight: 1.15,
                }}
              >
                Featured Collection
              </Typography>
            </Box>

            <Typography
              component={Link}
              href="/products"
              sx={{
                color: 'primary.main',
                fontSize: 14,
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              View All Products →
            </Typography>
          </Box>

          <Box
            sx={{
              p: { xs: 1.5, sm: 2.25 },
              borderRadius: 4,
              bgcolor: 'rgba(255, 255, 255, 0.015)',
              border:
                currentZone === 'featured'
                  ? '1px solid rgba(255, 46, 147, 0.55)'
                  : '1px solid rgba(255, 46, 147, 0.18)',
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 2.5,
            }}
          >
            {featuredFour.map((item: any) => (
              <ProductCard
                key={String(item._id || item.id)}
                p={item}
                wa={whatsappRaw}
                showDescription
                availableProducts={uniqueProducts}
                availableCategories={cats}
              />
            ))}
          </Box>
        </Box>
      )}

      {/* ZONE 04: STYLIST COUNTER & STORE WALK-IN */}
      <Box
        id="zone-counter"
        component="section"
        sx={{ ...containerSx, pt: { xs: 2.5, md: 4 } }}
      >
        <Box
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, rgba(255, 46, 147, 0.18) 0%, rgba(20, 12, 19, 0.96) 55%, rgba(14, 9, 13, 1) 100%)',
            border:
              currentZone === 'counter'
                ? '1px solid rgba(255, 46, 147, 0.65)'
                : '1px solid rgba(255, 46, 147, 0.34)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          <Box sx={{ maxWidth: 640 }}>
            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: 1.4,
                textTransform: 'uppercase',
                color: 'primary.main',
                mb: 0.75,
              }}
            >
              04 · Stylist Counter • Cherthala &amp; Alappuzha
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 22, md: 28 },
                fontWeight: 800,
                color: '#ffffff',
                mb: 1,
                lineHeight: 1.2,
              }}
            >
              Looking for a specific fit, size, or bridal collection?
            </Typography>
            <Typography sx={{ fontSize: 14, color: '#d8c5cf', lineHeight: 1.6 }}>
              Drop by our showrooms in <strong>Cherthala</strong> or{' '}
              <strong>Alappuzha</strong>, or message our team directly on WhatsApp for personalized recommendations.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, flexShrink: 0 }}>
            <PillButton
              href={`https://wa.me/${cleanWa}?text=${generalWaText}`}
              radius={2}
            >
              Message on WhatsApp
            </PillButton>

            <Box
              component={Link}
              href="/contact"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 2.5,
                py: 1.15,
                borderRadius: 2,
                border: '1px solid rgba(255, 255, 255, 0.24)',
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 700,
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'rgba(255, 46, 147, 0.14)',
                },
              }}
            >
              Store Locations
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}