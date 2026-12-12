import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export interface Contestant {
  id: string;
  name: string;
  nickname?: string;
  timeSeconds: number;
  drink: string;
  eventDate: string;
  photoUrl?: string;
}

export interface PaidContestant {
  id: string;
  name: string;
  nickname?: string;
  beersCount: number;
  drink: string;
  eventDate: string;
  photoUrl?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  type: "image" | "video";
  url: string;
  mobileUrl?: string;
  tag: string;
}

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "google_maps"
  | "whatsapp"
  | "tiktok"
  | "youtube"
  | "web";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface SocialConfig {
  locationText: string;
  description: string;
  links: SocialLink[];
}

export type GalleryTransition = "slide" | "fade" | "zoom";

export interface GallerySettings {
  intervalSeconds: number;
  transition: GalleryTransition;
  showOverlay: boolean;
  showLeaderboardSlide: boolean;
}

export interface ChallengeConfig {
  badge: string;
  title: string;
  description: string;
  emptyMessage: string;
  beerCategories?: string[];
}

export interface StopwatchConfig {
  enabled: boolean;
  defaultMode: "stopwatch" | "countdown";
  countdownSeconds: number;
  stopwatchLabel: string;
  countdownLabel: string;
}

export interface BannerConfig {
  marqueeText: string;
  address: string;
  hours: string;
  whatsappNumber: string;
  whatsappUrl: string;
}

export interface EventItem {
  id: string;
  name: string;
  /** Local Bogota time, format YYYY-MM-DDTHH:mm */
  startsAt: string;
  /** Optional local Bogota end time, format YYYY-MM-DDTHH:mm */
  endsAt?: string;
  location: string;
  price: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  /** Gallery item that holds this event's flyer (image lives only in the gallery) */
  galleryItemId?: string;
  active: boolean;
}

export interface EventsSettings {
  enabled: boolean;
  title: string;
  subtitle: string;
}

export interface MemberVisit {
  id: string;
  amount: number;
  note?: string;
  date: string;
}

export interface RewardRedemption {
  id: string;
  rewardId: string;
  rewardTitle: string;
  date: string;
  note?: string;
}

export interface Member {
  id: string;
  name: string;
  whatsapp: string;
  nickname?: string;
  createdAt: string;
  visits: MemberVisit[];
  redemptions: RewardRedemption[];
}

export interface RewardRule {
  id: string;
  title: string;
  description: string;
  type: "visits" | "spend";
  threshold: number;
  active: boolean;
  /** true = every X visits/spend; false = once per cycle until stats reset */
  repeatable?: boolean;
}

export interface MemberLevelDefinition {
  id: string;
  name: string;
  minVisits: number;
  minSpend: number;
  description: string;
  color: string;
}

export const DEFAULT_MEMBER_LEVELS: MemberLevelDefinition[] = [
  {
    id: "bronce",
    name: "Bronce",
    minVisits: 0,
    minSpend: 0,
    description: "Nivel inicial al registrarte en el Club Sunset.",
    color: "text-orange-300 border-orange-500/40 bg-orange-500/10",
  },
  {
    id: "plata",
    name: "Plata",
    minVisits: 4,
    minSpend: 200000,
    description: "Al completar 4 visitas o $200.000 COP acumulados.",
    color: "text-zinc-200 border-zinc-400/40 bg-zinc-400/10",
  },
  {
    id: "oro",
    name: "Oro VIP",
    minVisits: 8,
    minSpend: 500000,
    description: "Al completar 8 visitas o $500.000 COP acumulados.",
    color: "text-amber-300 border-amber-400/40 bg-amber-400/10",
  },
  {
    id: "legend",
    name: "Sunset Legend",
    minVisits: 15,
    minSpend: 1000000,
    description: "Nivel máximo: 15 visitas o $1.000.000 COP acumulados.",
    color: "text-rose-400 border-rose-500/40 bg-rose-500/10",
  },
];

export interface LoyaltySettings {
  enabled: boolean;
  title: string;
  subtitle: string;
  rewards: RewardRule[];
  levels: MemberLevelDefinition[];
}

export const DEFAULT_LOYALTY_SETTINGS: LoyaltySettings = {
  enabled: true,
  title: "CLUB DE AFILIADOS SUNSET",
  subtitle: "Acumula visitas y consumos en Sunset Bar para desbloquear premios exclusivos.",
  levels: DEFAULT_MEMBER_LEVELS,
  rewards: [
    {
      id: "rw-visits-5",
      title: "1 Cerveza Helada Gratis",
      description: "Al completar 5 visitas registradas en barra.",
      type: "visits",
      threshold: 5,
      active: true,
    },
    {
      id: "rw-visits-10",
      title: "Cubetazo de Cervezas",
      description: "Al completar 10 visitas registradas en barra.",
      type: "visits",
      threshold: 10,
      active: true,
    },
    {
      id: "rw-spend-300k",
      title: "Premio VIP Sunset",
      description: "Al acumular $300.000 COP en consumos.",
      type: "spend",
      threshold: 300000,
      active: true,
    },
  ],
};

export const DEFAULT_EVENTS_SETTINGS: EventsSettings = {
  enabled: true,
  title: "PRÓXIMOS EVENTOS",
  subtitle: "",
};

export interface Database {
  paidContestants: PaidContestant[];
  paidChallenge: ChallengeConfig;
  contestants: Contestant[];
  gallery: GalleryItem[];
  gallerySettings: GallerySettings;
  challenge: ChallengeConfig;
  stopwatch: StopwatchConfig;
  banner: BannerConfig;
  events: EventItem[];
  eventsSettings: EventsSettings;
  socials: SocialConfig;
  members: Member[];
  loyaltySettings: LoyaltySettings;
}

export const DEFAULT_BANNER: BannerConfig = {
  marqueeText:
    "SUNSET BAR SANTA MARTA · CERVEZA HELADA · BUENA MÚSICA · BEER CHALLENGE · TARDES CON AMIGOS · NOCHES INOLVIDABLES ·",
  address: "Calle 44, Urb. Tayrona, Tamaca (cerca al Barrio del Líbano)",
  hours: "Jueves a Domingo · 4:00 PM – 12:00 AM",
  whatsappNumber: "318 911 3209",
  whatsappUrl: "https://wa.me/573189113209",
};

export const DEFAULT_STOPWATCH: StopwatchConfig = {
  enabled: true,
  defaultMode: "stopwatch",
  countdownSeconds: 60,
  stopwatchLabel: "Record Time (00:00.000)",
  countdownLabel: "Reto 1 Minuto ($50K)",
};

export const DEFAULT_PAID_CHALLENGE: ChallengeConfig = {
  badge: "Inscripción $50K · 1 Minuto",
  title: "BEER CHALLENGE OFICIAL",
  description:
    "Evento oficial con inscripción de $50.000 COP. Gana quien logre tomar más cervezas en 1 minuto.",
  emptyMessage: "¡INSCRÍBETE EN BARRA Y MARCA EL RÉCORD DE 1 MINUTO!",
};

export const DEFAULT_CHALLENGE: ChallengeConfig = {
  badge: "Beer Challenge Oficial",
  title: "RECORD TIME",
  description:
    "Los tiempos más rápidos registrados en vivo en Sunset Bar. ¿Crees que puedes superar el récord actual?",
  emptyMessage: "¡SÉ EL PRIMERO EN MARCAR EL RÉCORD!",
  beerCategories: ["Águila", "Club Colombia", "Corona"],
};

export const DEFAULT_GALLERY_SETTINGS: GallerySettings = {
  intervalSeconds: 5,
  transition: "slide",
  showOverlay: true,
  showLeaderboardSlide: true,
};

export const DEFAULT_SOCIALS: SocialConfig = {
  locationText: "Santa Marta, Colombia",
  description:
    "Entérate de los próximos eventos, retos de cerveza en vivo, DJs invitados y promociones de atardecer en nuestras redes oficiales.",
  links: [
    {
      id: "s-ig",
      platform: "instagram",
      label: "@sunsetbar_santamarta",
      url: "https://instagram.com/sunsetbar_santamarta",
    },
    {
      id: "s-fb",
      platform: "facebook",
      label: "Sunset Bar Santa Marta",
      url: "https://facebook.com",
    },
    {
      id: "s-maps",
      platform: "google_maps",
      label: "Cómo llegar — Santa Marta",
      url: "https://maps.google.com/?q=Santa+Marta+Colombia",
    },
    {
      id: "s-wa",
      platform: "whatsapp",
      label: "Reservas y eventos",
      url: "https://wa.me/",
    },
    {
      id: "s-tt",
      platform: "tiktok",
      label: "Videos de los retos Record Time",
      url: "https://tiktok.com",
    },
  ],
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "sunset-bar.json");

const INITIAL_DATA: Database = {
  paidContestants: [],
  paidChallenge: DEFAULT_PAID_CHALLENGE,
  contestants: [
    {
      id: "c1",
      name: "Mateo Mendoza",
      nickname: "El Relámpago",
      timeSeconds: 3.42,
      drink: "Club Colombia Dorada 330ml",
      eventDate: "2026-12-05",
    },
    {
      id: "c2",
      name: "Valentina Rojas",
      nickname: "La Reina del Sunset",
      timeSeconds: 3.89,
      drink: "Águila Light 330ml",
      eventDate: "2026-12-05",
    },
    {
      id: "c3",
      name: "Sebastián Castro",
      nickname: "Seba",
      timeSeconds: 4.15,
      drink: "Corona Extra 355ml",
      eventDate: "2026-12-04",
    },
    {
      id: "c4",
      name: "Camila Navarro",
      nickname: "Cami",
      timeSeconds: 4.68,
      drink: "Club Colombia Dorada 330ml",
      eventDate: "2026-12-04",
    },
    {
      id: "c5",
      name: "Andrés Felipe Gómez",
      nickname: "Pipe",
      timeSeconds: 5.12,
      drink: "Stella Artois 330ml",
      eventDate: "2026-12-01",
    },
  ],
  gallery: [
    {
      id: "g1",
      title: "SUNSET BEER CHALLENGE",
      subtitle:
        "Atardeceres frente al mar en Santa Marta, cerveza helada y cronómetro en vivo.",
      date: "VIERNES · 5:30 PM",
      type: "image",
      url: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1920&q=85",
      tag: "RECORD TIME",
    },
    {
      id: "g2",
      title: "GOLDEN HOUR SESSIONS",
      subtitle: "DJ en vivo, brisa marina y los mejores tragos al caer el sol.",
      date: "SÁBADOS · 6:00 PM",
      type: "image",
      url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=85",
      tag: "EVENTO EN VIVO",
    },
    {
      id: "g3",
      title: "NOCHES DE CERVEZA & AMIGOS",
      subtitle:
        "Retos relámpago cada fin de semana. ¿Tienes lo necesario para romper el récord?",
      date: "DOMINGOS · 4:30 PM",
      type: "image",
      url: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=1920&q=85",
      tag: "BEER FEST",
    },
  ],
  gallerySettings: DEFAULT_GALLERY_SETTINGS,
  challenge: DEFAULT_CHALLENGE,
  stopwatch: DEFAULT_STOPWATCH,
  banner: DEFAULT_BANNER,
  events: [],
  eventsSettings: DEFAULT_EVENTS_SETTINGS,
  socials: DEFAULT_SOCIALS,
  members: [],
  loyaltySettings: DEFAULT_LOYALTY_SETTINGS,
};

let writeQueue: Promise<void> = Promise.resolve();

async function atomicWriteJson(filePath: string, data: Database): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  try {
    await fs.writeFile(tmpPath, payload, "utf-8");
    await fs.rename(tmpPath, filePath);
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => {});
    throw err;
  }
}

async function ensureDb(): Promise<void> {
  try {
    await fs.access(DB_PATH);
  } catch {
    await atomicWriteJson(DB_PATH, INITIAL_DATA);
  }
}

export async function readDb(): Promise<Database> {
  await ensureDb();
  let parsed: Partial<Database> | undefined;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await fs.readFile(DB_PATH, "utf-8");
      parsed = JSON.parse(raw) as Partial<Database>;
      break;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 25 * (attempt + 1)));
    }
  }
  if (!parsed) {
    throw lastErr;
  }
  const socialsRaw = parsed.socials as Partial<SocialConfig> | undefined;
  const settingsRaw = parsed.gallerySettings as Partial<GallerySettings> | undefined;
  const paidChallengeRaw = parsed.paidChallenge as Partial<ChallengeConfig> | undefined;
  const challengeRaw = parsed.challenge as Partial<ChallengeConfig> | undefined;
  const stopwatchRaw = parsed.stopwatch as Partial<StopwatchConfig> | undefined;
  const bannerRaw = parsed.banner as Partial<BannerConfig> | undefined;
  const eventsSettingsRaw = parsed.eventsSettings as Partial<EventsSettings> | undefined;
  const loyaltySettingsRaw = parsed.loyaltySettings as Partial<LoyaltySettings> | undefined;
  return {
    events: Array.isArray(parsed.events) ? parsed.events : [],
    eventsSettings: {
      enabled:
        typeof eventsSettingsRaw?.enabled === "boolean"
          ? eventsSettingsRaw.enabled
          : DEFAULT_EVENTS_SETTINGS.enabled,
      title: eventsSettingsRaw?.title ?? DEFAULT_EVENTS_SETTINGS.title,
      subtitle: eventsSettingsRaw?.subtitle ?? DEFAULT_EVENTS_SETTINGS.subtitle,
    },
    paidContestants: Array.isArray(parsed.paidContestants)
      ? parsed.paidContestants
      : [],
    paidChallenge: {
      badge: paidChallengeRaw?.badge ?? DEFAULT_PAID_CHALLENGE.badge,
      title: paidChallengeRaw?.title ?? DEFAULT_PAID_CHALLENGE.title,
      description: paidChallengeRaw?.description ?? DEFAULT_PAID_CHALLENGE.description,
      emptyMessage: paidChallengeRaw?.emptyMessage ?? DEFAULT_PAID_CHALLENGE.emptyMessage,
    },
    contestants: parsed.contestants ?? INITIAL_DATA.contestants,
    gallery: parsed.gallery ?? INITIAL_DATA.gallery,
    gallerySettings: {
      intervalSeconds:
        typeof settingsRaw?.intervalSeconds === "number" && settingsRaw.intervalSeconds >= 2
          ? settingsRaw.intervalSeconds
          : DEFAULT_GALLERY_SETTINGS.intervalSeconds,
      transition:
        settingsRaw?.transition === "fade" ||
        settingsRaw?.transition === "zoom" ||
        settingsRaw?.transition === "slide"
          ? settingsRaw.transition
          : DEFAULT_GALLERY_SETTINGS.transition,
      showOverlay:
        typeof settingsRaw?.showOverlay === "boolean"
          ? settingsRaw.showOverlay
          : DEFAULT_GALLERY_SETTINGS.showOverlay,
      showLeaderboardSlide:
        typeof settingsRaw?.showLeaderboardSlide === "boolean"
          ? settingsRaw.showLeaderboardSlide
          : DEFAULT_GALLERY_SETTINGS.showLeaderboardSlide,
    },
    challenge: {
      badge: challengeRaw?.badge ?? DEFAULT_CHALLENGE.badge,
      title: challengeRaw?.title ?? DEFAULT_CHALLENGE.title,
      description: challengeRaw?.description ?? DEFAULT_CHALLENGE.description,
      emptyMessage: challengeRaw?.emptyMessage ?? DEFAULT_CHALLENGE.emptyMessage,
      beerCategories:
        Array.isArray(challengeRaw?.beerCategories) &&
        challengeRaw.beerCategories.length > 0
          ? challengeRaw.beerCategories
          : DEFAULT_CHALLENGE.beerCategories,
    },
    stopwatch: {
      enabled:
        typeof stopwatchRaw?.enabled === "boolean"
          ? stopwatchRaw.enabled
          : DEFAULT_STOPWATCH.enabled,
      defaultMode:
        stopwatchRaw?.defaultMode === "countdown" || stopwatchRaw?.defaultMode === "stopwatch"
          ? stopwatchRaw.defaultMode
          : DEFAULT_STOPWATCH.defaultMode,
      countdownSeconds:
        typeof stopwatchRaw?.countdownSeconds === "number" && stopwatchRaw.countdownSeconds >= 5
          ? stopwatchRaw.countdownSeconds
          : DEFAULT_STOPWATCH.countdownSeconds,
      stopwatchLabel: stopwatchRaw?.stopwatchLabel ?? DEFAULT_STOPWATCH.stopwatchLabel,
      countdownLabel: stopwatchRaw?.countdownLabel ?? DEFAULT_STOPWATCH.countdownLabel,
    },
    banner: {
      marqueeText: bannerRaw?.marqueeText ?? DEFAULT_BANNER.marqueeText,
      address: bannerRaw?.address ?? DEFAULT_BANNER.address,
      hours: bannerRaw?.hours ?? DEFAULT_BANNER.hours,
      whatsappNumber: bannerRaw?.whatsappNumber ?? DEFAULT_BANNER.whatsappNumber,
      whatsappUrl: bannerRaw?.whatsappUrl ?? DEFAULT_BANNER.whatsappUrl,
    },
    socials: {
      locationText: socialsRaw?.locationText ?? DEFAULT_SOCIALS.locationText,
      description: socialsRaw?.description ?? DEFAULT_SOCIALS.description,
      links: Array.isArray(socialsRaw?.links) ? socialsRaw.links : DEFAULT_SOCIALS.links,
    },
    members: Array.isArray(parsed.members) ? parsed.members : [],
    loyaltySettings: {
      enabled:
        typeof loyaltySettingsRaw?.enabled === "boolean"
          ? loyaltySettingsRaw.enabled
          : DEFAULT_LOYALTY_SETTINGS.enabled,
      title: loyaltySettingsRaw?.title ?? DEFAULT_LOYALTY_SETTINGS.title,
      subtitle: loyaltySettingsRaw?.subtitle ?? DEFAULT_LOYALTY_SETTINGS.subtitle,
      rewards: Array.isArray(loyaltySettingsRaw?.rewards)
        ? loyaltySettingsRaw.rewards
        : DEFAULT_LOYALTY_SETTINGS.rewards,
      levels:
        Array.isArray(loyaltySettingsRaw?.levels) && loyaltySettingsRaw.levels.length > 0
          ? loyaltySettingsRaw.levels
          : DEFAULT_MEMBER_LEVELS,
    },
  };
}

export async function writeDb(data: Database): Promise<void> {
  const next = writeQueue.then(() => atomicWriteJson(DB_PATH, data));
  writeQueue = next.catch(() => {});
  return next;
}
