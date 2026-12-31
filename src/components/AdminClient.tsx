"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Edit3,
  Upload,
  Camera,
  Star,
  Bell,
  Settings,
  Mail,
  LogOut,
  Car,
  Users,
  CheckCircle2,
} from "lucide-react";
import type { ContactMessage, SiteSettings, Subscriber, Vehicle } from "@/lib/store";

type Tab = "vehicles" | "subscribers" | "messages" | "settings";

export function AdminClient({
  initialVehicles,
  initialSubscribers,
  initialMessages,
  initialSettings,
  authenticated: initAuth,
}: {
  initialVehicles: Vehicle[];
  initialSubscribers: Subscriber[];
  initialMessages: ContactMessage[];
  initialSettings: SiteSettings;
  authenticated: boolean;
}) {
  const [auth, setAuth] = useState(initAuth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<Tab>("vehicles");
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [subscribers] = useState<Subscriber[]>(initialSubscribers);
  const [messages] = useState<ContactMessage[]>(initialMessages);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  const [editing, setEditing] = useState<Partial<Vehicle> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      setAuth(true);
      window.location.reload();
    } else {
      setLoginError("Identifiants incorrects.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuth(false);
    window.location.reload();
  };

  if (!auth) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="bento-card p-8">
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Administration HB AUTO
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Connectez-vous pour gérer les annonces et les paramètres.
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Identifiant"
              className="input-field"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mot de passe"
              className="input-field"
            />
            {loginError && (
              <p className="text-xs font-semibold text-red-600">{loginError}</p>
            )}
            <button type="submit" className="btn-primary w-full">
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  const startNewVehicle = () => {
    setEditing({
      title: "",
      make: "",
      model: "",
      year: new Date().getFullYear(),
      mileage: 0,
      fuel: "Diesel",
      transmission: "Automatique",
      powerHp: 130,
      color: "",
      doors: 5,
      priceExclVat: 0,
      priceInclVat: 0,
      vatRecoverable: true,
      status: "available",
      description: "",
      images: [],
    });
  };

  const vatMultiplier = 1 + (settings.vatRate || 20) / 100;

  const handlePriceHTChange = (val: number) => {
    setEditing((prev) =>
      prev
        ? { ...prev, priceExclVat: val, priceInclVat: Math.round(val * vatMultiplier) }
        : prev
    );
  };

  const handlePriceTTCChange = (val: number) => {
    setEditing((prev) =>
      prev
        ? { ...prev, priceInclVat: val, priceExclVat: Math.round(val / vatMultiplier) }
        : prev
    );
  };

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith("image/") || file.size < 450 * 1024) {
        return resolve(file);
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const maxW = 1600;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return resolve(file);
            const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
            resolve(new File([blob], name, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.82
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.src = url;
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const compressed = await Promise.all(
        Array.from(files).map((f) => compressImage(f))
      );
      const fd = new FormData();
      compressed.forEach((f) => fd.append("files", f));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setEditing((prev) =>
          prev ? { ...prev, images: [...(prev.images || []), ...data.urls] } : prev
        );
        showNotice(`${compressed.length} photo(s) ajoutée(s).`);
      } else {
        showNotice("Erreur lors de l'upload des photos.");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const saveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const url = isEdit ? `/api/vehicles/${editing.id}` : "/api/vehicles";
    const method = isEdit ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      const data = await res.json();
      if (isEdit) {
        setVehicles((vs) => vs.map((v) => (v.id === data.vehicle.id ? data.vehicle : v)));
      } else {
        setVehicles((vs) => [data.vehicle, ...vs]);
      }
      setEditing(null);
      showNotice(isEdit ? "Annonce mise à jour." : "Annonce créée.");
    }
  };

  const deleteVehicle = async (id: string) => {
    if (!confirm("Supprimer cette annonce ?")) return;
    const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setVehicles((vs) => vs.filter((v) => v.id !== id));
      showNotice("Annonce supprimée.");
    }
  };

  const sendAlert = async (id: string) => {
    const res = await fetch(`/api/vehicles/${id}/alert`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      showNotice(`Alerte envoyée à ${data.sentCount}/${data.totalSubscribers} abonnés.`);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
      document.documentElement.setAttribute("data-accent", "blue");
      document.documentElement.setAttribute("data-design", data.settings.designStyle || "m3");
      showNotice("Paramètres enregistrés.");
    }
  };

  const testSmtp = async () => {
    const res = await fetch("/api/settings/test-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: settings.contactEmail }),
    });
    const data = await res.json();
    if (data.ok) {
      showNotice("Email de test envoyé avec succès !");
    } else {
      showNotice(`Test non envoyé : ${data.reason || data.error || "vérifiez le SMTP"}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">Espace Admin</h1>
          <p className="text-xs text-slate-500">
            TVA active : {settings.vatRate}% · Mode alertes :{" "}
            {settings.autoSendAlerts ? "Automatique" : "Manuel"}
          </p>
        </div>
        <button onClick={handleLogout} className="btn-secondary py-2 text-xs">
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "vehicles" as Tab, label: `Annonces (${vehicles.length})`, icon: Car },
          { id: "subscribers" as Tab, label: `Abonnés (${subscribers.length})`, icon: Users },
          { id: "messages" as Tab, label: `Messages (${messages.length})`, icon: Mail },
          { id: "settings" as Tab, label: "Paramètres", icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition ${
              tab === id
                ? "bg-[var(--color-accent)] text-white shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Vehicles Tab */}
      {tab === "vehicles" && (
        <div className="space-y-4">
          <button onClick={startNewVehicle} className="btn-primary">
            <Plus className="h-4 w-4" />
            Nouvelle annonce
          </button>

          {editing && (
            <form onSubmit={saveVehicle} className="bento-card space-y-4 p-6">
              <h2 className="text-lg font-bold text-brand-primary">
                {editing.id ? "Modifier l'annonce" : "Créer une annonce"}
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Titre (ex. Peugeot 3008 GT Line)"
                  className="input-field sm:col-span-2"
                />
                <select
                  value={editing.status || "available"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as Vehicle["status"],
                    })
                  }
                  className="input-field"
                >
                  <option value="available">Disponible</option>
                  <option value="reserved">Réservé</option>
                  <option value="sold">Vendu</option>
                </select>
                <input
                  value={editing.make || ""}
                  onChange={(e) => setEditing({ ...editing, make: e.target.value })}
                  placeholder="Marque"
                  className="input-field"
                />
                <input
                  value={editing.model || ""}
                  onChange={(e) => setEditing({ ...editing, model: e.target.value })}
                  placeholder="Modèle"
                  className="input-field"
                />
                <input
                  type="number"
                  value={editing.year || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, year: Number(e.target.value) })
                  }
                  placeholder="Année"
                  className="input-field"
                />
                <input
                  type="number"
                  value={editing.mileage || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, mileage: Number(e.target.value) })
                  }
                  placeholder="Kilométrage"
                  className="input-field"
                />
                <input
                  value={editing.fuel || ""}
                  onChange={(e) => setEditing({ ...editing, fuel: e.target.value })}
                  placeholder="Carburant"
                  className="input-field"
                />
                <input
                  value={editing.transmission || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, transmission: e.target.value })
                  }
                  placeholder="Boîte de vitesse"
                  className="input-field"
                />
                <input
                  type="number"
                  value={editing.powerHp || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, powerHp: Number(e.target.value) })
                  }
                  placeholder="Puissance (ch)"
                  className="input-field"
                />
                <input
                  value={editing.color || ""}
                  onChange={(e) => setEditing({ ...editing, color: e.target.value })}
                  placeholder="Couleur"
                  className="input-field"
                />
                <input
                  type="number"
                  value={editing.doors || 5}
                  onChange={(e) =>
                    setEditing({ ...editing, doors: Number(e.target.value) })
                  }
                  placeholder="Portes"
                  className="input-field"
                />
              </div>

              {/* Dual Price HT / TTC */}
              <div className="grid gap-3 rounded-2xl bg-[var(--color-accent-soft)] p-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Prix HT (€)
                  </label>
                  <input
                    type="number"
                    required
                    value={editing.priceExclVat ?? 0}
                    onChange={(e) => handlePriceHTChange(Number(e.target.value))}
                    className="input-field mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Prix TTC (€) · TVA {settings.vatRate}%
                  </label>
                  <input
                    type="number"
                    required
                    value={editing.priceInclVat ?? 0}
                    onChange={(e) => handlePriceTTCChange(Number(e.target.value))}
                    className="input-field mt-1"
                  />
                </div>
                <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.vatRecoverable)}
                    onChange={(e) =>
                      setEditing({ ...editing, vatRecoverable: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  TVA récupérable
                </label>
              </div>

              <textarea
                rows={4}
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                placeholder="Description détaillée du véhicule..."
                className="input-field"
              />

              {/* Photos upload (Camera + Gallery, auto-compressed) */}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <label className="btn-primary cursor-pointer px-4 py-2.5 text-xs">
                    <Camera className="h-4 w-4" />
                    {uploading ? "Envoi en cours..." : "Prendre une photo"}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-[var(--color-accent)]" />
                    Galerie
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                {editing.images && editing.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
                    {editing.images.map((img, i) => (
                      <div
                        key={img}
                        className={`relative h-24 overflow-hidden rounded-xl border-2 sm:h-20 sm:w-28 ${
                          i === 0 ? "border-[var(--color-accent)]" : "border-slate-200"
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                        {i > 0 && (
                          <button
                            type="button"
                            title="Définir comme photo principale"
                            onClick={() => {
                              const next = [...(editing.images || [])];
                              const [chosen] = next.splice(i, 1);
                              next.unshift(chosen);
                              setEditing({ ...editing, images: next });
                            }}
                            className="absolute left-1 top-1 rounded-full bg-black/60 p-1 text-white"
                          >
                            <Star className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Supprimer"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              images: editing.images?.filter((_, idx) => idx !== i),
                            })
                          }
                          className="absolute right-1 top-1 rounded-full bg-red-600 p-1 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary">
                  Enregistrer
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-3">
            {vehicles.map((v) => (
              <div
                key={v.id}
                className="bento-card flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div>
                  <div className="font-bold text-slate-900">{v.title}</div>
                  <div className="text-xs text-slate-500">
                    {v.priceInclVat.toLocaleString("fr-FR")} € TTC ·{" "}
                    {v.priceExclVat.toLocaleString("fr-FR")} € HT · {v.status}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => sendAlert(v.id)}
                    className="btn-secondary py-2 text-xs"
                    title="Envoyer une alerte aux abonnés"
                  >
                    <Bell className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    Alerter abonnés
                  </button>
                  <button
                    onClick={() => setEditing(v)}
                    className="btn-secondary py-2 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Modifier
                  </button>
                  <button
                    onClick={() => deleteVehicle(v.id)}
                    className="inline-flex items-center gap-1 rounded-2xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subscribers Tab */}
      {tab === "subscribers" && (
        <div className="bento-card divide-y divide-slate-100">
          {subscribers.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Aucun abonné pour le moment.</p>
          ) : (
            subscribers.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-4 text-sm">
                <span className="font-semibold text-slate-900">{s.email}</span>
                <span className="text-xs text-slate-500">
                  {s.locale.toUpperCase()} · {new Date(s.createdAt).toLocaleDateString("fr-FR")}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Messages Tab */}
      {tab === "messages" && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="bento-card p-6 text-sm text-slate-500">
              Aucun message reçu pour le moment.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="bento-card p-5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">
                    {m.name} ({m.email})
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(m.createdAt).toLocaleString("fr-FR")}
                  </div>
                </div>
                {m.vehicleTitle && (
                  <div className="mt-1 text-xs font-semibold text-[var(--color-accent)]">
                    Véhicule : {m.vehicleTitle}
                  </div>
                )}
                {m.phone && <div className="text-xs text-slate-600">Tél : {m.phone}</div>}
                <p className="mt-2 whitespace-pre-line text-slate-700">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Settings Tab */}
      {tab === "settings" && (
        <form onSubmit={saveSettings} className="bento-card space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Taux de TVA par défaut (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.vatRate}
                onChange={(e) =>
                  setSettings({ ...settings, vatRate: Number(e.target.value) })
                }
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">
                Design du site
              </label>
              <select
                value={settings.designStyle || "m3"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    designStyle: e.target.value === "classic" ? "classic" : "m3",
                  })
                }
                className="input-field mt-1"
              >
                <option value="m3">Material 3 Bento (nouveau design)</option>
                <option value="classic">Classique (design original)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 sm:col-span-2">
              <input
                type="checkbox"
                checked={settings.autoSendAlerts}
                onChange={(e) =>
                  setSettings({ ...settings, autoSendAlerts: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              Envoyer automatiquement une alerte email aux abonnés lors de la création
              d&apos;une annonce
            </label>
          </div>

          <hr className="border-slate-200" />
          <h3 className="text-base font-bold text-brand-primary">Coordonnées du garage</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              placeholder="Téléphone"
              className="input-field"
            />
            <input
              value={settings.whatsapp}
              onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
              placeholder="WhatsApp (format international, ex. 33600000000)"
              className="input-field"
            />
            <input
              value={settings.contactEmail}
              onChange={(e) =>
                setSettings({ ...settings, contactEmail: e.target.value })
              }
              placeholder="Email de contact"
              className="input-field"
            />
            <input
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              placeholder="Adresse / Zone"
              className="input-field"
            />
          </div>

          <hr className="border-slate-200" />
          <h3 className="text-base font-bold text-brand-primary">
            Configuration SMTP (Gmail par défaut ou autre)
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={settings.smtpHost}
              onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
              placeholder="smtp.gmail.com"
              className="input-field"
            />
            <input
              type="number"
              value={settings.smtpPort}
              onChange={(e) =>
                setSettings({ ...settings, smtpPort: Number(e.target.value) })
              }
              placeholder="587"
              className="input-field"
            />
            <input
              value={settings.smtpUser}
              onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
              placeholder="Utilisateur SMTP / Email Gmail"
              className="input-field"
            />
            <input
              type="password"
              value={settings.smtpPass}
              onChange={(e) => setSettings({ ...settings, smtpPass: e.target.value })}
              placeholder="Mot de passe d'application SMTP"
              className="input-field"
            />
            <input
              value={settings.smtpFrom}
              onChange={(e) => setSettings({ ...settings, smtpFrom: e.target.value })}
              placeholder="Expéditeur (ex. HB AUTO <mail@gmail.com>)"
              className="input-field sm:col-span-2"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={settings.smtpSecure}
                onChange={(e) =>
                  setSettings({ ...settings, smtpSecure: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              Connexion SSL/TLS directe (port 465)
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary">
              Enregistrer les paramètres
            </button>
            <button type="button" onClick={testSmtp} className="btn-secondary">
              Envoyer un email de test
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
