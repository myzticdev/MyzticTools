import { describe, expect, it } from 'vitest';
import { effectiveMetadata, emptyOpenGraphMetadata, generateMetadataHtml, hostnameFromUrl, isHttpUrl, isValidContentType, validateMetadata } from '../src/lib/openGraph';

describe('Open Graph metadata utilities', () => {
  it('accepts only absolute HTTP and HTTPS URLs', () => {
    expect(isHttpUrl('https://example.com/card.png')).toBe(true);
    expect(isHttpUrl('http://example.com')).toBe(true);
    expect(isHttpUrl('/card.png')).toBe(false);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('data:image/png;base64,abc')).toBe(false);
    expect(isHttpUrl('file:///card.png')).toBe(false);
  });

  it('uses Open Graph values as Twitter/X fallbacks', () => {
    const metadata = { ...emptyOpenGraphMetadata(), title: 'OG title', description: 'OG description', image: 'https://example.com/og.png', imageAlt: 'OG alt' };
    expect(effectiveMetadata(metadata)).toMatchObject({ effectiveTwitterTitle: 'OG title', effectiveTwitterDescription: 'OG description', effectiveTwitterImage: 'https://example.com/og.png', effectiveTwitterImageAlt: 'OG alt' });
  });

  it('prefers supplied Twitter/X overrides', () => {
    const metadata = { ...emptyOpenGraphMetadata(), title: 'OG', twitterTitle: 'Twitter', twitterDescription: 'Specific' };
    expect(effectiveMetadata(metadata)).toMatchObject({ effectiveTwitterTitle: 'Twitter', effectiveTwitterDescription: 'Specific' });
  });

  it('extracts hostnames without throwing on invalid values', () => {
    expect(hostnameFromUrl('https://news.example.com/story')).toBe('news.example.com');
    expect(hostnameFromUrl('not a url')).toBe('');
  });

  it('validates standard and custom content types', () => {
    expect(isValidContentType('website')).toBe(true);
    expect(isValidContentType('music.song')).toBe(true);
    expect(isValidContentType('product:item')).toBe(true);
    expect(isValidContentType('not valid')).toBe(false);
  });

  it('generates conventional escaped metadata', () => {
    const metadata = { ...emptyOpenGraphMetadata(), title: 'Cats & <Dogs>', description: 'A "social" page', url: 'https://example.com/page?a=1&b=2', siteName: 'Example', image: 'https://example.com/card.png', imageAlt: 'Two pets', imageWidth: '1200', imageHeight: '630', imageType: 'image/png', locale: 'en_US', alternateLocales: ['fr_FR'], twitterSite: '@example' };
    const html = generateMetadataHtml(metadata);
    expect(html).toContain('<title>Cats &amp; &lt;Dogs&gt;</title>');
    expect(html).toContain('href="https://example.com/page?a=1&amp;b=2"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:locale:alternate" content="fr_FR"');
    expect(html).toContain('name="twitter:title" content="Cats &amp; &lt;Dogs&gt;"');
  });

  it('omits empty optional tags', () => {
    const html = generateMetadataHtml({ ...emptyOpenGraphMetadata(), title: 'Only a title' });
    expect(html).not.toContain('og:image');
    expect(html).not.toContain('twitter:site');
  });

  it('omits rejected URL schemes from generated markup', () => {
    const html = generateMetadataHtml({ ...emptyOpenGraphMetadata(), title: 'Safe', url: 'file:///page', image: 'javascript:alert(1)', twitterImage: 'data:image/png;base64,x' });
    expect(html).not.toContain('file:');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('data:image');
  });

  it('warns for invalid URLs, missing dimensions, and long text', () => {
    const warnings = validateMetadata({ ...emptyOpenGraphMetadata(), title: 'x'.repeat(71), description: 'x'.repeat(201), url: 'file:///page', image: 'data:image/png;base64,x' });
    expect(warnings.join(' ')).toMatch(/page URL/);
    expect(warnings.join(' ')).toMatch(/Open Graph image/);
    expect(warnings.join(' ')).toMatch(/title is long/);
    expect(warnings.join(' ')).toMatch(/description is long/);
    const dimensionWarnings = validateMetadata({ ...emptyOpenGraphMetadata(), title: 'Title', description: 'Description', image: 'https://example.com/card.png' });
    expect(dimensionWarnings.join(' ')).toMatch(/dimensions/);
  });
});
