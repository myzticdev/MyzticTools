const normalizePath = (path: string): string => path.replace(/^\/+/, '');

export const withBase = (path = ''): string => {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${normalizePath(path)}`;
};
