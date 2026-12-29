let basePath = '/indiecraft/';
let siteOrigin = 'https://indiecraft.example';

export function normalizeBase(value) {
  const trimmed = String(value || '/').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

export function setBase(value) {
  basePath = normalizeBase(value);
  return basePath;
}

export function getBase() {
  return basePath;
}

export function setSiteUrl(value) {
  siteOrigin = String(value || 'https://indiecraft.example').replace(/\/+$/, '');
  return siteOrigin;
}

export function getSiteUrl() {
  return siteOrigin;
}

export function link(path = '/') {
  const value = String(path || '/');
  if (/^(https?:|mailto:|tel:|data:|#)/i.test(value)) return value;
  const clean = value.startsWith('/') ? value.slice(1) : value;
  return `${basePath}${clean}`;
}

export const asset = link;

export function canonicalUrl(path = '/') {
  return `${siteOrigin}${link(path)}`;
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function joinClasses(...items) {
  return items.filter(Boolean).join(' ');
}
