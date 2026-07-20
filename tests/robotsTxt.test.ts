import { describe, expect, it } from 'vitest';
import { cleanConfig, generateRobotsTxt, parseRobotsTxt, validateRobotsConfig, type RobotsConfig } from '../src/lib/robotsTxt';

const example = (): RobotsConfig => ({
  groups: [{
    userAgents: ['*'],
    rules: [{ type: 'allow', path: '/' }, { type: 'disallow', path: '/admin/' }],
    crawlDelay: ''
  }],
  sitemaps: ['https://example.com/sitemap.xml'],
  host: '',
  comments: []
});

describe('robots.txt generation', () => {
  it('uses conventional directive order and spacing', () => {
    expect(generateRobotsTxt(example())).toBe('User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: https://example.com/sitemap.xml\n');
  });

  it('supports multiple agents, groups, delay, host, and comments', () => {
    const config = example();
    config.comments = ['Generated for example.com'];
    config.groups[0].userAgents.push('ExampleBot');
    config.groups.push({ userAgents: ['OtherBot'], rules: [{ type: 'disallow', path: '/' }], crawlDelay: '2.5' });
    config.host = 'example.com';
    const output = generateRobotsTxt(config);
    expect(output).toContain('# Generated for example.com\n\nUser-agent: *\nUser-agent: ExampleBot');
    expect(output).toContain('\n\nUser-agent: OtherBot\nDisallow: /\nCrawl-delay: 2.5');
    expect(output).toMatch(/Sitemap: https:\/\/example.com\/sitemap.xml\nHost: example.com\n$/);
  });

  it('can omit imported comments', () => {
    const config = example();
    config.comments = ['keep me'];
    expect(generateRobotsTxt(config, false)).not.toContain('#');
  });

  it('omits blank rows and never emits an undefined directive', () => {
    const config = cleanConfig();
    config.groups[0].userAgents = ['*', '  '];
    config.groups[0].rules = [{ type: 'disallow', path: '' }];
    expect(generateRobotsTxt(config)).toBe('User-agent: *\n');
  });
});

describe('robots.txt validation', () => {
  it('accepts a normal public-site configuration', () => {
    const issues = validateRobotsConfig(example());
    expect(issues.some((issue) => issue.severity === 'error')).toBe(false);
    expect(issues.some((issue) => issue.severity === 'info')).toBe(true);
  });

  it('rejects directive injection through editor values', () => {
    const config = example();
    config.groups[0].userAgents = ['*\nDisallow: /'];
    config.groups[0].rules[0].path = '/\nSitemap: https://evil.example';
    config.comments = ['safe\nSitemap: https://evil.example/map.xml'];
    expect(validateRobotsConfig(config).filter((issue) => issue.severity === 'error')).toHaveLength(3);
    expect(generateRobotsTxt(config)).not.toContain('evil.example');
  });

  it('validates sitemap URLs and host syntax', () => {
    const config = example();
    config.sitemaps = ['sitemap.xml', 'ftp://example.com/map.xml', 'https://example.com/map.xml#part'];
    config.host = 'https://example.com/path';
    const messages = validateRobotsConfig(config).map((issue) => issue.message);
    expect(messages.filter((message) => message.startsWith('Sitemap'))).toHaveLength(3);
    expect(messages).toContain('Host must be a hostname only, without a protocol, path, query, or fragment.');
  });

  it('warns about compatibility-sensitive directives and suspicious paths', () => {
    const config = example();
    config.groups[0].rules[0].path = 'private/';
    config.groups[0].crawlDelay = '4';
    config.host = 'example.com';
    const warnings = validateRobotsConfig(config).filter((issue) => issue.severity === 'warning');
    expect(warnings.some((issue) => issue.message.includes('begin with'))).toBe(true);
    expect(warnings.some((issue) => issue.message.includes('Crawl-delay'))).toBe(true);
    expect(warnings.some((issue) => issue.message.includes('non-standard'))).toBe(true);
  });
});

describe('robots.txt import', () => {
  it('parses groups, globals, and comments', () => {
    const source = '# Existing rules\nUser-agent: *\nUser-agent: ExampleBot\nAllow: /\nDisallow: /private/ # private area\n\nUser-agent: SlowBot\nCrawl-delay: 3\nSitemap: https://example.com/sitemap.xml\nHost: example.com';
    const result = parseRobotsTxt(source);
    expect(result.config.groups).toHaveLength(2);
    expect(result.config.groups[0].userAgents).toEqual(['*', 'ExampleBot']);
    expect(result.config.groups[0].rules[1]).toEqual({ type: 'disallow', path: '/private/' });
    expect(result.config.groups[1].crawlDelay).toBe('3');
    expect(result.config.comments).toEqual(['Existing rules', 'private area']);
    expect(result.config.sitemaps).toEqual(['https://example.com/sitemap.xml']);
  });

  it('reports malformed and unsupported directives without crashing', () => {
    const result = parseRobotsTxt('Disallow: /early\nUser-agent *\nNoindex: /old');
    expect(result.issues.some((issue) => issue.message.includes('before a user-agent'))).toBe(true);
    expect(result.issues.some((issue) => issue.message.includes('missing a colon'))).toBe(true);
    expect(result.issues.some((issue) => issue.message.includes('unsupported directive'))).toBe(true);
    expect(result.config.groups).toHaveLength(1);
  });
});
