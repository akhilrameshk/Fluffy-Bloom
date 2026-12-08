import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { uploadImage } from '@/lib/cloudinary';

export const runtime = 'nodejs';

const MAX_SIZE = 8 * 1024 * 1024;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function extractPublicIdFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const uploadMarker = '/upload/';
    const idx = parsed.pathname.indexOf(uploadMarker);
    if (idx === -1) return null;

    let rest = parsed.pathname.slice(idx + uploadMarker.length);
    rest = rest.replace(/^v\d+\//, '');
    rest = rest.replace(/\.[^/.]+$/, '');
    return decodeURIComponent(rest) || null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const rawFiles = [
      ...formData.getAll('files'),
      ...formData.getAll('file'),
    ].filter((item): item is File => item instanceof File);

    if (rawFiles.length === 0) {
      return NextResponse.json(
        { error: 'Image file required' },
        { status: 400 }
      );
    }

    for (const file of rawFiles) {
      if (!file.type.startsWith('image/')) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.name}. Image file required.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE) {
        return NextResponse.json(
          { error: `${file.name} exceeds Max 8 MB` },
          { status: 400 }
        );
      }
    }

    const urls: string[] = [];
    for (const file of rawFiles) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploadedUrl = await uploadImage(buffer);
      urls.push(uploadedUrl);
    }

    return NextResponse.json({
      url: urls[0],
      urls,
    });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message || 'Upload failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const url = String(body?.url || '').trim();
    const explicitPublicId = String(body?.publicId || '').trim();
    const publicId = explicitPublicId || (url ? extractPublicIdFromUrl(url) : null);

    if (!publicId) {
      return NextResponse.json({
        deleted: false,
        reason: 'Non-Cloudinary or invalid URL',
      });
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });

    return NextResponse.json({
      deleted: result?.result === 'ok' || result?.result === 'not found',
      result,
    });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message || 'Failed to delete from Cloudinary' },
      { status: 500 }
    );
  }
}