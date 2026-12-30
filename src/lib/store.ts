import fs from "fs";
import path from "path";
import crypto from "crypto";

export type VehicleStatus = "available" | "reserved" | "sold";

export interface Vehicle {
  id: string;
  slug: string;
  title: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  fuel: string;
  transmission: string;
  powerHp: number;
  color: string;
  doors: number;
  priceExclVat: number;
  priceInclVat: number;
  vatRecoverable: boolean;
  status: VehicleStatus;
  description: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  locale: string;
  token: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  vehicleId?: string;
  vehicleTitle?: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: string;
}

export interface SiteSettings {
  vatRate: number;
  accentTheme: "blue" | "red";
  designStyle?: "classic" | "m3";
  autoSendAlerts: boolean;
  phone: string;
  whatsapp: string;
  contactEmail: string;
  address: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
}

export interface StoreData {
  vehicles: Vehicle[];
  subscribers: Subscriber[];
  messages: ContactMessage[];
  settings: SiteSettings;
}

export function getDataDir() {
  return process.env.DATA_DIR || path.join(process.cwd(), "data");
}

export function getUploadsDir() {
  const dir = path.join(getDataDir(), "uploads");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function getStorePath() {
  const dir = getDataDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, "store.json");
}

function defaultSettings(): SiteSettings {
  return {
    vatRate: Number(process.env.DEFAULT_VAT_RATE || 20),
    accentTheme: "blue",
    designStyle: "m3",
    autoSendAlerts: false,
    phone: "+33 6 00 00 00 00",
    whatsapp: "33600000000",
    contactEmail: "contact@hbauto.example",
    address: "France · Slovénie · Serbie · Monténégro",
    smtpHost: process.env.SMTP_HOST || "smtp.gmail.com",
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpSecure: process.env.SMTP_SECURE === "true",
    smtpUser: process.env.SMTP_USER || "",
    smtpPass: process.env.SMTP_PASS || "",
    smtpFrom: process.env.SMTP_FROM || "HB AUTO <noreply@hbauto.example>",
  };
}

function seedVehicles(): Vehicle[] {
  const now = new Date().toISOString();
  return [
    {
      id: "demo-1",
      slug: "peugeot-3008-gt-line-2021",
      title: "Peugeot 3008 1.5 BlueHDi GT Line",
      make: "Peugeot",
      model: "3008",
      year: 2021,
      mileage: 64500,
      fuel: "Diesel",
      transmission: "Automatique",
      powerHp: 130,
      color: "Gris Artense",
      doors: 5,
      priceExclVat: 19917,
      priceInclVat: 23900,
      vatRecoverable: true,
      status: "available",
      description:
        "SUV familial en excellent état, entretien complet réseau Peugeot, caméra 360°, régulateur adaptatif et hayon motorisé.",
      images: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-2",
      slug: "volkswagen-golf-8-style-2022",
      title: "Volkswagen Golf 8 1.5 eTSI Style",
      make: "Volkswagen",
      model: "Golf 8",
      year: 2022,
      mileage: 38200,
      fuel: "Essence / Hybride",
      transmission: "Automatique",
      powerHp: 150,
      color: "Blanc Pur",
      doors: 5,
      priceExclVat: 18750,
      priceInclVat: 22500,
      vatRecoverable: true,
      status: "available",
      description:
        "Très belle Golf 8 DSG7, Digital Cockpit Pro, Apple CarPlay / Android Auto, aide au stationnement avant/arrière.",
      images: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-3",
      slug: "audi-a4-avant-s-line-2020",
      title: "Audi A4 Avant 2.0 TDI S Line",
      make: "Audi",
      model: "A4 Avant",
      year: 2020,
      mileage: 92000,
      fuel: "Diesel",
      transmission: "Automatique",
      powerHp: 163,
      color: "Noir Mythic",
      doors: 5,
      priceExclVat: 21583,
      priceInclVat: 25900,
      vatRecoverable: false,
      status: "reserved",
      description:
        "Break routier premium, pack S Line extérieur et intérieur, phares Matrix LED, sièges chauffants.",
      images: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function readStore(): StoreData {
  const filePath = getStorePath();
  if (!fs.existsSync(filePath)) {
    const initial: StoreData = {
      vehicles: seedVehicles(),
      subscribers: [],
      messages: [],
      settings: defaultSettings(),
    };
    writeStore(initial);
    return initial;
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  return {
    vehicles: parsed.vehicles || [],
    subscribers: parsed.subscribers || [],
    messages: parsed.messages || [],
    settings: { ...defaultSettings(), ...(parsed.settings || {}) },
  };
}

export function writeStore(data: StoreData) {
  const filePath = getStorePath();
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

export function generateId() {
  return crypto.randomUUID();
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
