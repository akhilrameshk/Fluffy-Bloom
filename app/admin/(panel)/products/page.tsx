'use client';

import { useRef, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import EditIcon from '@mui/icons-material/Edit';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import AdminPage from '@/components/admin/AdminPage';
import FormPanel from '@/components/admin/FormPanel';
import ItemRow from '@/components/admin/ItemRow';
import ProductImage from '@/components/ProductImage';
import { useCrud } from '@/hooks/useCrud';
import { inr } from '@/lib/utils';
import type { ICategory, IProduct } from '@/types';

type ProductFormState = {
  name: string;
  price: string;
  category: string;
  image: string;
  images: string[];
  description: string;
};

const empty: ProductFormState = {
  name: '',
  price: '',
  category: '',
  image: '',
  images: [],
  description: '',
};

function normalizeImages(p: any): string[] {
  const list: string[] = [];
  if (Array.isArray(p?.images)) {
    for (const img of p.images) {
      if (typeof img === 'string' && img.trim() && !list.includes(img.trim())) {
        list.push(img.trim());
      }
    }
  }
  if (typeof p?.image === 'string' && p.image.trim() && !list.includes(p.image.trim())) {
    list.unshift(p.image.trim());
  }
  return list;
}

export default function Products() {
  const products = useCrud<IProduct>('/api/admin/products');
  const { items: cats } = useCrud<ICategory>('/api/admin/categories');
  const [filter, setFilter] = useState('');
  const [f, setF] = useState<ProductFormState>(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingIdx, setDeletingIdx] = useState<number | null>(null);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);

  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const set =
    (k: keyof ProductFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setF((prev) => ({ ...prev, [k]: e.target.value }));

  const reset = () => {
    setF(empty);
    setEditId(null);
    setNewImageUrl('');
    setReplacingIndex(null);
    setDeletingIdx(null);
  };

  const uploadSingleFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Failed to upload ${file.name}`);
    }

    const url = data?.url || data?.secure_url || data?.path || '';
    if (!url) {
      throw new Error(`No image URL returned for ${file.name}`);
    }
    return url;
  };

  const deleteFromCloudinary = async (url: string) => {
    if (!url || !url.includes('res.cloudinary.com')) return;
    await fetch('/api/admin/upload', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    }).catch(() => {});
  };

  const addImagesToGallery = (urls: string[]) => {
    const cleaned = urls.map((u) => String(u || '').trim()).filter(Boolean);
    if (!cleaned.length) return;

    setF((prev) => {
      const nextImages = [...prev.images];
      for (const url of cleaned) {
        if (!nextImages.includes(url)) {
          nextImages.push(url);
        }
      }
      return {
        ...prev,
        image: prev.image || nextImages[0] || '',
        images: nextImages,
      };
    });
  };

  // Upload selected multiple photos immediately and show in preview below
  const handleMultipleFilesChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of files) {
        const url = await uploadSingleFile(file);
        uploadedUrls.push(url);
      }

      if (uploadedUrls.length > 0) {
        addImagesToGallery(uploadedUrls);
      }
    } catch (err: any) {
      alert(err?.message || 'Error uploading one or more images');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const triggerReplaceImage = (index: number) => {
    setReplacingIndex(index);
    replaceInputRef.current?.click();
  };

  const handleReplaceFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    const targetIdx = replacingIndex;
    e.target.value = '';

    if (!file || targetIdx === null) {
      setReplacingIndex(null);
      return;
    }

    setUploading(true);
    try {
      const oldUrl = f.images[targetIdx];
      const newUrl = await uploadSingleFile(file);

      if (oldUrl && oldUrl !== newUrl) {
        await deleteFromCloudinary(oldUrl);
      }

      setF((prev) => {
        const nextImages = prev.images.map((item, idx) =>
          idx === targetIdx ? newUrl : item
        );
        const nextPrimary =
          prev.image === oldUrl ? newUrl : prev.image || nextImages[0] || '';

        return {
          ...prev,
          image: nextPrimary,
          images: nextImages,
        };
      });
    } catch (err: any) {
      alert(err?.message || 'Error replacing image');
    } finally {
      setUploading(false);
      setReplacingIndex(null);
    }
  };

  // Close (×) button: automatically deletes from Cloudinary and removes from list
  const closeAndDeleteImageAt = async (index: number) => {
    const targetUrl = f.images[index];
    setDeletingIdx(index);

    try {
      if (targetUrl) {
        await deleteFromCloudinary(targetUrl);
      }

      setF((prev) => {
        const nextImages = prev.images.filter((_, idx) => idx !== index);
        const nextPrimary = nextImages.includes(prev.image)
          ? prev.image
          : nextImages[0] || '';
        return {
          ...prev,
          image: nextPrimary,
          images: nextImages,
        };
      });
    } finally {
      setDeletingIdx(null);
    }
  };

  const setAsCoverImage = (url: string) => {
    setF((prev) => {
      const reordered = [url, ...prev.images.filter((item) => item !== url)];
      return {
        ...prev,
        image: url,
        images: reordered,
      };
    });
  };

  const submit = async () => {
    if (!f.name.trim() || !f.category) {
      return alert('Name and category are required');
    }

    // Only save the remaining images currently in f.images (in exact order)
    const remainingImages = f.images.filter(Boolean);
    const primaryImage =
      f.image && remainingImages.includes(f.image)
        ? f.image
        : remainingImages[0] || '';

    const orderedImages = primaryImage
      ? [primaryImage, ...remainingImages.filter((u) => u !== primaryImage)]
      : remainingImages;

    await products.save(
      {
        name: f.name.trim(),
        price: Number(f.price) || 0,
        category: f.category,
        image: primaryImage,
        images: orderedImages,
        description: f.description,
      } as any,
      editId
    );
    reset();
  };

  const edit = (p: IProduct) => {
    const gallery = normalizeImages(p);
    setEditId(p._id);
    setReplacingIndex(null);
    setF({
      name: p.name,
      price: String(p.price ?? ''),
      category: p.category?._id || '',
      image: p.image || gallery[0] || '',
      images: gallery,
      description: p.description || '',
    });
  };

  const shown = filter
    ? products.items.filter((p) => p.category?._id === filter)
    : products.items;

  return (
    <AdminPage
      title="Products"
      action={
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <TextField
            select
            size="small"
            sx={{ width: 200 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">All Categories</MenuItem>
            {cats.map((c) => (
              <MenuItem key={c._id} value={c._id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" startIcon={<AddIcon />} onClick={reset}>
            Add Product
          </Button>
        </Box>
      }
    >
      <Paper sx={{ flex: 1, p: 2, width: '100%' }}>
        {shown.map((p) => {
          const gallery = normalizeImages(p);
          const coverSrc = p.image || gallery[0] || '';

          return (
            <ItemRow
              key={p._id}
              onEdit={() => edit(p)}
              onDelete={() => products.remove(p._id, 'product')}
            >
              <Box sx={{ width: 64, position: 'relative' }}>
                <ProductImage src={coverSrc} alt={p.name} w={160} radius={1} />
                {gallery.length > 1 && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      textAlign: 'center',
                      mt: 0.5,
                      color: 'text.secondary',
                      fontWeight: 600,
                    }}
                  >
                    {gallery.length} photos
                  </Typography>
                )}
              </Box>
              <Typography sx={{ fontWeight: 600, flex: 1 }}>{p.name}</Typography>
              <Typography color="text.secondary" sx={{ flex: 1 }}>
                {p.category?.name}
              </Typography>
              <Typography>{inr(p.price)}</Typography>
            </ItemRow>
          );
        })}
        {!shown.length && (
          <Typography color="text.secondary">No products yet.</Typography>
        )}
      </Paper>

      <FormPanel title={`${editId ? 'Edit' : 'Add'} Product`} width={360}>
        <TextField label="Brand" value={f.name} onChange={set('name')} />
        <TextField
          label="Price"
          type="number"
          value={f.price}
          onChange={set('price')}
        />
        <TextField
          select
          label="Category"
          value={f.category}
          onChange={set('category')}
        >
          {cats.map((c) => (
            <MenuItem key={c._id} value={c._id}>
              {c.name}
            </MenuItem>
          ))}
        </TextField>

        <input
          ref={multiInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleMultipleFilesChange}
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleReplaceFileChange}
        />

        <Box sx={{ display: 'grid', gap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Product Images ({f.images.length})
          </Typography>

          <Button
            type="button"
            variant="outlined"
            disabled={uploading}
            startIcon={
              uploading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CloudUploadIcon />
              )
            }
            onClick={() => multiInputRef.current?.click()}
            sx={{ py: 1.1, textTransform: 'none', fontWeight: 600 }}
          >
            {uploading ? 'Uploading photos...' : 'Choose Multiple Photos'}
          </Button>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              size="small"
              fullWidth
              label="Or paste image URL"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
            />
            <Button
              type="button"
              variant="outlined"
              onClick={() => {
                if (newImageUrl.trim()) {
                  addImagesToGallery([newImageUrl]);
                  setNewImageUrl('');
                }
              }}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Add
            </Button>
          </Box>

          {/* Uploaded images preview directly below with Close (×) auto-deleting from Cloudinary */}
          {f.images.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 1,
                mt: 0.5,
              }}
            >
              {f.images.map((imgUrl, idx) => {
                const isCover = f.image === imgUrl || (!f.image && idx === 0);
                const isDeletingThis = deletingIdx === idx;
                return (
                  <Box
                    key={`${imgUrl}-${idx}`}
                    sx={{
                      position: 'relative',
                      borderRadius: 1.5,
                      overflow: 'hidden',
                      border: isCover
                        ? '2px solid #ff2e93'
                        : '1px solid rgba(255,255,255,0.16)',
                      aspectRatio: '1 / 1',
                      bgcolor: '#181016',
                    }}
                  >
                    <Box
                      component="img"
                      src={imgUrl}
                      alt={`${f.name || 'Product'} ${idx + 1}`}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />

                    {/* Set as Cover Image */}
                    <IconButton
                      type="button"
                      size="small"
                      title={isCover ? 'Cover Image' : 'Set as Cover Image'}
                      onClick={() => setAsCoverImage(imgUrl)}
                      sx={{
                        position: 'absolute',
                        top: 2,
                        left: 2,
                        p: 0.35,
                        bgcolor: 'rgba(0,0,0,0.65)',
                        color: isCover ? '#ff70ba' : '#ffffff',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
                      }}
                    >
                      {isCover ? (
                        <StarIcon sx={{ fontSize: 15 }} />
                      ) : (
                        <StarBorderIcon sx={{ fontSize: 15 }} />
                      )}
                    </IconButton>

                    {/* Close (×): removes preview & auto-deletes from Cloudinary */}
                    <IconButton
                      type="button"
                      size="small"
                      title="Close & delete from Cloudinary"
                      disabled={uploading || isDeletingThis}
                      onClick={() => closeAndDeleteImageAt(idx)}
                      sx={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        p: 0.35,
                        bgcolor: 'rgba(0,0,0,0.72)',
                        color: '#ff8aa8',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.9)' },
                      }}
                    >
                      {isDeletingThis ? (
                        <CircularProgress size={13} color="inherit" />
                      ) : (
                        <CloseIcon sx={{ fontSize: 15 }} />
                      )}
                    </IconButton>

                    {/* Replace image */}
                    <IconButton
                      type="button"
                      size="small"
                      title="Replace with another photo"
                      disabled={uploading || isDeletingThis}
                      onClick={() => triggerReplaceImage(idx)}
                      sx={{
                        position: 'absolute',
                        bottom: 2,
                        right: 2,
                        p: 0.35,
                        bgcolor: 'rgba(0,0,0,0.72)',
                        color: '#ffd1ea',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.9)' },
                      }}
                    >
                      <EditIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>

        <TextField
          label="Description"
          multiline
          rows={3}
          value={f.description}
          onChange={set('description')}
        />
        <Button
          variant="contained"
          onClick={submit}
          disabled={uploading || deletingIdx !== null}
        >
          Save Product
        </Button>
      </FormPanel>
    </AdminPage>
  );
}