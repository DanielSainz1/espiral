import type { Category } from '../lib/types';

export interface Service {
  id: string;
  name: string;
  category: Category;
  /** Key into BRAND_PATHS; absent = monogram tile. */
  logo?: string;
  /** Tile background and glyph colour. */
  bg: string;
  fg: string;
  /** Identifying colour used in charts and the mini calendar. */
  color: string;
  monogram?: string;
  aliases?: string[];
}

export const CATALOG: Service[] = [
  { id: 'netflix', name: 'Netflix', category: 'video', logo: 'netflix', bg: '#141414', fg: '#E50914', color: '#E50914' },
  { id: 'spotify', name: 'Spotify', category: 'musica', logo: 'spotify', bg: '#121212', fg: '#1ED760', color: '#1DB954' },
  { id: 'amazon-prime', name: 'Amazon Prime', category: 'video', logo: 'amazonprime', bg: '#00A8E1', fg: '#FFFFFF', color: '#00A8E1', aliases: ['prime', 'prime video', 'amazon'] },
  { id: 'disney-plus', name: 'Disney+', category: 'video', bg: '#0B2A82', fg: '#FFFFFF', color: '#1239B8', monogram: 'D+', aliases: ['disney', 'disney plus'] },
  { id: 'hbo-max', name: 'HBO Max', category: 'video', logo: 'hbomax', bg: '#0029E0', fg: '#FFFFFF', color: '#2A4BFF', aliases: ['hbo', 'max'] },
  { id: 'youtube-premium', name: 'YouTube Premium', category: 'video', logo: 'youtube', bg: '#FFFFFF', fg: '#FF0000', color: '#FF0000', aliases: ['youtube', 'yt premium', 'youtube music'] },
  { id: 'apple-music', name: 'Apple Music', category: 'musica', logo: 'applemusic', bg: '#FA243C', fg: '#FFFFFF', color: '#FA243C' },
  { id: 'icloud', name: 'iCloud+', category: 'nube', logo: 'icloud', bg: '#FFFFFF', fg: '#3693F3', color: '#3693F3', aliases: ['icloud', 'icloud plus'] },
  { id: 'google-one', name: 'Google One', category: 'nube', logo: 'google', bg: '#FFFFFF', fg: '#4285F4', color: '#4285F4', aliases: ['google drive', 'google'] },
  { id: 'chatgpt', name: 'ChatGPT', category: 'ia', logo: 'openai', bg: '#0D0D0D', fg: '#FFFFFF', color: '#10A37F', aliases: ['openai', 'chatgpt plus', 'gpt'] },
  { id: 'claude', name: 'Claude', category: 'ia', logo: 'claude', bg: '#D97757', fg: '#FFFFFF', color: '#D97757', aliases: ['anthropic', 'claude pro'] },
  { id: 'microsoft-365', name: 'Microsoft 365', category: 'software', logo: 'microsoftoffice', bg: '#D83B01', fg: '#FFFFFF', color: '#D83B01', aliases: ['office', 'office 365', 'microsoft'] },
  { id: 'adobe', name: 'Adobe', category: 'software', logo: 'adobecc', bg: '#DA1F26', fg: '#FFFFFF', color: '#DA1F26', aliases: ['creative cloud', 'photoshop', 'lightroom'] },
  { id: 'playstation-plus', name: 'PlayStation Plus', category: 'juegos', logo: 'playstation', bg: '#0070D1', fg: '#FFFFFF', color: '#0070D1', aliases: ['ps plus', 'playstation', 'psn'] },
  { id: 'xbox-game-pass', name: 'Xbox Game Pass', category: 'juegos', logo: 'xbox', bg: '#107C10', fg: '#FFFFFF', color: '#107C10', aliases: ['xbox', 'game pass'] },
  { id: 'dazn', name: 'DAZN', category: 'deporte', logo: 'dazn', bg: '#0C0C0C', fg: '#F8F8F5', color: '#3A3A36' },
  { id: 'movistar-plus', name: 'Movistar+', category: 'video', logo: 'movistar', bg: '#019DF4', fg: '#FFFFFF', color: '#019DF4', aliases: ['movistar', 'movistar plus'] },
  { id: 'canva', name: 'Canva', category: 'software', logo: 'canva', bg: '#00C4CC', fg: '#FFFFFF', color: '#00B5BD', aliases: ['canva pro'] },
  { id: 'apple-tv', name: 'Apple TV+', category: 'video', logo: 'appletv', bg: '#000000', fg: '#FFFFFF', color: '#4A4A4A', aliases: ['apple tv', 'appletv'] },
  { id: 'crunchyroll', name: 'Crunchyroll', category: 'video', logo: 'crunchyroll', bg: '#FF5E00', fg: '#FFFFFF', color: '#FF5E00' },
  { id: 'paramount-plus', name: 'Paramount+', category: 'video', logo: 'paramountplus', bg: '#0064FF', fg: '#FFFFFF', color: '#0064FF', aliases: ['paramount'] },
  { id: 'twitch', name: 'Twitch', category: 'video', logo: 'twitch', bg: '#9146FF', fg: '#FFFFFF', color: '#9146FF', aliases: ['twitch turbo'] },
  { id: 'tidal', name: 'Tidal', category: 'musica', logo: 'tidal', bg: '#000000', fg: '#FFFFFF', color: '#2B2B2B' },
  { id: 'deezer', name: 'Deezer', category: 'musica', logo: 'deezer', bg: '#A238FF', fg: '#FFFFFF', color: '#A238FF' },
  { id: 'audible', name: 'Audible', category: 'musica', logo: 'audible', bg: '#F8991C', fg: '#FFFFFF', color: '#F8991C' },
  { id: 'dropbox', name: 'Dropbox', category: 'nube', logo: 'dropbox', bg: '#0061FF', fg: '#FFFFFF', color: '#0061FF' },
  { id: 'notion', name: 'Notion', category: 'software', logo: 'notion', bg: '#FFFFFF', fg: '#000000', color: '#37352F' },
  { id: 'figma', name: 'Figma', category: 'software', logo: 'figma', bg: '#1E1E1E', fg: '#FFFFFF', color: '#F24E1E' },
  { id: 'github', name: 'GitHub', category: 'software', logo: 'github', bg: '#181717', fg: '#FFFFFF', color: '#24292F', aliases: ['github copilot', 'copilot'] },
  { id: 'nordvpn', name: 'NordVPN', category: 'software', logo: 'nordvpn', bg: '#4687FF', fg: '#FFFFFF', color: '#4687FF', aliases: ['nord'] },
  { id: 'revolut', name: 'Revolut', category: 'finanzas', logo: 'revolut', bg: '#191C1F', fg: '#FFFFFF', color: '#191C1F', aliases: ['revolut plus', 'revolut premium', 'revolut metal', 'revolut ultra'] },
  { id: 'duolingo', name: 'Duolingo', category: 'otros', logo: 'duolingo', bg: '#58CC02', fg: '#FFFFFF', color: '#58CC02', aliases: ['duolingo super'] },
  { id: 'strava', name: 'Strava', category: 'deporte', logo: 'strava', bg: '#FC4C02', fg: '#FFFFFF', color: '#FC4C02' },
];

export const SERVICE_BY_ID = new Map(CATALOG.map((s) => [s.id, s]));

export const CATEGORY_LABEL: Record<Category, string> = {
  video: 'Vídeo y TV',
  musica: 'Música y audio',
  nube: 'Almacenamiento',
  ia: 'Inteligencia artificial',
  software: 'Software',
  juegos: 'Videojuegos',
  deporte: 'Deporte',
  finanzas: 'Finanzas',
  otros: 'Otros',
};

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\+/g, ' plus').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** Exact recognition of a typed name ("netflix", "Disney Plus", "office 365"…). */
export function recognizeService(name: string): Service | undefined {
  const q = normalize(name);
  if (!q) return undefined;
  return CATALOG.find((s) => normalize(s.name) === q || s.aliases?.some((a) => normalize(a) === q));
}

/** Fuzzy search for the quick-add grid. */
export function searchServices(query: string): Service[] {
  const q = normalize(query);
  if (!q) return CATALOG;
  return CATALOG.filter((s) => [s.name, ...(s.aliases ?? [])].some((n) => normalize(n).includes(q) || normalize(n).split(' ').some((w) => w.startsWith(q))));
}

export const PALETTE = ['#D94F3D', '#E8913A', '#D6B23A', '#4E9A5B', '#2F8F8A', '#3A6FD8', '#6B5BD2', '#B0508F', '#6F6A63', '#2B2926'];
