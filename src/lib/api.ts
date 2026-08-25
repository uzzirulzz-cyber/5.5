export async function apiFetch<T = any>(url: string, options?: RequestInit): Promise<T> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      let errMessage = `HTTP error ${res.status}`;
      try {
        const errorJson = await res.json();
        if (errorJson.error || errorJson.message) {
          errMessage = errorJson.error || errorJson.message;
        }
      } catch {
        // use status text
      }
      throw new Error(errMessage);
    }

    return (await res.json()) as T;
  } catch (err: any) {
    console.error(`API Error on ${url}:`, err);
    throw err;
  }
}
