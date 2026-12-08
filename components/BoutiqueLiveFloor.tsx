'use client';

import React, { useEffect, useState } from 'react';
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

const BOUTIQUE_STOPS = [
  { id: 'foyer', step: '01', label: 'Boutique Foyer' },
  { id: 'aisles', step: '02', label: 'Category Aisles' },
  { id: 'featured-rack', step: '03', label: 'Featured Rack' },
  { id: 'stylist-counter', step: '04', label: 'Stylist Counter' },
];

const LIVE_PULSE_MESSAGES = [
  'Cherthala & Alappuzha Boutiques Open • Personal Fit Assistance Available',
  'New Arrivals Live • Breathable Cotton, Seamless & Bridal Essentials',
  'Instant WhatsApp Concierge • Check Sizes, Colors & Multi-Item Bills',
];

const BRAND_HIGHLIGHTS = [
  {
    badge: '01',
    title: 'Curated Comfort & Fit',
    desc: 'Breathable cottons, seamless silhouettes, and supportive everyday styles.',
  },
  {
    badge: '02',
    title: 'Cherthala & Alappuzha',
    desc: 'Visit our showrooms for personalized fit assistance and exclusive collections.',
  },
  {
    badge: '03',
    title: 'Instant WhatsApp Concierge',
    desc: 'Check size availability, colors, and new arrivals directly on WhatsApp.',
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
  const [activeStop, setActiveStop] = useState<string>('foyer');
  const [pulseIdx, setPulseIdx] = useState<number>(0);
  const [activeAisleKey, setActiveAisleKey] = useState<string | number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPulseIdx((prev) => (prev + 1) % LIVE_PULSE_MESSAGES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const ids = BOUTIQUE_STOPS.map((s) => s.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveStop(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleJumpToZone = (id: string) => {
    setActiveStop(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Box
      sx={{
        pb: 10,
        overflowX: 'hidden',
        '@keyframes pulseGlow': {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.45, transform: 'scale(1.25)' },
        },
        '@keyframes floatSlow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      }}
    >
      {/* LIVE WALK-IN BOUTIQUE DIRECTORY & STORE PULSE BAR */}
      <Box
        component="nav"
        aria-label="Boutique Walk-In Guide"
        sx={{
          ...containerSx,
          pt: { xs: 2, md: 3 },
        }}
      >
        <Box
          sx={{
            px: { xs: 1.5, sm: 2.25 },
            py: 1.1,
            borderRadius: { xs: 3, md: 999 },
            bgcolor: 'rgba(24, 15, 22, 0.92)',
            border: '1px solid rgba(255, 46, 147, 0.3)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            alignItems: { xs: 'stretch', lg: 'center' },
            justifyContent: 'space-between',
            gap: 1.25,
          }}
        >
          {/* Left: Live Store Pulse */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.1,
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                bgcolor: '#ff2e93',
                boxShadow: '0 0 12px rgba(255, 46, 147, 0.95)',
                animation: 'pulseGlow 1.8s infinite ease-in-out',
                flexShrink: 0,
              }}
            />
            <Typography
              noWrap
              sx={{
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: 0.4,
                color: '#ffd4ea',
              }}
            >
              {LIVE_PULSE_MESSAGES[pulseIdx]}
            </Typography>
          </Box>

          {/* Right: Walk-In Zones */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.85,
              overflowX: 'auto',
              pb: { xs: 0.25, lg: 0 },
            }}
          >
            {BOUTIQUE_STOPS.map((stop) => {
              const isCurrent = activeStop === stop.id;
              return (
                <Box
                  key={stop.step}
                  component="button"
                  type="button"
                  onClick={() => handleJumpToZone(stop.id)}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.65,
                    px: 1.25,
                    py: 0.5,
                    borderRadius: 999,
                    cursor: 'pointer',
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: isCurrent ? '#ffffff' : '#d8c5cf',
                    bgcolor: isCurrent
                      ? 'rgba(255, 46, 147, 0.26)'
                      : 'rgba(255, 255, 255, 0.03)',
                    border: isCurrent
                      ? '1px solid rgba(255, 46, 147, 0.7)'
                      : '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: isCurrent
                      ? '0 0 16px rgba(255, 46, 147, 0.28)'
                      : 'none',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.22s ease',
                    '&:hover': {
                      color: '#ffffff',
                      borderColor: 'rgba(255, 46, 147, 0.65)',
                      bgcolor: 'rgba(255, 46, 147, 0.18)',
                    },
                  }}
                >
                  <Box component="span" sx={{ color: 'primary.main', fontWeight: 800 }}>
                    {stop.step}
                  </Box>
                  <Box component="span">{stop.label}</Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* 01 • BOUTIQUE ENTRANCE / FOYER HERO SECTION */}
      <Box
        id="foyer"
        component="section"
        sx={{
          ...containerSx,
          pt: { xs: 2, md: 3 },
          pb: { xs: 3, md: 4.5 },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            borderRadius: { xs: 4, md: 5 },
            overflow: 'hidden',
            background:
              'radial-gradient(circle at 12% 18%, rgba(255, 46, 147, 0.24) 0%, transparent 45%), radial-gradient(circle at 88% 82%, rgba(255, 118, 186, 0.16) 0%, transparent 48%), linear-gradient(135deg, #170c15 0%, #0b060a 55%, #190d17 100%)',
            border: '1px solid rgba(255, 46, 147, 0.36)',
            boxShadow:
              '0 32px 80px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.12fr 0.88fr' },
            alignItems: 'center',
            gap: { xs: 3.5, lg: 4 },
            p: { xs: 3, sm: 4.5, md: 6, lg: 6.5 },
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: -90,
              right: '36%',
              width: 260,
              height: 260,
              borderRadius: '50%',
              background: 'rgba(255, 46, 147, 0.16)',
              filter: 'blur(70px)',
              animation: 'floatSlow 6s ease-in-out infinite',
              pointerEvents: 'none',
            }}
          />

          {/* LEFT EDITORIAL ENTRANCE */}
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: { xs: 'center', lg: 'flex-start' },
              textAlign: { xs: 'center', lg: 'left' },
              gap: 2.25,
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.75,
                py: 0.65,
                borderRadius: 999,
                bgcolor: 'rgba(255, 46, 147, 0.16)',
                border: '1px solid rgba(255, 46, 147, 0.45)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  boxShadow: '0 0 10px #ff2e93',
                  animation: 'pulseGlow 1.8s infinite ease-in-out',
                }}
              />
              <Typography
                component="span"
                sx={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: 1.3,
                  textTransform: 'uppercase',
                  color: '#ffd4ea',
                }}
              >
                Step Inside • Cherthala &amp; Alappuzha
              </Typography>
            </Box>

            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 32, sm: 44, md: 54 },
                fontWeight: 800,
                lineHeight: 1.05,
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
                fontSize: { xs: 14.5, sm: 16.5 },
                lineHeight: 1.65,
                maxWidth: 500,
                color: '#dfcdd6',
              }}
            >
              Walk into Fluffy Bloom — crafted for effortless comfort, confidence, and everyday luxury. Explore breathable essentials, sculpted shapewear, and soft loungewear curated for you.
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
              <PillButton href="/products" radius={2}>
                Explore Collection
              </PillButton>

              <Box
                component="a"
                href={`https://wa.me/${cleanWa}?text=${generalWaText}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  px: 2.75,
                  py: 1.2,
                  borderRadius: 2,
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 700,
                  textDecoration: 'none',
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'rgba(255, 46, 147, 0.16)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Enquire on WhatsApp
              </Box>
            </Box>

            <Box
              sx={{
                mt: 1.25,
                pt: 2,
                width: '100%',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 1.5,
                maxWidth: 480,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: { xs: 16, sm: 18 }, fontWeight: 800, color: '#ffffff' }}>
                  6+
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: '#b8a2ae' }}>
                  Curated Aisles
                </Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: { xs: 16, sm: 18 }, fontWeight: 800, color: 'primary.main' }}>
                  2 Stores
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: '#b8a2ae' }}>
                  Cherthala &amp; Alappuzha
                </Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: { xs: 16, sm: 18 }, fontWeight: 800, color: '#ffffff' }}>
                  100%
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: '#b8a2ae' }}>
                  Comfort &amp; Fit Focus
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* RIGHT LUXURY SHOWCASE WINDOW */}
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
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
                  'linear-gradient(145deg, rgba(255, 92, 176, 0.5) 0%, rgba(255, 46, 147, 0.12) 50%, rgba(255, 255, 255, 0.14) 100%)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: 3.25,
                  overflow: 'hidden',
                  height: { xs: 320, sm: 380, md: 420 },
                  bgcolor: '#1b1118',
                }}
              >
                <Box
                  component="img"
                  src={heroBg}
                  alt="Fluffy Bloom Innerwear & Lingerie"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 18%',
                    display: 'block',
                    transition: 'transform 0.55s ease',
                    '&:hover': { transform: 'scale(1.03)' },
                  }}
                />

                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(14, 9, 13, 0.04) 45%, rgba(12, 7, 11, 0.85) 100%)',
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
                    bgcolor: 'rgba(18, 10, 16, 0.8)',
                    backdropFilter: 'blur(14px)',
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
                      Boutique Window • Live Drop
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
                      flexShrink: 0,
                      '&:hover': { filter: 'brightness(1.08)' },
                    }}
                  >
                    Shop Now →
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* BOUTIQUE PROMISE STRIP */}
      <Box component="section" sx={{ ...containerSx, py: { xs: 1.5, md: 2 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {BRAND_HIGHLIGHTS.map((item) => (
            <Box
              key={item.badge}
              sx={{
                p: 2.5,
                borderRadius: 3.5,
                background:
                  'linear-gradient(180deg, rgba(24, 16, 22, 0.94) 0%, rgba(15, 10, 14, 0.98) 100%)',
                border: '1px solid rgba(255, 46, 147, 0.18)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.75,
                transition: 'border-color 0.25s ease, transform 0.25s ease',
                '&:hover': {
                  borderColor: 'rgba(255, 46, 147, 0.48)',
                  transform: 'translateY(-3px)',
                },
              }}
            >
              <Box
                sx={{
                  px: 1.15,
                  py: 0.5,
                  borderRadius: 1.5,
                  bgcolor: 'rgba(255, 46, 147, 0.15)',
                  border: '1px solid rgba(255, 46, 147, 0.38)',
                  color: 'primary.main',
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 0.8,
                  flexShrink: 0,
                  mt: 0.2,
                }}
              >
                {item.badge}
              </Box>
              <Box>
                <Typography
                  sx={{ fontSize: 15, fontWeight: 700, color: '#ffffff', mb: 0.4 }}
                >
                  {item.title}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: '#bfaab5', lineHeight: 1.5 }}>
                  {item.desc}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* 02 • WALK THROUGH CATEGORY AISLES */}
      {cats.length > 0 && (
        <Box
          id="aisles"
          component="section"
          sx={{ ...containerSx, py: { xs: 3.5, md: 5 } }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'flex-end' },
              gap: 1,
              mb: 3,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: 'primary.main',
                  mb: 0.5,
                }}
              >
                02 • Store Aisles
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

            <Typography sx={{ fontSize: 13.5, color: '#b8a4ae' }}>
              Step into any section or enquire directly for size &amp; color options
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
                lg: 'repeat(6, 1fr)',
              },
              gap: 2,
            }}
          >
            {cats.slice(0, 6).map((cat: any, idx: number) => {
              const catId = cat?._id || cat?.id || idx;
              const aisleNo = String(idx + 1).padStart(2, '0');
              const isSelectedAisle = activeAisleKey === catId;
              const waText = encodeURIComponent(
                `Hello Fluffy Bloom! I would like to enquire about ${cat.name}.`
              );

              return (
                <Box
                  key={String(catId)}
                  onMouseEnter={() => setActiveAisleKey(catId)}
                  onMouseLeave={() => setActiveAisleKey(null)}
                  onClick={() => setActiveAisleKey(catId)}
                  sx={{
                    p: 2.25,
                    borderRadius: 3.5,
                    background: isSelectedAisle
                      ? 'linear-gradient(180deg, rgba(44, 22, 39, 0.98) 0%, rgba(20, 12, 19, 1) 100%)'
                      : 'linear-gradient(180deg, rgba(28, 19, 26, 0.96) 0%, rgba(16, 11, 16, 0.99) 100%)',
                    border: isSelectedAisle
                      ? '1px solid rgba(255, 46, 147, 0.75)'
                      : '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: isSelectedAisle
                      ? '0 18px 40px rgba(255, 46, 147, 0.22)'
                      : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 1.75,
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      borderColor: 'rgba(255, 46, 147, 0.65)',
                      transform: 'translateY(-4px)',
                      boxShadow: '0 16px 36px rgba(255, 46, 147, 0.18)',
                    },
                  }}
                >
                  <Box
                    component={Link}
                    href={`/products?cat=${cat?._id || cat?.id || ''}`}
                    sx={{
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 1.25,
                    }}
                  >
                    <Box
                      sx={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2.5,
                          background:
                            'linear-gradient(135deg, rgba(255, 92, 176, 0.26) 0%, rgba(232, 37, 132, 0.12) 100%)',
                          border: '1px solid rgba(255, 46, 147, 0.45)',
                          color: 'primary.main',
                          fontWeight: 800,
                          fontSize: 15,
                          letterSpacing: 0.6,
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
                          letterSpacing: 0.8,
                          textTransform: 'uppercase',
                          color: isSelectedAisle ? '#ff8ec7' : '#d9b8c9',
                        }}
                      >
                        {isSelectedAisle ? 'In Aisle →' : `Aisle ${aisleNo} →`}
                      </Typography>
                    </Box>

                    <Box sx={{ width: '100%' }}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: '#ffffff',
                          lineHeight: 1.25,
                        }}
                      >
                        {cat.name}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 11.5,
                          color: '#b8a4ae',
                          lineHeight: 1.4,
                          mt: 0.4,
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
                    sx={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'center',
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 999,
                      bgcolor: 'rgba(255, 46, 147, 0.14)',
                      border: '1px solid rgba(255, 46, 147, 0.4)',
                      color: '#ffd6eb',
                      fontSize: 11,
                      fontWeight: 700,
                      textDecoration: 'none',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'primary.main',
                        borderColor: 'primary.main',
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
        </Box>
      )}

      {/* 03 • FEATURED RACK */}
      {featuredFour.length > 0 && (
        <Box
          id="featured-rack"
          component="section"
          sx={{ ...containerSx, py: { xs: 3.5, md: 5 } }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              mb: 3,
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: 'primary.main',
                  mb: 0.5,
                }}
              >
                03 • Highlight Rack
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
                '&:hover': { textDecoration: 'underline' },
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
              border: '1px solid rgba(255, 46, 147, 0.18)',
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

      {/* 04 • BOUTIQUE STYLIST COUNTER & STORE WALK-IN */}
      <Box
        id="stylist-counter"
        component="section"
        sx={{ ...containerSx, pt: { xs: 3, md: 4.5 } }}
      >
        <Box
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, rgba(255, 46, 147, 0.18) 0%, rgba(20, 12, 19, 0.96) 55%, rgba(14, 9, 13, 1) 100%)',
            border: '1px solid rgba(255, 46, 147, 0.36)',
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
                fontWeight: 700,
                letterSpacing: 1.4,
                textTransform: 'uppercase',
                color: 'primary.main',
                mb: 0.75,
              }}
            >
              04 • Stylist Counter • Cherthala &amp; Alappuzha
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