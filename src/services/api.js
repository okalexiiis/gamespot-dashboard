function getHeaders() {
  const token = localStorage.getItem('gs_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

function getBase() {
  return localStorage.getItem('gs_api_url') || 'http://localhost:3000/api/v1';
}

async function request(method, path, body) {
  const res = await fetch(getBase() + path, {
    method,
    headers: getHeaders(),
    body: body != null ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const j = await res.json();
      msg = j.message || j.error || msg;
      if (j.errors?.length) {
        msg += ': ' + j.errors.map(e => `${e.path || '?'} – ${e.message}`).join('; ');
      }
    } catch {}
    throw new Error(msg);
  }
  const response = await res.json().catch(() => null);
  console.log('request', method, path, body, '=>', res.status);
  console.log('request response', response);
  return res.status === 204 ? null : response
}

async function uploadToR2(presignedUrl, file) {
  const res = await fetch(presignedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!res.ok) throw new Error(`R2 upload failed: ${res.status}`);
}

export const api = {
  get:           (path)             => request('GET',    path),
  post:          (path, body)       => request('POST',   path, body),
  put:           (path, body)       => request('PUT',    path, body),
  patch:         (path, body)       => request('PATCH',  path, body),
  delete:        (path, body)       => request('DELETE', path, body),
  presign:       (filename, contentType, folder) =>
                   request('POST', '/upload/presign', { filename, contentType, folder }),
  uploadToR2,
};
