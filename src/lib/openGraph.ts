export type OpenGraphMetadata = {
  title: string;
  description: string;
  url: string;
  siteName: string;
  type: string;
  image: string;
  imageAlt: string;
  imageWidth: string;
  imageHeight: string;
  imageType: string;
  locale: string;
  alternateLocales: string[];
  twitterCard: 'summary' | 'summary_large_image';
  twitterCreator: string;
  twitterSite: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
};

export type EffectiveMetadata = OpenGraphMetadata & {
  effectiveTwitterTitle: string;
  effectiveTwitterDescription: string;
  effectiveTwitterImage: string;
  effectiveTwitterImageAlt: string;
  hostname: string;
};

export type ParsedMetadata = {
  metadata: Partial<OpenGraphMetadata>;
  duplicates: Array<{ key: string; values: string[] }>;
  warnings: string[];
};

export const emptyOpenGraphMetadata = (): OpenGraphMetadata => ({
  title: '', description: '', url: '', siteName: '', type: 'website', image: '', imageAlt: '',
  imageWidth: '', imageHeight: '', imageType: '', locale: '', alternateLocales: [],
  twitterCard: 'summary_large_image', twitterCreator: '', twitterSite: '', twitterTitle: '',
  twitterDescription: '', twitterImage: '', twitterImageAlt: ''
});

export const isHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isValidContentType = (value: string): boolean => /^[A-Za-z][A-Za-z0-9._:-]*$/.test(value.trim());

export const hostnameFromUrl = (value: string): string => {
  try { return new URL(value).hostname; } catch { return ''; }
};

export const effectiveMetadata = (metadata: OpenGraphMetadata): EffectiveMetadata => ({
  ...metadata,
  effectiveTwitterTitle: metadata.twitterTitle.trim() || metadata.title,
  effectiveTwitterDescription: metadata.twitterDescription.trim() || metadata.description,
  effectiveTwitterImage: metadata.twitterImage.trim() || metadata.image,
  effectiveTwitterImageAlt: metadata.twitterImageAlt.trim() || metadata.imageAlt,
  hostname: hostnameFromUrl(metadata.url)
});

const escapeHtml = (value: string): string => value
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

export const generateMetadataHtml = (metadata: OpenGraphMetadata): string => {
  const lines: string[] = [];
  const element = (attribute: 'name' | 'property', key: string, value: string) => {
    if (value.trim()) lines.push(`<meta ${attribute}="${key}" content="${escapeHtml(value.trim())}">`);
  };
  if (metadata.title.trim()) lines.push(`<title>${escapeHtml(metadata.title.trim())}</title>`);
  element('name', 'description', metadata.description);
  if (isHttpUrl(metadata.url.trim())) lines.push(`<link rel="canonical" href="${escapeHtml(metadata.url.trim())}">`);
  if (lines.length) lines.push('');
  element('property', 'og:type', isValidContentType(metadata.type) ? metadata.type : '');
  element('property', 'og:title', metadata.title);
  element('property', 'og:description', metadata.description);
  element('property', 'og:url', isHttpUrl(metadata.url.trim()) ? metadata.url : '');
  element('property', 'og:site_name', metadata.siteName);
  const validOgImage = isHttpUrl(metadata.image.trim());
  element('property', 'og:image', validOgImage ? metadata.image : '');
  element('property', 'og:image:alt', validOgImage ? metadata.imageAlt : '');
  element('property', 'og:image:width', validOgImage ? metadata.imageWidth : '');
  element('property', 'og:image:height', validOgImage ? metadata.imageHeight : '');
  element('property', 'og:image:type', validOgImage ? metadata.imageType : '');
  element('property', 'og:locale', metadata.locale);
  metadata.alternateLocales.filter(Boolean).forEach((locale) => element('property', 'og:locale:alternate', locale));
  if (lines.at(-1) !== '') lines.push('');
  const effective = effectiveMetadata(metadata);
  element('name', 'twitter:card', metadata.twitterCard);
  element('name', 'twitter:site', metadata.twitterSite);
  element('name', 'twitter:creator', metadata.twitterCreator);
  element('name', 'twitter:title', effective.effectiveTwitterTitle);
  element('name', 'twitter:description', effective.effectiveTwitterDescription);
  const validTwitterImage = isHttpUrl(effective.effectiveTwitterImage.trim());
  element('name', 'twitter:image', validTwitterImage ? effective.effectiveTwitterImage : '');
  element('name', 'twitter:image:alt', validTwitterImage ? effective.effectiveTwitterImageAlt : '');
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

export const validateMetadata = (metadata: OpenGraphMetadata): string[] => {
  const warnings: string[] = [];
  if (!metadata.title.trim()) warnings.push('Add a page title so shared links have a clear heading.');
  if (!metadata.description.trim()) warnings.push('Add a page description to give the preview useful context.');
  if (metadata.url.trim() && !isHttpUrl(metadata.url.trim())) warnings.push('The page URL must be an absolute HTTP or HTTPS URL.');
  if (metadata.image.trim() && !isHttpUrl(metadata.image.trim())) warnings.push('The Open Graph image must be an absolute HTTP or HTTPS URL.');
  if (metadata.twitterImage.trim() && !isHttpUrl(metadata.twitterImage.trim())) warnings.push('The Twitter/X image must be an absolute HTTP or HTTPS URL.');
  if (!isValidContentType(metadata.type)) warnings.push('Content type must start with a letter and use only letters, numbers, dots, underscores, colons, or hyphens.');
  if ((isHttpUrl(metadata.image.trim()) || isHttpUrl(metadata.twitterImage.trim())) && (!metadata.imageWidth.trim() || !metadata.imageHeight.trim())) warnings.push('Image dimensions are missing. Supplying width and height can help consumers reserve the correct space.');
  if (metadata.title.length > 70) warnings.push('The page title is long and may be visually truncated in some previews.');
  if (metadata.description.length > 200) warnings.push('The page description is long and may be visually truncated in some previews.');
  if (metadata.imageWidth && (!/^\d+$/.test(metadata.imageWidth) || Number(metadata.imageWidth) <= 0)) warnings.push('Image width must be a positive whole number.');
  if (metadata.imageHeight && (!/^\d+$/.test(metadata.imageHeight) || Number(metadata.imageHeight) <= 0)) warnings.push('Image height must be a positive whole number.');
  return warnings;
};

export const parseMetadataDocument = (document: Document): ParsedMetadata => {
  const values = new Map<string, string[]>();
  const add = (key: string, value: string | null) => {
    const cleanKey = key.trim().toLowerCase();
    const cleanValue = value?.trim() ?? '';
    if (!cleanKey || !cleanValue) return;
    values.set(cleanKey, [...(values.get(cleanKey) ?? []), cleanValue]);
  };

  document.querySelectorAll('meta').forEach((meta) => {
    const key = meta.getAttribute('property') || meta.getAttribute('name');
    if (key) add(key, meta.getAttribute('content'));
  });
  document.querySelectorAll('link[rel]').forEach((link) => {
    const rel = (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/);
    if (rel.includes('canonical')) add('canonical', link.getAttribute('href'));
  });
  const title = document.querySelector('title')?.textContent?.trim();
  if (title) add('html:title', title);

  const first = (...keys: string[]) => keys.flatMap((key) => values.get(key) ?? []).find(Boolean) ?? '';
  const metadata: Partial<OpenGraphMetadata> = {
    title: first('og:title', 'html:title'), description: first('og:description', 'description'),
    url: first('og:url', 'canonical'), siteName: first('og:site_name'), type: first('og:type') || 'website',
    image: first('og:image', 'og:image:secure_url'), imageAlt: first('og:image:alt'),
    imageWidth: first('og:image:width'), imageHeight: first('og:image:height'), imageType: first('og:image:type'),
    locale: first('og:locale'), alternateLocales: values.get('og:locale:alternate') ?? [],
    twitterCard: (first('twitter:card') === 'summary' ? 'summary' : 'summary_large_image'),
    twitterCreator: first('twitter:creator'), twitterSite: first('twitter:site'),
    twitterTitle: first('twitter:title'), twitterDescription: first('twitter:description'),
    twitterImage: first('twitter:image'), twitterImageAlt: first('twitter:image:alt')
  };
  const duplicates = [...values.entries()]
    .filter(([, entries]) => entries.length > 1)
    .map(([key, entries]) => ({ key, values: entries }));
  const warnings: string[] = [];
  if (!document.querySelector('head')) warnings.push('No explicit <head> element was found; the browser parser inferred a document structure.');
  if (!metadata.title) warnings.push('No title or og:title value was found.');
  if (!metadata.description) warnings.push('No description or og:description value was found.');
  if (!values.has('og:title') && !values.has('og:description')) warnings.push('No Open Graph title or description tags were found.');
  if (duplicates.length) warnings.push('Duplicate metadata was found. The first non-empty value in document order populated each editor field.');
  return { metadata, duplicates, warnings };
};
