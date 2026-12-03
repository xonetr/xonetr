import { useEffect, useState } from "react";
import type { SiteContent } from "../../content/schema";
import { useAdminContent } from "../AdminContentContext";
import { ImageField, LinkField, ListEditor, TextAreaField, TextField } from "../components/forms";

const defaultSettings: NonNullable<SiteContent["settings"]> = {
  siteTitle: "XONETR INC — Soluciones de software",
  metaDescription: "XONETR INC desarrolla páginas web, aplicaciones y sistemas a medida.",
  ogImage: "/assets/xonetr-logo.png",
  ogImageAlt: "Imagen de XONETR para compartir",
  logo: "/assets/xonetr-logo.png",
  logoAlt: "XONETR",
  favicon: "/assets/favicon-x.svg",
  faviconAlt: "Icono de XONETR",
  menuAction: { label: "Hablemos", href: "#contacto" },
};

function AssetAdvice({ src, type }: { src: string; type: "favicon" | "share" | "logo" }) {
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  useEffect(() => {
    setDimensions(null);
    if (!src) return;
    const image = new Image();
    image.onload = () => setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
    image.src = src;
  }, [src]);
  const isSvg = src.endsWith(".svg") || src.startsWith("data:image/svg+xml");
  const warning = type === "favicon" && dimensions && dimensions.width !== dimensions.height ? "La imagen no es cuadrada y puede recortarse." : type === "share" && dimensions && Math.abs(dimensions.width / dimensions.height - 1200 / 630) > 0.08 ? "La proporción difiere de 1200×630 y algunas redes pueden recortarla." : type === "logo" && src && !isSvg ? "Un SVG conservará mejor la nitidez del logo en cualquier tamaño." : "";
  const recommendation = type === "favicon" ? "Recomendado: 512×512 px, formato cuadrado." : type === "share" ? "Recomendado: 1200×630 px." : "Recomendado: SVG con fondo transparente.";
  return (
    <p className={`admin-asset-advice ${warning ? "has-warning" : ""}`}>
      {recommendation}
      {dimensions && ` Archivo actual: ${dimensions.width}×${dimensions.height} px.`}
      {warning && (
        <>
          <br />
          <strong>{warning}</strong>
        </>
      )}
    </p>
  );
}

export function SettingsPage() {
  const { draft, loading, error, updateDraft, uploadImage, reload } = useAdminContent();
  if (loading)
    return (
      <div className="admin-skeleton-grid" aria-label="Cargando ajustes">
        <i />
        <i />
        <i />
      </div>
    );
  if (error || !draft)
    return (
      <div className="admin-state admin-state--error">
        <span aria-hidden="true">!</span>
        <h2>No se pudieron cargar los ajustes</h2>
        <p>{error}</p>
        <button className="admin-button admin-button--secondary" onClick={() => void reload()}>
          Reintentar
        </button>
      </div>
    );
  const settings = draft.settings ?? defaultSettings;
  const setSettings = (next: NonNullable<SiteContent["settings"]>) => updateDraft({ ...draft, settings: next }, "settings");
  return (
    <div className="admin-settings-layout">
      <section className="admin-settings-form">
        <header>
          <p className="admin-kicker">// EDITOR</p>
          <p>Identidad, metadatos y navegación general. Los cambios se publican junto con el contenido.</p>
        </header>
        <div className="admin-settings-form__body">
          <section className="admin-form-section">
            <div className="admin-form-section__heading">
              <h3>SEO básico</h3>
              <p>Así se identifica el sitio en buscadores y pestañas.</p>
            </div>
            <TextField label="Título del sitio" value={settings.siteTitle} onChange={(siteTitle) => setSettings({ ...settings, siteTitle })} required maxLength={65} error={!settings.siteTitle.trim() ? "Este campo es obligatorio." : undefined} />
            <TextAreaField label="Descripción meta" value={settings.metaDescription} onChange={(metaDescription) => setSettings({ ...settings, metaDescription })} required maxLength={160} rows={4} error={!settings.metaDescription.trim() ? "Este campo es obligatorio." : undefined} />
            <ImageField
              label="Imagen para compartir"
              value={{
                url: settings.ogImage ?? "",
                alt: settings.ogImageAlt ?? "",
                edit: settings.ogImageEdit,
              }}
              onChange={(image) =>
                setSettings({
                  ...settings,
                  ogImage: image.url,
                  ogImageAlt: image.alt,
                  ogImageEdit: image.edit,
                })
              }
              onUpload={uploadImage}
              aspectOptions={[{ label: "1200:630", value: 1200 / 630 }]}
              recommended={{ width: 1200, height: 630 }}
              maxSize={{ width: 1200, height: 630 }}
              contextPreview="share"
              help="Se usa como miniatura al compartir el sitio en redes sociales."
            />
            <AssetAdvice src={settings.ogImage ?? ""} type="share" />
          </section>
          <section className="admin-form-section">
            <div className="admin-form-section__heading">
              <h3>Identidad</h3>
            </div>
            <ImageField
              label="Logo"
              value={{
                url: settings.logo ?? "",
                alt: settings.logoAlt ?? "",
                edit: settings.logoEdit,
              }}
              onChange={(image) =>
                setSettings({
                  ...settings,
                  logo: image.url,
                  logoAlt: image.alt,
                  logoEdit: image.edit,
                })
              }
              onUpload={uploadImage}
              aspectOptions={[
                { label: "Libre", value: null },
                { label: "16:9", value: 16 / 9 },
                { label: "1:1", value: 1 },
                { label: "4:3", value: 4 / 3 },
              ]}
              maxSize={1600}
            />
            <AssetAdvice src={settings.logo ?? ""} type="logo" />
            <ImageField
              label="Favicon"
              value={{
                url: settings.favicon ?? "",
                alt: settings.faviconAlt ?? "",
                edit: settings.faviconEdit,
              }}
              onChange={(image) =>
                setSettings({
                  ...settings,
                  favicon: image.url || "/assets/favicon-x.svg",
                  faviconAlt: image.alt,
                  faviconEdit: image.edit,
                })
              }
              onUpload={uploadImage}
              aspectOptions={[{ label: "1:1", value: 1 }]}
              recommended={{ width: 512, height: 512 }}
              maxSize={{ width: 512, height: 512 }}
            />
            <AssetAdvice src={settings.favicon ?? "/assets/favicon-x.svg"} type="favicon" />
          </section>
          <section className="admin-form-section">
            <div className="admin-form-section__heading">
              <h3>Acción del menú</h3>
            </div>
            <TextField
              label="Texto"
              value={settings.menuAction.label}
              onChange={(label) =>
                setSettings({
                  ...settings,
                  menuAction: { ...settings.menuAction, label },
                })
              }
              required
            />
            <LinkField
              label="Enlace"
              value={settings.menuAction.href}
              onChange={(href) =>
                setSettings({
                  ...settings,
                  menuAction: { ...settings.menuAction, href },
                })
              }
              required
            />
          </section>
          <ListEditor
            label="Enlaces de navegación"
            items={draft.navigation}
            onChange={(navigation) => updateDraft({ ...draft, navigation }, "navigation")}
            createItem={() => ({ label: "Nuevo enlace", href: "#seccion" })}
            getLabel={(item) => item.label}
            renderItem={(item, _index, change) => (
              <>
                <TextField label="Texto" value={item.label} onChange={(label) => change({ ...item, label })} required />
                <LinkField label="Enlace" value={item.href} onChange={(href) => change({ ...item, href })} required />
              </>
            )}
          />
        </div>
      </section>
      <aside className="admin-settings-preview">
        <div className="admin-panel-card">
          <p className="admin-kicker">// GOOGLE</p>
          <div className="admin-google-preview">
            <span>xonetr.com</span>
            <strong>{settings.siteTitle || "Título del sitio"}</strong>
            <p>{settings.metaDescription || "Descripción del sitio"}</p>
          </div>
        </div>
        <div className="admin-panel-card">
          <p className="admin-kicker">// COMPARTIR</p>
          <div className="admin-share-preview">
            {settings.ogImage ? <img src={settings.ogImage} alt={settings.ogImageAlt ?? "Imagen para compartir"} /> : <div aria-hidden="true">X</div>}
            <div>
              <span>xonetr.com</span>
              <strong>{settings.siteTitle || "Título del sitio"}</strong>
              <p>{settings.metaDescription || "Descripción del sitio"}</p>
            </div>
          </div>
        </div>
        <div className="admin-settings-note">
          <strong>Vista simulada</strong>
          <p>Los servicios externos pueden recortar textos e imágenes de manera diferente.</p>
        </div>
      </aside>
    </div>
  );
}
