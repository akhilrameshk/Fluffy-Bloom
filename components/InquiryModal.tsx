'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  AddIcon,
  RemoveIcon,
  CloseIcon,
  WhatsAppIcon,
} from '@/components/ui';
import { inr, waLink } from '@/lib/utils';

export interface InquiryCategory {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
}

export interface InquiryProduct {
  id?: string | number;
  _id?: string;
  name: string;
  category?: string | InquiryCategory | null;
  categoryName?: string;
  image?: string;
  branch?: string;
  price?: string | number;
}

interface InquiryLineItem {
  key: string;
  product: InquiryProduct;
  categoryLabel: string;
  quantity: number;
  size: string;
  color: string;
}

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  product: InquiryProduct | null;
  availableProducts?: InquiryProduct[];
  availableCategories?: InquiryCategory[];
  whatsappNumber?: string;
  defaultBranch?: string;
  websiteUrl?: string;
}

function formatRupee(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
  const formatted = Number.isInteger(safe)
    ? safe.toLocaleString('en-IN')
    : safe.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return `₹${formatted}`;
}

function parsePrice(price: unknown): number {
  if (typeof price === 'number') {
    return Number.isFinite(price) ? price : 0;
  }
  if (typeof price === 'string') {
    const cleaned = price.replace(/[^0-9.]/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

function getCategoryId(cat: unknown): string {
  if (!cat) return '';
  if (typeof cat === 'string') return cat.trim();
  if (typeof cat === 'object') {
    const obj = cat as InquiryCategory;
    return String(obj._id ?? obj.id ?? obj.name ?? obj.title ?? '').trim();
  }
  return '';
}

function getCategoryName(cat: unknown, categoryMap?: Map<string, string>): string {
  if (!cat) return '';
  if (typeof cat === 'object') {
    const obj = cat as InquiryCategory;
    return String(obj.name ?? obj.title ?? '').trim();
  }
  if (typeof cat === 'string') {
    const trimmed = cat.trim();
    if (categoryMap?.has(trimmed)) {
      return categoryMap.get(trimmed) || '';
    }
    if (!/^[a-f\d]{24}$/i.test(trimmed)) {
      return trimmed;
    }
  }
  return '';
}

function getProductCategoryLabel(
  product?: InquiryProduct | null,
  categoryMap?: Map<string, string>
): string {
  if (!product) return '';
  if (typeof product.categoryName === 'string' && product.categoryName.trim()) {
    const raw = product.categoryName.trim();
    return categoryMap?.get(raw) || raw;
  }
  return getCategoryName(product.category, categoryMap);
}

function getProductId(p?: InquiryProduct | null, fallback = ''): string {
  const raw = p?._id ?? p?.id;
  const catPart = getCategoryId(p?.category) || getProductCategoryLabel(p) || 'cat';
  if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
    return `${String(raw).trim()}__${catPart}`;
  }
  return `${String(p?.name || 'item').trim().toLowerCase()}__${catPart}__${fallback}`;
}

export default function InquiryModal({
  open,
  onClose,
  product,
  availableProducts = [],
  availableCategories = [],
  whatsappNumber = '9746636555',
  websiteUrl,
}: InquiryModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [items, setItems] = useState<InquiryLineItem[]>([]);
  const [showMorePicker, setShowMorePicker] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const wasOpenRef = useRef(false);
  const initializedForProductRef = useRef<string>('');

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    if (Array.isArray(availableCategories)) {
      for (const c of availableCategories) {
        const id = String(c?._id ?? c?.id ?? '').trim();
        const label = String(c?.name ?? c?.title ?? '').trim();
        if (id && label) {
          map.set(id, label);
          map.set(label.toLowerCase(), label);
        }
      }
    }

    const addFromProd = (p?: InquiryProduct | null) => {
      if (!p) return;
      const catId = getCategoryId(p.category);
      const catLabel =
        (typeof p.categoryName === 'string' && p.categoryName.trim()) ||
        (typeof p.category === 'object' && p.category
          ? String(p.category.name ?? p.category.title ?? '').trim()
          : '');
      if (catId && catLabel && !map.has(catId)) {
        map.set(catId, catLabel);
      }
      if (catLabel && !map.has(catLabel.toLowerCase())) {
        map.set(catLabel.toLowerCase(), catLabel);
      }
    };

    addFromProd(product);
    if (Array.isArray(availableProducts)) {
      for (const p of availableProducts) addFromProd(p);
    }

    return map;
  }, [availableCategories, availableProducts, product]);

  const catalog = useMemo(() => {
    const list: InquiryProduct[] = [];
    const seen = new Set<string>();

    const pushItem = (p?: InquiryProduct | null) => {
      if (!p || !p.name) return;
      const id = getProductId(p, p.name);
      if (seen.has(id)) return;
      seen.add(id);
      list.push(p);
    };

    pushItem(product);
    if (Array.isArray(availableProducts)) {
      for (const p of availableProducts) {
        pushItem(p);
      }
    }
    return list;
  }, [product, availableProducts]);

  const categoryOptions = useMemo(() => {
    const options: { id: string; label: string }[] = [];
    const seen = new Set<string>();

    if (Array.isArray(availableCategories)) {
      for (const c of availableCategories) {
        const id = String(c?._id ?? c?.id ?? c?.name ?? '').trim();
        const label = String(c?.name ?? c?.title ?? '').trim();
        if (id && label && !seen.has(id) && !seen.has(label.toLowerCase())) {
          seen.add(id);
          seen.add(label.toLowerCase());
          options.push({ id, label });
        }
      }
    }

    for (const p of catalog) {
      const id = getCategoryId(p.category) || getProductCategoryLabel(p, categoryMap);
      const label = getProductCategoryLabel(p, categoryMap);
      if (id && label && !seen.has(id) && !seen.has(label.toLowerCase())) {
        seen.add(id);
        seen.add(label.toLowerCase());
        options.push({ id, label });
      }
    }

    return options;
  }, [availableCategories, catalog, categoryMap]);

  const isProductInCategory = (p: InquiryProduct, catId: string): boolean => {
    if (!catId) return true;
    const pCatId = getCategoryId(p.category);
    const pCatLabel = getProductCategoryLabel(p, categoryMap).toLowerCase();
    const targetCatObj = categoryOptions.find((o) => o.id === catId);
    const targetCatLabel = (
      targetCatObj?.label ||
      categoryMap.get(catId) ||
      catId
    ).toLowerCase();

    return (
      (pCatId !== '' && pCatId === catId) ||
      (pCatLabel !== '' &&
        (pCatLabel === catId.toLowerCase() || pCatLabel === targetCatLabel))
    );
  };

  const brandsInSelectedCategory = useMemo(() => {
    if (!selectedCatId) return catalog;
    return catalog.filter((p) => isProductInCategory(p, selectedCatId));
  }, [catalog, selectedCatId, categoryMap, categoryOptions]);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      initializedForProductRef.current = '';
      return;
    }

    const primary = product && product.name ? product : catalog[0] || null;
    const primarySig = primary
      ? `${String(primary._id ?? primary.id ?? primary.name)}::${getProductCategoryLabel(
          primary,
          categoryMap
        )}`
      : '';

    if (!wasOpenRef.current || (primarySig && initializedForProductRef.current !== primarySig)) {
      wasOpenRef.current = true;
      initializedForProductRef.current = primarySig;
      setError('');
      setShowMorePicker(false);

      if (primary) {
        const initId = getProductId(primary, '0');
        const initCatLabel = getProductCategoryLabel(primary, categoryMap);
        setItems([
          {
            key: `${initId}-${initCatLabel}-init`,
            product: primary,
            categoryLabel: initCatLabel,
            quantity: 1,
            size: '',
            color: '',
          },
        ]);
      } else {
        setItems([]);
      }

      const initialCatId =
        getCategoryId(primary?.category) || categoryOptions[0]?.id || '';
      setSelectedCatId(initialCatId);

      const catBrands = catalog.filter((p) => isProductInCategory(p, initialCatId));
      const nextBrand =
        catBrands.find((b) => getProductId(b) !== getProductId(primary)) ||
        catBrands[0] ||
        catalog[0] ||
        primary;
      setSelectedBrandId(nextBrand ? getProductId(nextBrand) : '');
    }
  }, [open, product, catalog, categoryOptions, categoryMap]);

  const displayItems = useMemo<InquiryLineItem[]>(() => {
    if (items.length > 0) return items;
    const fallback = product && product.name ? product : catalog[0] || null;
    if (!fallback) return [];
    return [
      {
        key: `${getProductId(fallback, 'fallback')}-fallback`,
        product: fallback,
        categoryLabel: getProductCategoryLabel(fallback, categoryMap),
        quantity: 1,
        size: '',
        color: '',
      },
    ];
  }, [items, product, catalog, categoryMap]);

  const handleCategorySelect = (catId: string) => {
    setSelectedCatId(catId);
    const matching = catalog.filter((p) => isProductInCategory(p, catId));
    if (matching.length > 0) {
      setSelectedBrandId(getProductId(matching[0]));
    } else {
      setSelectedBrandId('');
    }
  };

  const handleQtyChange = (index: number, delta: number) => {
    setItems((prev) => {
      const base = prev.length > 0 ? prev : displayItems;
      return base.map((row, idx) => {
        if (idx !== index) return row;
        const nextQty = Math.max(1, (Number(row.quantity) || 1) + delta);
        return { ...row, quantity: nextQty };
      });
    });
  };

  const handleItemFieldChange = (
    index: number,
    field: 'size' | 'color',
    value: string
  ) => {
    setItems((prev) => {
      const base = prev.length > 0 ? prev : displayItems;
      return base.map((row, idx) => (idx === index ? { ...row, [field]: value } : row));
    });
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => {
      const base = prev.length > 0 ? prev : displayItems;
      if (base.length <= 1) return base;
      return base.filter((_, idx) => idx !== index);
    });
  };

  const handleConfirmAddItem = () => {
    const chosen =
      brandsInSelectedCategory.find((c) => getProductId(c) === selectedBrandId) ||
      brandsInSelectedCategory[0];

    if (!chosen) return;

    const selectedCatOption = categoryOptions.find((c) => c.id === selectedCatId);
    const resolvedCatLabel =
      selectedCatOption?.label ||
      getProductCategoryLabel(chosen, categoryMap) ||
      '';

    const chosenId = getProductId(chosen);
    setItems((prev) => {
      const base = prev.length > 0 ? prev : displayItems;
      return [
        ...base,
        {
          key: `${chosenId}-${resolvedCatLabel}-${base.length}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          product: {
            ...chosen,
            categoryName: resolvedCatLabel || chosen.categoryName,
          },
          categoryLabel: resolvedCatLabel,
          quantity: 1,
          size: '',
          color: '',
        },
      ];
    });

    setShowMorePicker(false);
  };

  const selectedItemCount = useMemo(
    () => (displayItems.length > 0 ? displayItems.length : 1),
    [displayItems.length]
  );

  const totalQty = useMemo(
    () =>
      displayItems.reduce((sum, row) => {
        const q = Number(row?.quantity);
        return sum + (Number.isFinite(q) && q > 0 ? q : 1);
      }, 0),
    [displayItems]
  );

  const grandTotal = useMemo(
    () =>
      displayItems.reduce((sum, row) => {
        const unit = parsePrice(row?.product?.price);
        const q = Number(row?.quantity);
        const safeQty = Number.isFinite(q) && q > 0 ? q : 1;
        return sum + unit * safeQty;
      }, 0),
    [displayItems]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const cleanPhone = phone.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }

    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid contact number.');
      return;
    }

    if (displayItems.length === 0) {
      setError('Please add at least one item.');
      return;
    }

    setError('');

    const currentPageUrl =
      typeof window !== 'undefined' && window.location?.href
        ? window.location.href
        : '';
    const storeUrl =
      websiteUrl?.trim() ||
      (typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://fluffybloom.in');

    const itemBlocks = displayItems.map((row, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const cat = row.categoryLabel || getProductCategoryLabel(row.product, categoryMap);
      const unit = parsePrice(row?.product?.price);
      const safeQty = Number(row?.quantity) || 1;
      const lineTotal = unit * safeQty;

      const lines = [`*${num}. ${row.product.name}*`];
      if (cat) lines.push(`    Category : ${cat}`);
      lines.push(`    Rate     : ${formatRupee(unit)} × ${safeQty} = *${formatRupee(lineTotal)}*`);

      const specs: string[] = [];
      if (row.size.trim()) specs.push(`Size: ${row.size.trim()}`);
      if (row.color.trim()) specs.push(`Color: ${row.color.trim()}`);
      if (specs.length > 0) {
        lines.push(`    Specs    : ${specs.join(' | ')}`);
      }

      return lines.join('\n');
    });

    const notesLine = notes.trim() ? `\n📝 *Note:* ${notes.trim()}` : '';
    const sourcePageLine =
      currentPageUrl && currentPageUrl !== storeUrl
        ? `\n🔗 *Page:* ${currentPageUrl}`
        : '';

    const formattedMessage = [
      `🌸 *FLUFFY BLOOM BOUTIQUE* 🌸`,
      `_Inquiry Estimate / Bill_`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 *Customer:* ${trimmedName}`,
      `📞 *Contact :* ${cleanPhone}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `🛍️ *ITEMS (${selectedItemCount} ${selectedItemCount === 1 ? 'item' : 'items'} · ${totalQty} qty)*`,
      ``,
      itemBlocks.join('\n\n'),
      `━━━━━━━━━━━━━━━━━━━━`,
      `📦 *Items:* ${selectedItemCount}  |  *Qty:* ${totalQty}`,
      `💰 *GRAND TOTAL: ${formatRupee(grandTotal)}*${notesLine}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `_Please share stock availability & details._`,
      ``,
      `🏪 *Fluffy Bloom Boutique*`,
      `📍 Cherthala & Alappuzha, Kerala`,
      `🌐 *Website:* ${storeUrl}${sourcePageLine}`,
    ].join('\n');

    const url = waLink(whatsappNumber, formattedMessage);
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      scroll="body"
      PaperProps={{
        sx: {
          my: 1.5,
          mx: 1.5,
          maxWidth: 460,
          borderRadius: 3,
          background:
            'radial-gradient(circle at 15% 15%, rgba(255, 46, 147, 0.18) 0%, transparent 45%), linear-gradient(145deg, #160c14 0%, #0b060a 100%)',
          border: '1px solid rgba(255, 46, 147, 0.38)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.92)',
          color: '#ffffff',
          overflow: 'visible',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.15,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 9.5,
              fontWeight: 700,
              letterSpacing: 1.1,
              textTransform: 'uppercase',
              color: 'primary.main',
              lineHeight: 1.1,
            }}
          >
            Fluffy Bloom Boutique
          </Typography>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
            Quick WhatsApp Inquiry
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: '#d8c5cf',
            bgcolor: 'rgba(255, 255, 255, 0.05)',
            '&:hover': { bgcolor: 'rgba(255, 46, 147, 0.18)', color: '#ffffff' },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 1.75, overflow: 'visible' }}>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: 'grid', gap: 1.15 }}
        >
          {/* Name & Contact Number */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 1,
            }}
          >
            <TextField
              label="Your Name"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'rgba(255, 255, 255, 0.03)',
                  color: '#ffffff',
                },
                '& .MuiInputLabel-root': { color: '#cbb8c2' },
              }}
            />

            <TextField
              label="Contact Number"
              placeholder="Mobile / WhatsApp"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              fullWidth
              required
              size="small"
              type="tel"
              InputLabelProps={{ shrink: true }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'rgba(255, 255, 255, 0.03)',
                  color: '#ffffff',
                },
                '& .MuiInputLabel-root': { color: '#cbb8c2' },
              }}
            />
          </Box>

          {/* Selected Items List */}
          <Box sx={{ display: 'grid', gap: 0.85 }}>
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: 0.9,
                textTransform: 'uppercase',
                color: '#ff9ed0',
              }}
            >
              Selected Items ({selectedItemCount})
            </Typography>

            {displayItems.map((row, idx) => {
              const catName =
                row.categoryLabel || getProductCategoryLabel(row.product, categoryMap);
              const unit = parsePrice(row?.product?.price);
              const safeQty = Number(row?.quantity) || 1;
              const lineAmount = unit * safeQty;

              return (
                <Box
                  key={row.key}
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 46, 147, 0.25)',
                    display: 'grid',
                    gap: 0.8,
                  }}
                >
                  {/* Top Row: Image + Category/Name + Per-Item Pill + Qty + Line Amount */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 0.75,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.9,
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 1.5,
                          overflow: 'hidden',
                          flexShrink: 0,
                          bgcolor: 'rgba(255, 46, 147, 0.1)',
                          border: '1px solid rgba(255, 46, 147, 0.28)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {row.product?.image ? (
                          <Box
                            component="img"
                            src={row.product.image}
                            alt={row.product.name}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                        ) : (
                          <Typography sx={{ fontSize: 9.5, color: '#cbb8c2' }}>
                            No Photo
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.6,
                            flexWrap: 'wrap',
                          }}
                        >
                          {catName && (
                            <Typography
                              noWrap
                              sx={{
                                fontSize: 9.5,
                                fontWeight: 700,
                                letterSpacing: 0.7,
                                textTransform: 'uppercase',
                                color: '#ff9ed0',
                                lineHeight: 1.15,
                              }}
                            >
                              {catName}
                            </Typography>
                          )}
                          <Box
                            component="span"
                            sx={{
                              px: 0.65,
                              py: 0.1,
                              borderRadius: 999,
                              bgcolor: 'rgba(255, 46, 147, 0.16)',
                              border: '1px solid rgba(255, 46, 147, 0.35)',
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: '#ffd6eb',
                              lineHeight: 1.2,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {inr(unit)} / item
                          </Box>
                        </Box>

                        <Typography
                          noWrap
                          sx={{
                            fontSize: 13.5,
                            fontWeight: 700,
                            color: '#ffffff',
                            lineHeight: 1.25,
                            mt: 0.15,
                          }}
                        >
                          {row.product.name}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Right Controls: Qty + Line Amount */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 0.5,
                        flexShrink: 0,
                      }}
                    >
                      <IconButton
                        type="button"
                        onClick={() => handleQtyChange(idx, -1)}
                        disabled={safeQty <= 1}
                        size="small"
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: 1.1,
                          border: '1px solid rgba(255, 46, 147, 0.4)',
                          color: '#ffffff',
                          bgcolor: 'rgba(255, 46, 147, 0.12)',
                          '&.Mui-disabled': {
                            opacity: 0.35,
                            color: '#cbb8c2',
                            borderColor: 'rgba(255, 255, 255, 0.12)',
                          },
                        }}
                      >
                        <RemoveIcon sx={{ fontSize: 13 }} />
                      </IconButton>

                      <Typography
                        sx={{
                          minWidth: 18,
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 800,
                          color: '#ffffff',
                        }}
                      >
                        {safeQty}
                      </Typography>

                      <IconButton
                        type="button"
                        onClick={() => handleQtyChange(idx, 1)}
                        size="small"
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: 1.1,
                          border: '1px solid rgba(255, 46, 147, 0.5)',
                          color: '#ffffff',
                          bgcolor: 'primary.main',
                          '&:hover': { filter: 'brightness(1.08)' },
                        }}
                      >
                        <AddIcon sx={{ fontSize: 13 }} />
                      </IconButton>

                      <Typography
                        sx={{
                          minWidth: 56,
                          textAlign: 'center',
                          fontSize: 13.5,
                          fontWeight: 800,
                          color: '#ff8ec7',
                          ml: 0.25,
                        }}
                      >
                        {inr(lineAmount)}
                      </Typography>

                      {displayItems.length > 1 && (
                        <IconButton
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          size="small"
                          title="Remove item"
                          sx={{
                            width: 22,
                            height: 22,
                            p: 0,
                            color: '#ff94b4',
                            '&:hover': { bgcolor: 'rgba(255, 46, 147, 0.15)' },
                          }}
                        >
                          <CloseIcon sx={{ fontSize: 13 }} />
                        </IconButton>
                      )}
                    </Box>
                  </Box>

                  {/* Bottom Row: Separate Size & Color */}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 0.75,
                    }}
                  >
                    <TextField
                      placeholder="Size (e.g., 34B / M)"
                      value={row.size}
                      onChange={(e) => handleItemFieldChange(idx, 'size', e.target.value)}
                      size="small"
                      fullWidth
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5,
                          bgcolor: 'rgba(255, 255, 255, 0.025)',
                          color: '#ffffff',
                          fontSize: 12,
                        },
                      }}
                    />

                    <TextField
                      placeholder="Color (e.g., Black / Nude)"
                      value={row.color}
                      onChange={(e) => handleItemFieldChange(idx, 'color', e.target.value)}
                      size="small"
                      fullWidth
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 1.5,
                          bgcolor: 'rgba(255, 255, 255, 0.025)',
                          color: '#ffffff',
                          fontSize: 12,
                        },
                      }}
                    />
                  </Box>
                </Box>
              );
            })}

            {/* More Item Button at Bottom of List */}
            {!showMorePicker ? (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', pt: 0.15 }}>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                  onClick={() => setShowMorePicker(true)}
                  sx={{
                    borderRadius: 1.75,
                    py: 0.45,
                    px: 1.25,
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'none',
                    borderColor: 'rgba(255, 46, 147, 0.5)',
                    color: '#ffd4ea',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'rgba(255, 46, 147, 0.14)',
                    },
                  }}
                >
                  More Item
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  p: 1.1,
                  borderRadius: 2,
                  bgcolor: 'rgba(255, 46, 147, 0.06)',
                  border: '1px solid rgba(255, 46, 147, 0.35)',
                  display: 'grid',
                  gap: 0.85,
                }}
              >
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 0.85,
                  }}
                >
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Category"
                    value={selectedCatId}
                    onChange={(e) => handleCategorySelect(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.75,
                        bgcolor: 'rgba(255, 255, 255, 0.03)',
                        color: '#ffffff',
                      },
                      '& .MuiInputLabel-root': { color: '#cbb8c2' },
                    }}
                  >
                    {categoryOptions.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.label}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Brand"
                    value={selectedBrandId}
                    onChange={(e) => setSelectedBrandId(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.75,
                        bgcolor: 'rgba(255, 255, 255, 0.03)',
                        color: '#ffffff',
                      },
                      '& .MuiInputLabel-root': { color: '#cbb8c2' },
                    }}
                  >
                    {brandsInSelectedCategory.map((b, idx) => {
                      const bId = getProductId(b, String(idx));
                      return (
                        <MenuItem key={bId} value={bId}>
                          {b.name}
                        </MenuItem>
                      );
                    })}
                  </TextField>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.75 }}>
                  <Button
                    type="button"
                    size="small"
                    color="inherit"
                    onClick={() => setShowMorePicker(false)}
                    sx={{ textTransform: 'none', color: '#cbb8c2', fontSize: 12 }}
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                    onClick={handleConfirmAddItem}
                    disabled={brandsInSelectedCategory.length === 0}
                    sx={{
                      borderRadius: 1.5,
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: 12,
                      bgcolor: 'primary.main',
                    }}
                  >
                    Add Item
                  </Button>
                </Box>
              </Box>
            )}
          </Box>

          {/* Optional Extra Note */}
          <TextField
            label="Extra Note (Optional)"
            placeholder="Any general request or store preference..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: 'rgba(255, 255, 255, 0.03)',
                color: '#ffffff',
              },
              '& .MuiInputLabel-root': { color: '#cbb8c2' },
            }}
          />

          {/* Grand Total Bar */}
          <Box
            sx={{
              px: 1.4,
              py: 0.95,
              borderRadius: 2,
              background:
                'linear-gradient(135deg, rgba(255, 46, 147, 0.16) 0%, rgba(22, 12, 20, 0.94) 100%)',
              border: '1px solid rgba(255, 46, 147, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#ff9ed0' }}>
                TOTAL AMOUNT
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: '#d8c5cf' }}>
                {selectedItemCount} {selectedItemCount === 1 ? 'item' : 'items'} ({totalQty}{' '}
                {totalQty === 1 ? 'qty' : 'qtys'})
              </Typography>
            </Box>

            <Typography sx={{ fontSize: 17, fontWeight: 800, color: '#ffffff' }}>
              {inr(grandTotal)}
            </Typography>
          </Box>

          {error && (
            <Typography sx={{ fontSize: 12, color: '#ff7aa2', fontWeight: 600 }}>
              {error}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            startIcon={<WhatsAppIcon />}
            sx={{
              py: 1,
              borderRadius: 2,
              fontWeight: 700,
              fontSize: 13.5,
              textTransform: 'none',
              bgcolor: 'primary.main',
              color: '#ffffff',
              boxShadow: '0 8px 24px rgba(255, 46, 147, 0.32)',
              '&:hover': { bgcolor: 'primary.main', filter: 'brightness(1.08)' },
            }}
          >
            Send Inquiry on WhatsApp
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}