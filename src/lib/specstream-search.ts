const ENDPOINT = 'https://api.specstream.ai/v1/web-search';

interface RawSource {
  url?: string;
  title?: string;
  snippet?: string;
  highlights?: string[];
  published?: string | null;
}

export interface SpecStreamSource {
  title: string;
  snippet: string;
  url: string;
  published: string;
}

/** SpecStream 联网搜索（Fast 模式），返回 { sources } 供格式化使用 */
export async function searchSpecStream(
  query: string,
  apiKey: string,
  num = 5,
  signal?: AbortSignal
): Promise<{ sources: SpecStreamSource[] }> {
  if (!apiKey) throw new Error('SpecStream API Key 未配置');

  const params = new URLSearchParams({
    q: query,
    num: String(num),
    speed: 'fast',
  });
  const response = await fetch(`${ENDPOINT}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
    signal,
  });
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.error?.message;
    throw new Error(
      `SpecStream API error: ${
        typeof message === 'string' && message ? message : response.status
      }`
    );
  }

  const items: RawSource[] = Array.isArray(body?.data?.sources)
    ? body.data.sources
    : [];
  return {
    sources: items
      .filter((item) => typeof item?.url === 'string' && item.url)
      .map((item) => ({
        title: item.title || '',
        snippet:
          item.snippet ||
          (Array.isArray(item.highlights) ? item.highlights.join(' ') : ''),
        url: item.url as string,
        published: item.published || '',
      })),
  };
}
