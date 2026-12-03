import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import type { SiteContent } from "../../content/schema";
import { siteContentSchema } from "../../content/schema";
import { useAdminContent } from "../AdminContentContext";
import { editableSections } from "../adminConfig";
import { AdminIcon } from "../components/AdminIcon";
import { ImageField, LinkField, ListEditor, SelectField, TagsField, TextAreaField, TextField, ToggleField } from "../components/forms";
import { storeFullPreview, type PreviewMessage } from "./PreviewPage";

type SectionSlug = "inicio" | "nosotros" | "servicios" | "proceso" | "landings" | "precios" | "proposito" | "equipo" | "faq" | "contacto" | "footer";
type Pricing = NonNullable<SiteContent["pricing"]>;
const requiredError = (value: string) => (value.trim() ? undefined : "Este campo es obligatorio.");
const defaultPricing: Pricing = {
  enabled: false,
  eyebrow: "PRECIOS",
  title: "Planes",
  intro: "",
  plans: [],
};
const defaultLanding = (): SiteContent["landings"]["items"][number] => ({
  title: "Nueva landing",
  category: "Web",
  description: "",
  features: [],
  accent: "violet",
  image: "",
  imageAlt: "",
  url: "",
  ctaLabel: "Ver landing",
  visible: true,
});

const anchorId = (value: string) =>
  `editor-${value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;
function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="admin-form-section" id={anchorId(title)}>
      <div className="admin-form-section__heading">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      {children}
    </section>
  );
}

const editorAnchors: Record<SectionSlug, string[]> = {
  inicio: ["Mensaje principal", "Acciones", "Fondo"],
  nosotros: ["Encabezado", "Bloque de código 1", "Bloque de código 2"],
  servicios: ["Encabezado", "Servicios"],
  proceso: ["Encabezado", "Pasos"],
  landings: ["Encabezado", "Landings"],
  precios: ["Contenido provisional", "Planes"],
  proposito: ["Propósito", "Principios"],
  equipo: ["Encabezado", "Integrantes"],
  faq: ["Bloque lateral", "Preguntas"],
  contacto: ["Contenido"],
  footer: ["Pie de página", "Columnas de enlaces", "Redes sociales", "Textos legales"],
};

function EditorFields({ section, content, onChange }: { section: SectionSlug; content: SiteContent; onChange: (content: SiteContent, key: keyof SiteContent) => void }) {
  const { uploadImage } = useAdminContent();
  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => onChange({ ...content, [key]: value }, key);
  if (section === "inicio") {
    const value = content.hero;
    return (
      <>
        <FormSection title="Mensaje principal">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("hero", { ...value, eyebrow })} required error={requiredError(value.eyebrow)} maxLength={30} />
          <TextField label="Título — primera línea" value={value.title.lead} onChange={(lead) => set("hero", { ...value, title: { ...value.title, lead } })} required error={requiredError(value.title.lead)} maxLength={60} />
          <TextField label="Título — énfasis" value={value.title.emphasis} onChange={(emphasis) => set("hero", { ...value, title: { ...value.title, emphasis } })} required error={requiredError(value.title.emphasis)} maxLength={50} />
          <TextField label="Título — cierre" value={value.title.tail} onChange={(tail) => set("hero", { ...value, title: { ...value.title, tail } })} required error={requiredError(value.title.tail)} maxLength={60} />
          <TextAreaField label="Descripción" value={value.description} onChange={(description) => set("hero", { ...value, description })} required error={requiredError(value.description)} maxLength={180} />
        </FormSection>
        <FormSection title="Acciones">
          <TextField
            label="Botón principal"
            value={value.primaryCta.label}
            onChange={(label) =>
              set("hero", {
                ...value,
                primaryCta: { ...value.primaryCta, label },
              })
            }
            required
          />
          <LinkField
            label="Enlace principal"
            value={value.primaryCta.href}
            onChange={(href) =>
              set("hero", {
                ...value,
                primaryCta: { ...value.primaryCta, href },
              })
            }
            required
          />
          <TextField
            label="Botón secundario"
            value={value.secondaryCta.label}
            onChange={(label) =>
              set("hero", {
                ...value,
                secondaryCta: { ...value.secondaryCta, label },
              })
            }
            required
          />
          <LinkField
            label="Enlace secundario"
            value={value.secondaryCta.href}
            onChange={(href) =>
              set("hero", {
                ...value,
                secondaryCta: { ...value.secondaryCta, href },
              })
            }
            required
          />
        </FormSection>
        <FormSection title="Fondo" description="El video actual seguirá usándose mientras este campo permanezca vacío.">
          <LinkField
            label="URL del video"
            value={value.background?.video ?? ""}
            onChange={(video) =>
              set("hero", {
                ...value,
                background: {
                  ...value.background,
                  video,
                  poster: value.background?.poster ?? "",
                  alt: value.background?.alt ?? "Fondo tecnológico animado",
                },
              })
            }
          />
          <ImageField
            label="Imagen de respaldo"
            value={{
              url: value.background?.poster ?? "",
              alt: value.background?.alt ?? "",
              edit: value.background?.posterEdit,
            }}
            onUpload={uploadImage}
            aspectOptions={[
              { label: "Libre", value: null },
              { label: "16:9", value: 16 / 9 },
              { label: "1:1", value: 1 },
              { label: "4:3", value: 4 / 3 },
            ]}
            recommended={{ width: 1600, height: 900 }}
            maxSize={1600}
            onChange={(image) =>
              set("hero", {
                ...value,
                background: {
                  video: value.background?.video ?? "",
                  poster: image.url,
                  alt: image.alt,
                  posterEdit: image.edit,
                },
              })
            }
          />
        </FormSection>
      </>
    );
  }
  if (section === "nosotros") {
    const value = content.whatWeDo;
    return (
      <>
        <FormSection title="Encabezado">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("whatWeDo", { ...value, eyebrow })} required />
          <TextField label="Título" value={value.title} onChange={(title) => set("whatWeDo", { ...value, title })} required error={requiredError(value.title)} maxLength={70} />
          <TextAreaField label="Texto" value={value.description} onChange={(description) => set("whatWeDo", { ...value, description })} required maxLength={260} />
        </FormSection>
        {value.codeSamples.map((sample, index) => (
          <FormSection key={index} title={`Bloque de código ${index + 1}`}>
            <TextField
              label="Lenguaje"
              value={sample.language}
              onChange={(language) =>
                set("whatWeDo", {
                  ...value,
                  codeSamples: value.codeSamples.map((item, itemIndex) => (itemIndex === index ? { ...item, language } : item)) as typeof value.codeSamples,
                })
              }
            />
            <TextField
              label="Nombre del archivo"
              value={sample.filename}
              onChange={(filename) =>
                set("whatWeDo", {
                  ...value,
                  codeSamples: value.codeSamples.map((item, itemIndex) => (itemIndex === index ? { ...item, filename } : item)) as typeof value.codeSamples,
                })
              }
            />
            <TextAreaField
              label="Código"
              value={sample.code}
              onChange={(code) =>
                set("whatWeDo", {
                  ...value,
                  codeSamples: value.codeSamples.map((item, itemIndex) => (itemIndex === index ? { ...item, code } : item)) as typeof value.codeSamples,
                })
              }
              rows={10}
              required
            />
            <TextField
              label="Etiqueta de apoyo"
              value={sample.support.label}
              onChange={(label) =>
                set("whatWeDo", {
                  ...value,
                  codeSamples: value.codeSamples.map((item, itemIndex) => (itemIndex === index ? { ...item, support: { ...item.support, label } } : item)) as typeof value.codeSamples,
                })
              }
            />
            <TextField
              label="Texto de apoyo"
              value={sample.support.description}
              onChange={(description) =>
                set("whatWeDo", {
                  ...value,
                  codeSamples: value.codeSamples.map((item, itemIndex) => (itemIndex === index ? { ...item, support: { ...item.support, description } } : item)) as typeof value.codeSamples,
                })
              }
            />
          </FormSection>
        ))}
      </>
    );
  }
  if (section === "servicios") {
    const value = content.services;
    return (
      <>
        <FormSection title="Encabezado">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("services", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("services", { ...value, title })} required error={requiredError(value.title)} />
          <TextAreaField label="Introducción" value={value.intro} onChange={(intro) => set("services", { ...value, intro })} maxLength={220} />
        </FormSection>
        <ListEditor
          label="Servicios"
          items={value.items}
          onChange={(items) => set("services", { ...value, items })}
          createItem={() => ({
            number: String(value.items.length + 1).padStart(2, "0"),
            title: "Nuevo servicio",
            description: "",
            features: [],
            cta: { label: "Cotizar este servicio", href: "#contacto" },
          })}
          getLabel={(item) => item.title}
          renderItem={(item, _index, change) => (
            <>
              <TextField label="Número" value={item.number} onChange={(number) => change({ ...item, number })} />
              <TextField label="Título" value={item.title} onChange={(title) => change({ ...item, title })} required error={requiredError(item.title)} />
              <TextAreaField label="Descripción" value={item.description} onChange={(description) => change({ ...item, description })} maxLength={170} />
              <TagsField label="Incluye" value={item.features} onChange={(features) => change({ ...item, features })} />
              <TextField
                label="Texto del enlace"
                value={item.cta?.label ?? ""}
                onChange={(label) =>
                  change({
                    ...item,
                    cta: { label, href: item.cta?.href ?? "#contacto" },
                  })
                }
              />
              <LinkField
                label="Enlace"
                value={item.cta?.href ?? ""}
                onChange={(href) =>
                  change({
                    ...item,
                    cta: { label: item.cta?.label ?? "Cotizar", href },
                  })
                }
              />
            </>
          )}
        />
      </>
    );
  }
  if (section === "proceso") {
    const value = content.process;
    return (
      <>
        <FormSection title="Encabezado">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("process", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("process", { ...value, title })} required />
          <TextAreaField label="Texto" value={value.description} onChange={(description) => set("process", { ...value, description })} />
          <TextField
            label="Botón"
            value={value.cta?.label ?? ""}
            onChange={(label) =>
              set("process", {
                ...value,
                cta: { label, href: value.cta?.href ?? "#contacto" },
              })
            }
          />
          <LinkField
            label="Enlace del botón"
            value={value.cta?.href ?? ""}
            onChange={(href) =>
              set("process", {
                ...value,
                cta: { label: value.cta?.label ?? "Empezar un proyecto", href },
              })
            }
          />
        </FormSection>
        <ListEditor
          label="Pasos"
          items={value.steps}
          onChange={(steps) => set("process", { ...value, steps })}
          createItem={() => ({
            number: String(value.steps.length + 1).padStart(2, "0"),
            title: "Nuevo paso",
            duration: "POR DEFINIR",
            description: "",
          })}
          getLabel={(item) => `${item.number} · ${item.title}`}
          renderItem={(item, _index, change) => (
            <>
              <TextField label="Número" value={item.number} onChange={(number) => change({ ...item, number })} />
              <TextField label="Título" value={item.title} onChange={(title) => change({ ...item, title })} required />
              <TextField label="Duración estimada" value={item.duration} onChange={(duration) => change({ ...item, duration })} />
              <TextAreaField label="Descripción" value={item.description} onChange={(description) => change({ ...item, description })} maxLength={180} />
            </>
          )}
        />
      </>
    );
  }
  if (section === "landings") {
    const value = content.landings;
    return (
      <>
        <FormSection title="Encabezado">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("landings", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("landings", { ...value, title })} required />
          <TextAreaField label="Introducción" value={value.intro} onChange={(intro) => set("landings", { ...value, intro })} maxLength={220} />
          <p className="admin-field-note">Las categorías de filtros se derivan automáticamente de las landings visibles.</p>
        </FormSection>
        <ListEditor
          label="Landings"
          items={value.items}
          onChange={(items) =>
            set("landings", {
              ...value,
              items,
              filters: ["Todos", ...Array.from(new Set(items.map((item) => item.category).filter(Boolean)))],
            })
          }
          createItem={defaultLanding}
          getLabel={(item) => item.title}
          renderItem={(item, _index, change) => (
            <>
              <ToggleField label="Mostrar landing" checked={item.visible !== false} onChange={(visible) => change({ ...item, visible })} />
              <TextField label="Título" value={item.title} onChange={(title) => change({ ...item, title })} required />
              <TextAreaField label="Descripción" value={item.description} onChange={(description) => change({ ...item, description })} maxLength={220} />
              <TextField label="Categoría" value={item.category} onChange={(category) => change({ ...item, category })} required help="Se usa para los filtros de la sección." />
              <TagsField label="Secciones incluidas" value={item.features} onChange={(features) => change({ ...item, features })} />
              <SelectField label="Variación de brillo" value={item.accent} onChange={(accent) => change({ ...item, accent: accent as typeof item.accent })} options={["violet", "indigo", "blue", "lavender"].map((option) => ({ label: option, value: option }))} />
              <TextField label="Texto del enlace" value={item.ctaLabel ?? "Ver landing"} onChange={(ctaLabel) => change({ ...item, ctaLabel })} />
              <LinkField label="URL del ejemplo" value={item.url ?? ""} onChange={(url) => change({ ...item, url })} help="Si queda vacío, la tarjeta se muestra sin enlace." />
              <ImageField
                label="Imagen de la landing"
                value={{
                  url: item.image ?? "",
                  alt: item.imageAlt ?? "",
                  edit: item.imageEdit,
                }}
                onUpload={uploadImage}
                aspectOptions={[{ label: "16:10", value: 16 / 10 }]}
                recommended={{ width: 1600, height: 1000 }}
                maxSize={{ width: 1600, height: 1000 }}
                contextPreview="project"
                onChange={(image) =>
                  change({
                    ...item,
                    image: image.url,
                    imageAlt: image.alt,
                    imageEdit: image.edit,
                  })
                }
              />
            </>
          )}
        />
      </>
    );
  }
  if (section === "precios") {
    const value = content.pricing ?? defaultPricing;
    return (
      <>
        <div className="admin-reserved-note">
          <strong>Sección reservada</strong>
          <p>Estructura de precios pendiente de definir. No aparecerá en el sitio mientras el interruptor esté apagado.</p>
        </div>
        <ToggleField label="Mostrar sección Precios en el sitio" checked={value.enabled} onChange={(enabled) => set("pricing", { ...value, enabled })} />
        <FormSection title="Contenido provisional">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("pricing", { ...value, eyebrow })} disabled={!value.enabled} />
          <TextField label="Título" value={value.title} onChange={(title) => set("pricing", { ...value, title })} disabled={!value.enabled} />
          <TextAreaField label="Introducción" value={value.intro} onChange={(intro) => set("pricing", { ...value, intro })} disabled={!value.enabled} />
        </FormSection>
        <div className={!value.enabled ? "admin-disabled-editor" : ""}>
          <ListEditor
            label="Planes"
            items={value.plans}
            onChange={(plans) => value.enabled && set("pricing", { ...value, plans })}
            createItem={() => ({
              name: "Nuevo plan",
              priceFrom: "Desde",
              features: [],
              buttonLabel: "Consultar",
              buttonHref: "#contacto",
              featured: false,
            })}
            getLabel={(item) => item.name}
            renderItem={(item, _index, change) => (
              <>
                <ToggleField label="Plan destacado" checked={item.featured} onChange={(featured) => change({ ...item, featured })} disabled={!value.enabled} />
                <TextField label="Nombre" value={item.name} onChange={(name) => change({ ...item, name })} disabled={!value.enabled} />
                <TextField label="Precio desde" value={item.priceFrom} onChange={(priceFrom) => change({ ...item, priceFrom })} disabled={!value.enabled} />
                <TagsField label="Características" value={item.features} onChange={(features) => change({ ...item, features })} />
                <TextField label="Botón" value={item.buttonLabel} onChange={(buttonLabel) => change({ ...item, buttonLabel })} disabled={!value.enabled} />
                <LinkField label="Enlace" value={item.buttonHref} onChange={(buttonHref) => change({ ...item, buttonHref })} />
              </>
            )}
          />
        </div>
      </>
    );
  }
  if (section === "proposito") {
    const value = content.purpose;
    return (
      <>
        <FormSection title="Propósito">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("purpose", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("purpose", { ...value, title })} required />
          <TextAreaField label="Texto" value={value.description} onChange={(description) => set("purpose", { ...value, description })} maxLength={300} />
        </FormSection>
        <ListEditor
          label="Principios"
          items={value.principles}
          onChange={(principles) => set("purpose", { ...value, principles })}
          createItem={() => ({
            number: String(value.principles.length + 1).padStart(2, "0"),
            label: "NUEVO",
            description: "",
          })}
          getLabel={(item) => `${item.number} ${item.label}`}
          renderItem={(item, _index, change) => (
            <>
              <TextField label="Número" value={item.number} onChange={(number) => change({ ...item, number })} />
              <TextField label="Palabra" value={item.label} onChange={(label) => change({ ...item, label })} />
              <TextField label="Frase" value={item.description} onChange={(description) => change({ ...item, description })} />
            </>
          )}
        />
      </>
    );
  }
  if (section === "equipo") {
    const value = content.team;
    return (
      <>
        <FormSection title="Encabezado">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("team", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("team", { ...value, title })} required />
        </FormSection>
        <ListEditor
          label="Integrantes"
          items={value.members}
          onChange={(members) => set("team", { ...value, members })}
          createItem={() => ({
            name: "Nuevo integrante",
            initials: "NI",
            role: "",
            bio: "",
            photo: "",
            photoAlt: "",
            links: [],
          })}
          getLabel={(item) => item.name}
          renderItem={(item, _index, change) => (
            <>
              <TextField label="Nombre" value={item.name} onChange={(name) => change({ ...item, name })} required />
              <TextField label="Iniciales" value={item.initials} onChange={(initials) => change({ ...item, initials })} maxLength={4} />
              <TextField label="Rol" value={item.role} onChange={(role) => change({ ...item, role })} />
              <TextAreaField label="Frase" value={item.bio} onChange={(bio) => change({ ...item, bio })} maxLength={220} />
              <ImageField
                label="Foto"
                value={{
                  url: item.photo ?? "",
                  alt: item.photoAlt ?? "",
                  edit: item.photoEdit,
                }}
                onUpload={uploadImage}
                aspectOptions={[{ label: "1:1", value: 1 }]}
                recommended={{ width: 800, height: 800 }}
                maxSize={{ width: 800, height: 800 }}
                contextPreview="team"
                onChange={(image) =>
                  change({
                    ...item,
                    photo: image.url,
                    photoAlt: image.alt,
                    photoEdit: image.edit,
                  })
                }
              />
              <ListEditor
                label="Enlaces"
                items={item.links ?? []}
                onChange={(links) => change({ ...item, links })}
                createItem={() => ({ label: "Sitio", href: "" })}
                getLabel={(link) => link.label}
                renderItem={(link, _linkIndex, changeLink) => (
                  <>
                    <TextField label="Nombre" value={link.label} onChange={(label) => changeLink({ ...link, label })} />
                    <LinkField label="URL" value={link.href} onChange={(href) => changeLink({ ...link, href })} />
                  </>
                )}
              />
            </>
          )}
        />
      </>
    );
  }
  if (section === "faq") {
    const value = content.faq;
    return (
      <>
        <FormSection title="Bloque lateral">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("faq", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("faq", { ...value, title })} />
          <TextField label="Frase de ayuda" value={value.prompt} onChange={(prompt) => set("faq", { ...value, prompt })} />
          <TextField label="Botón" value={value.cta.label} onChange={(label) => set("faq", { ...value, cta: { ...value.cta, label } })} />
          <LinkField label="Enlace" value={value.cta.href} onChange={(href) => set("faq", { ...value, cta: { ...value.cta, href } })} />
        </FormSection>
        <ListEditor
          label="Preguntas"
          items={value.items}
          onChange={(items) => set("faq", { ...value, items })}
          createItem={() => ({ question: "Nueva pregunta", answer: "" })}
          getLabel={(item) => item.question}
          renderItem={(item, _index, change) => (
            <>
              <TextField label="Pregunta" value={item.question} onChange={(question) => change({ ...item, question })} required />
              <TextAreaField label="Respuesta" value={item.answer} onChange={(answer) => change({ ...item, answer })} rows={5} required />
            </>
          )}
        />
      </>
    );
  }
  if (section === "contacto") {
    const value = content.contact;
    return (
      <>
        <FormSection title="Contenido">
          <TextField label="Etiqueta" value={value.eyebrow} onChange={(eyebrow) => set("contact", { ...value, eyebrow })} />
          <TextField label="Título" value={value.title} onChange={(title) => set("contact", { ...value, title })} required />
          <TextAreaField label="Texto" value={value.description} onChange={(description) => set("contact", { ...value, description })} />
          <TextField label="Correo" type="email" value={value.email} onChange={(email) => set("contact", { ...value, email })} required error={!/^\S+@\S+\.\S+$/.test(value.email) ? "Escribe un correo válido." : undefined} />
          <TextField label="Teléfono visible" type="tel" value={value.whatsappLabel} onChange={(whatsappLabel) => set("contact", { ...value, whatsappLabel })} />
          <LinkField label="Enlace de WhatsApp" value={value.whatsappHref} onChange={(whatsappHref) => set("contact", { ...value, whatsappHref })} required />
          <TextField label="Texto del botón Enviar" value={value.submitLabel ?? "ENVIAR"} onChange={(submitLabel) => set("contact", { ...value, submitLabel })} />
          <TextField label="Mensaje de éxito" value={value.successMessage ?? "Mensaje enviado correctamente."} onChange={(successMessage) => set("contact", { ...value, successMessage })} />
        </FormSection>
      </>
    );
  }
  const value = content.footer;
  const setFooter = (footer: SiteContent["footer"]) => set("footer", footer);
  return (
    <>
      <FormSection title="Pie de página">
        <TextAreaField label="Descripción" value={value.description} onChange={(description) => setFooter({ ...value, description })} maxLength={180} />
      </FormSection>
      <ListEditor
        label="Columnas de enlaces"
        items={value.columns ?? []}
        onChange={(columns) => setFooter({ ...value, columns })}
        createItem={() => ({ title: "Nueva columna", links: [] })}
        getLabel={(item) => item.title}
        renderItem={(item, _index, change) => (
          <>
            <TextField label="Título" value={item.title} onChange={(title) => change({ ...item, title })} />
            <ListEditor
              label="Enlaces"
              items={item.links}
              onChange={(links) => change({ ...item, links })}
              createItem={() => ({ label: "Enlace", href: "" })}
              getLabel={(link) => link.label}
              renderItem={(link, _linkIndex, changeLink) => (
                <>
                  <TextField label="Texto" value={link.label} onChange={(label) => changeLink({ ...link, label })} />
                  <LinkField label="URL" value={link.href} onChange={(href) => changeLink({ ...link, href })} />
                </>
              )}
            />
          </>
        )}
      />
      <ListEditor
        label="Redes sociales"
        items={value.socials}
        onChange={(socials) => setFooter({ ...value, socials })}
        createItem={() => ({ label: "Nueva red", href: "" })}
        getLabel={(item) => item.label}
        renderItem={(item, _index, change) => (
          <>
            <TextField label="Nombre" value={item.label} onChange={(label) => change({ ...item, label })} />
            <LinkField label="URL" value={item.href} onChange={(href) => change({ ...item, href })} />
          </>
        )}
      />
      <FormSection title="Textos legales" description="Contenido provisional para las páginas de privacidad y términos.">
        <TextField
          label="Título de privacidad"
          value={content.legal.privacy.title}
          onChange={(title) =>
            onChange(
              {
                ...content,
                legal: {
                  ...content.legal,
                  privacy: { ...content.legal.privacy, title },
                },
              },
              "legal",
            )
          }
        />
        <TextField
          label="Fecha de privacidad"
          value={content.legal.privacy.date}
          onChange={(date) =>
            onChange(
              {
                ...content,
                legal: {
                  ...content.legal,
                  privacy: { ...content.legal.privacy, date },
                },
              },
              "legal",
            )
          }
        />
        <TextAreaField
          label="Privacidad"
          value={content.legal.privacy.paragraphs.join("\n\n")}
          onChange={(text) =>
            onChange(
              {
                ...content,
                legal: {
                  ...content.legal,
                  privacy: {
                    ...content.legal.privacy,
                    paragraphs: text.split(/\n\s*\n/).filter(Boolean),
                  },
                },
              },
              "legal",
            )
          }
          rows={7}
        />
        <TextField
          label="Título de términos"
          value={content.legal.terms.title}
          onChange={(title) =>
            onChange(
              {
                ...content,
                legal: {
                  ...content.legal,
                  terms: { ...content.legal.terms, title },
                },
              },
              "legal",
            )
          }
        />
        <TextField
          label="Fecha de términos"
          value={content.legal.terms.date}
          onChange={(date) =>
            onChange(
              {
                ...content,
                legal: {
                  ...content.legal,
                  terms: { ...content.legal.terms, date },
                },
              },
              "legal",
            )
          }
        />
        <TextAreaField
          label="Términos"
          value={content.legal.terms.paragraphs.join("\n\n")}
          onChange={(text) =>
            onChange(
              {
                ...content,
                legal: {
                  ...content.legal,
                  terms: {
                    ...content.legal.terms,
                    paragraphs: text.split(/\n\s*\n/).filter(Boolean),
                  },
                },
              },
              "legal",
            )
          }
          rows={7}
        />
      </FormSection>
    </>
  );
}

function LivePreview({ content, section }: { content: SiteContent; section: SectionSlug }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [scale, setScale] = useState(1);
  const widths = { desktop: 1440, tablet: 768, mobile: 390 } as const;
  const virtualWidth = widths[device];
  const virtualHeight = 900;
  const valid = useMemo(() => siteContentSchema.safeParse(content), [content]);
  const send = () => {
    if (!valid.success) return;
    const message: PreviewMessage = {
      type: "xonetr:preview-content",
      content: valid.data,
      section,
    };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  };
  useEffect(() => {
    const timer = window.setTimeout(send, 150);
    return () => window.clearTimeout(timer);
  }, [content, section]);
  useEffect(() => {
    const ready = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === "xonetr:preview-ready") send();
    };
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [content, section]);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resize = () => setScale(Math.min(1, Math.max(0.1, (element.clientWidth - 24) / virtualWidth)));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [virtualWidth]);
  const prepareFull = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!valid.success) {
      event.preventDefault();
      return;
    }
    storeFullPreview(valid.data);
  };
  return (
    <section className="admin-live-preview">
      <div className="admin-preview-toolbar">
        <div role="group" aria-label="Tamaño de vista previa">
          {(["desktop", "tablet", "mobile"] as const).map((item) => (
            <button type="button" className={device === item ? "is-active" : ""} aria-pressed={device === item} onClick={() => setDevice(item)} key={item}>
              {item === "desktop" ? "Escritorio" : item === "tablet" ? "Tablet" : "Móvil"}
            </button>
          ))}
        </div>
        <a className="admin-link-button" href="/portal/preview?full=1" target="_blank" rel="noreferrer" aria-disabled={!valid.success} onClick={prepareFull}>
          Abrir vista previa completa <AdminIcon name="arrow-up-right" className="admin-symbol" />
        </a>
      </div>
      {!valid.success && (
        <div className="admin-preview-warning" role="status">
          Completa los campos obligatorios para actualizar la vista previa.
        </div>
      )}
      <div ref={stage} className={`admin-preview-stage is-${device}`}>
        <div className="admin-preview-frame" style={{ width: virtualWidth * scale, height: virtualHeight * scale }}>
          <iframe
            ref={frame}
            title="Vista previa en vivo"
            src="/portal/preview"
            scrolling="no"
            onLoad={send}
            style={{
              width: virtualWidth,
              height: virtualHeight,
              transform: `scale(${scale})`,
            }}
          />
        </div>
      </div>
    </section>
  );
}

const legacySectionSlugs: Record<string, SectionSlug> = { proyectos: "landings" };

export function SectionEditorPage() {
  const { section } = useParams();
  const slug = (legacySectionSlugs[section ?? ""] ?? section ?? "") as SectionSlug;
  const item = editableSections.find((entry) => entry.to.endsWith(`/${slug}`));
  const { draft, loading, error, updateDraft, reload } = useAdminContent();
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  if (loading)
    return (
      <div className="admin-skeleton-grid">
        <i />
        <i />
        <i />
      </div>
    );
  if (error || !draft)
    return (
      <div className="admin-state">
        <span aria-hidden="true">!</span>
        <h2>No se pudo abrir el editor</h2>
        <p>{error ?? "El contenido no está disponible."}</p>
        <button className="admin-button admin-button--secondary" onClick={() => void reload()}>
          Reintentar
        </button>
      </div>
    );
  if (!item)
    return (
      <div className="admin-state">
        <span aria-hidden="true">?</span>
        <h2>Sección no encontrada</h2>
      </div>
    );
  return (
    <>
      <div className="admin-editor-tabs" role="tablist" aria-label="Vista del editor">
        <button role="tab" aria-selected={mobilePane === "edit"} onClick={() => setMobilePane("edit")}>
          Editar
        </button>
        <button role="tab" aria-selected={mobilePane === "preview"} onClick={() => setMobilePane("preview")}>
          Vista previa
        </button>
      </div>
      <div className={`admin-editor-shell mobile-pane-${mobilePane}`}>
        <section className="admin-editor-panel">
          <header>
            <p className="admin-kicker">// EDITOR</p>
            <p>Los cambios se muestran al instante. Guarda el borrador cuando quieras conservarlos.</p>
          </header>
          <nav className="admin-editor-index scrollbar-custom" aria-label="Índice del editor">
            {editorAnchors[slug].map((label) => (
              <a key={label} href={`#${anchorId(label)}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="admin-editor-scroll">
            <EditorFields section={slug} content={draft} onChange={updateDraft} />
          </div>
        </section>
        <LivePreview content={draft} section={slug} />
      </div>
    </>
  );
}
