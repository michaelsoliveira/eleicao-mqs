import { getAccessToken } from "@/lib/auth";

const base = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : "Erro inesperado na requisição";
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAccessToken();
  const isFormData = init?.body instanceof FormData;

  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      ...(!isFormData && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init?.headers,
    },
  });

  const body = await parseBody(res);

  if (!res.ok) {
    throw new ApiError(res.status, body);
  }

  return body as T;
}

api.get = <T>(path: string, init?: RequestInit) =>
  api<T>(path, { ...init, method: "GET" });

api.post = <T>(path: string, data?: unknown, init?: RequestInit) =>
  api<T>(path, {
    ...init,
    method: "POST",
    body: data instanceof FormData ? data : JSON.stringify(data),
  });

api.put = <T>(path: string, data?: unknown, init?: RequestInit) =>
  api<T>(path, {
    ...init,
    method: "PUT",
    body: data instanceof FormData ? data : JSON.stringify(data),
  });

api.patch = <T>(path: string, data?: unknown, init?: RequestInit) =>
  api<T>(path, {
    ...init,
    method: "PATCH",
    body: data instanceof FormData ? data : JSON.stringify(data),
  });

api.delete = <T>(path: string, init?: RequestInit) =>
  api<T>(path, { ...init, method: "DELETE" });
