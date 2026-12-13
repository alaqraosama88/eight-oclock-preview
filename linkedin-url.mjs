// Limit editable featured links to LinkedIn's public post routes.
export function publicPostLink(input) {
  if (typeof input !== 'string' || input.length > 2048) return '';
  let u;
  try { u = new URL(input); } catch { return ''; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port ||
      !['www.linkedin.com','linkedin.com'].includes(u.hostname)) return '';
  const path = u.pathname.replace(/\/$/, '');
  if (!/^\/feed\/update\/urn:li:(?:activity|share|ugcPost):\d+$/i.test(path) &&
      !/^\/posts\/[a-zA-Z0-9_%.-]+[_-](?:activity|ugcPost|share)-\d+(?:-[a-zA-Z0-9_-]+)?$/i.test(path)) return '';
  return 'https://www.linkedin.com'+path+'/eight-oclock-preview/ar.html';
}
