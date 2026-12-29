import { API_BASE_URL as API_BASE } from '../config/api';

export interface BackendUploadedFileDTO {
  id: string;
  key: string;
  url: string;
  provider: 'local' | 's3';
  mediaType: 'image' | 'video';
  mimeType: string;
  sizeBytes: number;
  originalName: string;
  createdAt: string;
}

export interface BackendUploadResponseDTO {
  success: true;
  file: BackendUploadedFileDTO;
}

async function uploadMultipart(
  endpoint: '/api/uploads/image' | '/api/uploads/video',
  file: { uri?: string; blob?: Blob; name: string; type: string },
  token: string
): Promise<BackendUploadResponseDTO> {
  const formData = new FormData();

  if (file.blob) {
    formData.append('file', file.blob, file.name);
  } else if (file.uri) {
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);
  } else {
    throw new Error('No file URI or Blob provided for upload.');
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Upload failed (${res.status})`);
  }
  return data as BackendUploadResponseDTO;
}

export function uploadImageToBackend(
  file: { uri?: string; blob?: Blob; name: string; type: string },
  token: string
) {
  return uploadMultipart('/api/uploads/image', file, token);
}

export function uploadVideoToBackend(
  file: { uri?: string; blob?: Blob; name: string; type: string },
  token: string
) {
  return uploadMultipart('/api/uploads/video', file, token);
}

export async function deleteUploadedFile(
  fileId: string,
  token: string
): Promise<{ success: true; deletedId: string }> {
  const res = await fetch(`${API_BASE}/api/uploads/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Delete failed (${res.status})`);
  }
  return data as { success: true; deletedId: string };
}
