import type { CloudinaryConfig } from '../types/school';
import { compressUploadedImage } from './schoolUtils';

export function isCloudinaryConfigured(config?: CloudinaryConfig): boolean {
  return Boolean(config?.cloudName?.trim() && config?.uploadPreset?.trim());
}

/**
 * Injects automatic WebP/AVIF format, smart quality compression, and 1600px max width
 * into Cloudinary delivery URLs so school photos load rapidly across Kenyan mobile networks.
 */
export function optimizeCloudinaryUrl(secureUrl: string): string {
  const trimmed = secureUrl.trim();
  const marker = '/image/upload/';
  const idx = trimmed.indexOf(marker);
  if (idx === -1) return trimmed;
  const after = trimmed.slice(idx + marker.length);
  if (after.startsWith('f_auto') || after.startsWith('q_auto')) {
    return trimmed;
  }
  return `${trimmed.slice(0, idx + marker.length)}f_auto,q_auto,w_1600,c_limit/${after}`;
}

export type CmsImageUploadResult =
  | {
      ok: true;
      url: string;
      source: 'cloudinary' | 'inline';
      sizeLabel: string;
    }
  | {
      ok: false;
      error: string;
    };

export async function uploadCmsImageAsset(
  file: File,
  cloudinaryConfig?: CloudinaryConfig,
  options?: { preserveTransparency?: boolean; maxDimension?: number }
): Promise<CmsImageUploadResult> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Please select a valid image file (JPG, PNG, SVG, or WebP).' };
  }
  if (file.size > 10_000_000) {
    return {
      ok: false,
      error: 'Selected image exceeds 10 MB. Please choose a smaller photograph or logo.',
    };
  }

  // 1. Upload directly to Cloudinary unsigned CDN when configured
  if (isCloudinaryConfigured(cloudinaryConfig)) {
    const cloudName = cloudinaryConfig!.cloudName.trim();
    const uploadPreset = cloudinaryConfig!.uploadPreset.trim();
    const folder = cloudinaryConfig!.folder.trim();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    if (folder) {
      formData.append('folder', folder);
    }

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      const data = (await response.json()) as {
        secure_url?: string;
        bytes?: number;
        error?: { message?: string };
      };

      if (!response.ok || !data.secure_url) {
        const msg =
          data?.error?.message ||
          `Cloudinary rejected upload (HTTP ${response.status}). Check your Cloud Name and Unsigned Upload Preset.`;
        return { ok: false, error: msg };
      }

      const optimizedUrl = optimizeCloudinaryUrl(data.secure_url);
      const kb = data.bytes ? Math.max(1, Math.round(data.bytes / 1024)) : Math.round(file.size / 1024);
      return {
        ok: true,
        url: optimizedUrl,
        source: 'cloudinary',
        sizeLabel: `${kb} KB uploaded to Cloudinary CDN`,
      };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? `Cloudinary upload failed: ${err.message}`
            : 'Network error uploading photograph to Cloudinary CDN.',
      };
    }
  }

  // 2. Fallback: compact browser WebP/JPEG/PNG compression that fits safely within Firestore 1 MB doc limits
  const preserveTransparency = Boolean(options?.preserveTransparency);
  const maxDim = options?.maxDimension ?? (preserveTransparency ? 640 : 1024);
  const firstPass = await compressUploadedImage(file, maxDim, 0.82, preserveTransparency);
  if (!firstPass.ok) {
    return { ok: false, error: firstPass.error };
  }

  let finalDataUrl = firstPass.dataUrl;
  let finalKb = firstPass.kb;

  if (finalKb > 180) {
    const secondPass = await compressUploadedImage(
      file,
      preserveTransparency ? 480 : 780,
      0.68,
      preserveTransparency
    );
    if (secondPass.ok) {
      finalDataUrl = secondPass.dataUrl;
      finalKb = secondPass.kb;
    }
  }

  if (finalKb > 240) {
    return {
      ok: false,
      error:
        'Image is too large for inline database storage without Cloudinary configured (over 240 KB after compression). Please configure Cloudinary CDN in Hero Banners & CDN or upload a smaller file.',
    };
  }

  return {
    ok: true,
    url: finalDataUrl,
    source: 'inline',
    sizeLabel: `${finalKb} KB compact inline asset`,
  };
}
