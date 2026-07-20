export type RuleType = 'allow' | 'disallow';

export interface RobotsRule {
  type: RuleType;
  path: string;
}

export interface CrawlerGroup {
  userAgents: string[];
  rules: RobotsRule[];
  crawlDelay: string;
}

export interface RobotsConfig {
  groups: CrawlerGroup[];
  sitemaps: string[];
  host: string;
  comments: string[];
}

export interface ValidationIssue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  groupIndex?: number;
}

export interface ParseResult {
  config: RobotsConfig;
  issues: ValidationIssue[];
}

export const cleanConfig = (): RobotsConfig => ({
  groups: [{ userAgents: [''], rules: [], crawlDelay: '' }],
  sitemaps: [],
  host: '',
  comments: []
});

const containsLineBreak = (value: string): boolean => /[\r\n]/.test(value);
const normalizeComment = (comment: string): string => comment.trim().replace(/^#+\s*/, '');

export function validateRobotsConfig(config: RobotsConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (config.groups.length === 0) {
    issues.push({ severity: 'error', message: 'Add at least one crawler group.' });
  }

  config.groups.forEach((group, groupIndex) => {
    const label = `Group ${groupIndex + 1}`;
    const agents = group.userAgents.map((agent) => agent.trim()).filter(Boolean);
    if (agents.length === 0) {
      issues.push({ severity: 'error', message: `${label} needs at least one user-agent.`, groupIndex });
    }

    group.userAgents.forEach((agent) => {
      const value = agent.trim();
      if (containsLineBreak(agent) || value.includes(':')) {
        issues.push({ severity: 'error', message: `${label} has an invalid user-agent. Remove colons and line breaks.`, groupIndex });
      } else if (/\s/.test(value)) {
        issues.push({ severity: 'warning', message: `${label} has a user-agent containing spaces; verify the crawler token.`, groupIndex });
      }
    });

    group.rules.forEach((rule, ruleIndex) => {
      const value = rule.path.trim();
      if (containsLineBreak(rule.path)) {
        issues.push({ severity: 'error', message: `${label}, rule ${ruleIndex + 1} contains a line break.`, groupIndex });
      } else if (!value) {
        issues.push({ severity: 'warning', message: `${label}, rule ${ruleIndex + 1} is empty and will be omitted.`, groupIndex });
      } else if (!value.startsWith('/') && !value.startsWith('*')) {
        issues.push({ severity: 'warning', message: `${label}, rule ${ruleIndex + 1} usually should begin with / or *.`, groupIndex });
      }
    });

    const delay = group.crawlDelay.trim();
    if (containsLineBreak(group.crawlDelay)) {
      issues.push({ severity: 'error', message: `${label} has an invalid crawl-delay.`, groupIndex });
    } else if (delay && (!/^\d+(?:\.\d+)?$/.test(delay) || Number(delay) < 0)) {
      issues.push({ severity: 'error', message: `${label} crawl-delay must be zero or a positive number.`, groupIndex });
    } else if (delay) {
      issues.push({ severity: 'warning', message: `${label} uses Crawl-delay, which is not supported consistently by crawlers.`, groupIndex });
    }
  });

  config.sitemaps.forEach((sitemap, index) => {
    const value = sitemap.trim();
    if (!value) {
      issues.push({ severity: 'warning', message: `Sitemap ${index + 1} is empty and will be omitted.` });
      return;
    }
    if (containsLineBreak(sitemap)) {
      issues.push({ severity: 'error', message: `Sitemap ${index + 1} contains a line break.` });
      return;
    }
    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol) || url.hash) throw new Error('invalid');
    } catch {
      issues.push({ severity: 'error', message: `Sitemap ${index + 1} must be an absolute HTTP or HTTPS URL without a fragment.` });
    }
  });

  const host = config.host.trim();
  if (containsLineBreak(config.host)) {
    issues.push({ severity: 'error', message: 'Host contains a line break.' });
  } else if (host) {
    if (host.includes('://') || /[/?#\s]/.test(host) || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?::\d+)?$/i.test(host)) {
      issues.push({ severity: 'error', message: 'Host must be a hostname only, without a protocol, path, query, or fragment.' });
    }
    issues.push({ severity: 'warning', message: 'Host is a non-standard directive and is ignored by many crawlers.' });
  }

  config.comments.forEach((comment) => {
    if (containsLineBreak(comment)) {
      issues.push({ severity: 'error', message: 'Comments must use one editor row per line.' });
    }
  });

  if (!issues.some((issue) => issue.severity === 'error')) {
    issues.push({ severity: 'info', message: 'No blocking syntax problems found. Crawler behavior can still vary.' });
  }
  return issues;
}

export function generateRobotsTxt(config: RobotsConfig, preserveComments = true): string {
  const lines: string[] = [];
  if (preserveComments) {
    const comments = config.comments.filter((comment) => !containsLineBreak(comment)).map(normalizeComment).filter(Boolean);
    if (comments.length) {
      lines.push(...comments.map((comment) => `# ${comment}`), '');
    }
  }

  config.groups.forEach((group) => {
    const block: string[] = [];
    group.userAgents.map((agent) => agent.trim()).filter((agent) => Boolean(agent) && !containsLineBreak(agent) && !agent.includes(':')).forEach((agent) => block.push(`User-agent: ${agent}`));
    group.rules.forEach((rule) => {
      const path = rule.path.trim();
      if (path && !containsLineBreak(path)) block.push(`${rule.type === 'allow' ? 'Allow' : 'Disallow'}: ${path}`);
    });
    const delay = group.crawlDelay.trim();
    if (delay && !containsLineBreak(delay)) block.push(`Crawl-delay: ${delay}`);
    if (block.length) {
      if (lines.length && lines.at(-1) !== '') lines.push('');
      lines.push(...block, '');
    }
  });

  config.sitemaps.map((sitemap) => sitemap.trim()).filter((sitemap) => Boolean(sitemap) && !containsLineBreak(sitemap)).forEach((sitemap) => lines.push(`Sitemap: ${sitemap}`));
  if (config.host.trim() && !containsLineBreak(config.host)) lines.push(`Host: ${config.host.trim()}`);

  while (lines.at(-1) === '') lines.pop();
  return lines.length ? `${lines.join('\n')}\n` : '';
}

export function parseRobotsTxt(input: string): ParseResult {
  const config = cleanConfig();
  config.groups = [];
  const issues: ValidationIssue[] = [];
  let current: CrawlerGroup | null = null;

  input.split(/\r?\n/).forEach((rawLine, lineIndex) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('#')) {
      const comment = normalizeComment(trimmed);
      if (comment) config.comments.push(comment);
      return;
    }

    const commentAt = rawLine.indexOf('#');
    const directiveLine = (commentAt >= 0 ? rawLine.slice(0, commentAt) : rawLine).trim();
    if (commentAt >= 0) {
      const comment = normalizeComment(rawLine.slice(commentAt));
      if (comment) config.comments.push(comment);
    }
    if (!directiveLine) return;
    const separator = directiveLine.indexOf(':');
    if (separator < 0) {
      issues.push({ severity: 'error', message: `Line ${lineIndex + 1} is missing a colon.` });
      return;
    }

    const directive = directiveLine.slice(0, separator).trim().toLowerCase();
    const value = directiveLine.slice(separator + 1).trim();
    if (directive === 'user-agent') {
      if (!current || current.rules.length > 0 || current.crawlDelay) {
        current = { userAgents: [], rules: [], crawlDelay: '' };
        config.groups.push(current);
      }
      current.userAgents.push(value);
    } else if (directive === 'allow' || directive === 'disallow') {
      if (!current) {
        issues.push({ severity: 'error', message: `Line ${lineIndex + 1} has ${directive} before a user-agent.` });
      } else {
        current.rules.push({ type: directive, path: value });
      }
    } else if (directive === 'crawl-delay') {
      if (!current) issues.push({ severity: 'error', message: `Line ${lineIndex + 1} has crawl-delay before a user-agent.` });
      else current.crawlDelay = value;
    } else if (directive === 'sitemap') {
      config.sitemaps.push(value);
    } else if (directive === 'host') {
      config.host = value;
    } else {
      issues.push({ severity: 'warning', message: `Line ${lineIndex + 1} uses unsupported directive “${directiveLine.slice(0, separator).trim()}”; it was not imported.` });
    }
  });

  if (config.groups.length === 0) config.groups = cleanConfig().groups;
  return { config, issues: [...issues, ...validateRobotsConfig(config)] };
}
