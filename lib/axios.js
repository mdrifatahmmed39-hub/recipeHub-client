const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function request(method, path, body) {
  const options = {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  };
  if (body !== undefined) options.body = JSON.stringify(body);

  const res = await fetch(`${API_URL}${path}`, options);

  let data;
  try { data = await res.json(); } catch { data = {}; }

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed: ${res.status}`);
    err.response = { status: res.status, data };
    throw err;
  }
  return { data };
}

const api = {
  get:    (path)         => request("GET",    path),
  post:   (path, body)   => request("POST",   path, body),
  put:    (path, body)   => request("PUT",    path, body),
  delete: (path)         => request("DELETE", path),
  patch:  (path, body)   => request("PATCH",  path, body),
};

export default api;

export async function fetchExpressUser(email, name = "", image = "") {
  if (!email) return null;
  try {
    const res = await fetch(`${API_URL}/api/auth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, name, image }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function refreshJwt(email, name = "", image = "") {
  await fetchExpressUser(email, name, image);
}
