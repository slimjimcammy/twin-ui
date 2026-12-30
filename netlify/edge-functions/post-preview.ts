// Apps that preview links don't run the site's code. This adds each post's
// title, description and picture to the page itself, so texted links show them.

type Preview = { title: string; description: string };

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

async function getPreview(url: URL): Promise<Preview | null> {
  try {
    const res = await fetch(new URL(`/api${url.pathname}/preview`, url), {
      // Don't hold up the page while a sleeping backend wakes.
      signal: AbortSignal.timeout(3000),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async (
  request: Request,
  context: { next: () => Promise<Response> }
) => {
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/\/+$/, "");
  if (!/^\/posts\/\d+$/.test(url.pathname)) return;

  const [page, preview] = await Promise.all([context.next(), getPreview(url)]);
  if (!preview || !page.headers.get("content-type")?.includes("text/html")) {
    return page;
  }

  const title = escapeHtml(preview.title);
  const description = escapeHtml(preview.description);
  const link = escapeHtml(`${url.origin}${url.pathname}`);
  const image = escapeHtml(`${url.origin}/api${url.pathname}/preview.jpg`);
  const tags = `<meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta name="description" content="${description}" />
    <meta property="og:url" content="${link}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>`;

  // Keep a single title and image so preview clients never pick the default logo first.
  const html = (await page.text())
    .replace(/<meta\b[^>]*\bdata-default-preview\b[^>]*>/gi, "")
    .replace("</head>", () => tags);
  const headers = new Headers(page.headers);
  headers.delete("content-length");
  headers.delete("etag");
  return new Response(html, { status: page.status, headers });
};

export const config = { path: "/posts/*" };
