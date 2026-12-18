import {
  saveHomepage,
  saveNavigation,
  saveTestimonials,
  saveWebsiteSettings,
} from "@/app/admin/(protected)/cms-actions";
import type { SiteValue } from "@/lib/cms/site-settings";

type HomepageSection = Record<string, unknown> & { key: string };

export function HomepageEditor({
  pageTitle,
  pageSubtitle,
  sections,
  media,
  saved,
}: {
  pageTitle: string;
  pageSubtitle: string;
  sections: HomepageSection[];
  media: { id: string; filename: string }[];
  saved: boolean;
}) {
  const hero = sections.find((section) => section.key === "hero");
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Homepage Builder"
        description="Simpan sebagai draft; terbitkan halaman dari modul Pages setelah meninjau perubahan."
      />
      {saved && <p className="admin-alert" role="status">Draft beranda berhasil disimpan.</p>}
      <form className="admin-form-card" action={saveHomepage}>
        <h2 className="admin-form-subheading">SEO dasar beranda</h2>
        <TextField name="page_title" label="Judul halaman" value={pageTitle} required />
        <label className="admin-field">
          Deskripsi halaman
          <textarea name="page_subtitle" rows={3} maxLength={1000} defaultValue={pageSubtitle} />
        </label>
        <h2 className="admin-form-subheading">Hero</h2>
        {hero && (
          <>
            <TextField
              name="hero_eyebrow"
              label="Eyebrow"
              value={String(hero.eyebrow ?? "")}
            />
            <TextField
              name="hero_title"
              label="Judul hero"
              value={String(hero.title ?? "")}
              required
            />
            <label className="admin-field">
              Deskripsi hero
              <textarea
                name="hero_description"
                rows={4}
                maxLength={1000}
                defaultValue={String(hero.description ?? "")}
              />
            </label>
            <div className="admin-form-grid">
              <TextField
                name="hero_primary_label"
                label="Teks tombol utama"
                value={stringProperty(hero.primaryCta, "label")}
                required
              />
              <TextField
                name="hero_primary_href"
                label="Tautan tombol utama"
                value={stringProperty(hero.primaryCta, "href")}
                required
              />
              <TextField
                name="hero_secondary_label"
                label="Teks tombol kedua"
                value={stringProperty(hero.secondaryCta, "label")}
                required
              />
              <TextField
                name="hero_secondary_href"
                label="Tautan tombol kedua"
                value={stringProperty(hero.secondaryCta, "href")}
                required
              />
            </div>
          </>
        )}
        {sections.map((section, index) => (
          <div className="admin-homepage-section" key={section.key}>
            <h2 className="admin-form-subheading">{String(section.title ?? section.key)}</h2>
            <div className="admin-form-grid">
              {section.key !== "hero" && (
                <>
                  <TextField
                    name={`title_${section.key}`}
                    label="Judul bagian"
                    value={String(section.title ?? "")}
                  />
                  <label className="admin-field">
                    Deskripsi
                    <textarea
                      name={`description_${section.key}`}
                      rows={3}
                      maxLength={1500}
                      defaultValue={String(section.description ?? "")}
                    />
                  </label>
                </>
              )}
              <label className="admin-field">
                Urutan tampil
                <input
                  type="number"
                  name={`order_${section.key}`}
                  min={0}
                  max={100}
                  defaultValue={String(section.display_order ?? index)}
                />
              </label>
              <label className="admin-field">
                Gambar
                <select name={`image_${section.key}`} defaultValue="">
                  <option value="">Pertahankan gambar saat ini</option>
                  {media.map((item) => (
                    <option key={item.id} value={item.id}>{item.filename}</option>
                  ))}
                </select>
              </label>
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  name={`visible_${section.key}`}
                  defaultChecked={section.is_visible !== false}
                />
                <span>Tampilkan bagian</span>
              </label>
            </div>
          </div>
        ))}
        <button className="admin-button admin-button--primary" type="submit">Simpan draft beranda</button>
      </form>
    </section>
  );
}

export function WebsiteSettingsEditor({
  value,
  saved,
}: {
  value: SiteValue;
  saved: boolean;
}) {
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Website Settings"
        description="Kontak dan identitas bisnis yang sudah digunakan pada website."
      />
      {saved && <p className="admin-alert" role="status">Pengaturan berhasil disimpan.</p>}
      <form className="admin-form-card" action={saveWebsiteSettings}>
        <div className="admin-form-grid">
          <TextField name="name" label="Nama bisnis" value={value.name} required />
          <TextField name="tagline" label="Tagline" value={value.tagline} />
          <TextField name="wa" label="Nomor WhatsApp (angka)" value={value.contact.wa} required />
          <TextField name="waTampil" label="Nomor WhatsApp tampilan" value={value.contact.waTampil} />
          <TextField name="email" label="Email bisnis" value={value.contact.email} required type="email" />
          <TextField name="alamat" label="Alamat" value={value.contact.alamat} required />
          <TextField name="addressLine" label="Alamat terstruktur" value={value.addressLine} />
          <TextField name="instagram1" label="Instagram pertama" value={value.contact.ig[0]?.url ?? ""} type="url" required />
          <TextField name="instagram2" label="Instagram kedua" value={value.contact.ig[1]?.url ?? ""} type="url" required />
          <TextField name="copyright" label="Copyright footer" value={value.copyright} />
          <TextField name="whatsappGreeting" label="Sapaan WhatsApp" value={String(value.whatsappGreeting ?? "")} />
        </div>
        <label className="admin-field admin-field--wide">
          Deskripsi bisnis
          <textarea name="description" rows={4} maxLength={1000} defaultValue={value.description} />
        </label>
        <button className="admin-button admin-button--primary" type="submit">Simpan pengaturan</button>
      </form>
    </section>
  );
}

export function TestimonialsEditor({
  value,
  error,
  saved,
}: {
  value: SiteValue;
  error?: string;
  saved: boolean;
}) {
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Testimonials"
        description="Kelola kutipan yang sudah ada. Jangan menambahkan ulasan yang belum diberikan pelanggan."
      />
      {saved && <p className="admin-alert" role="status">Testimoni berhasil disimpan.</p>}
      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          {error === "incomplete" ? "Isi nama dan kutipan, atau hapus testimoni tersebut." : "Data testimoni tidak valid."}
        </p>
      )}
      <form className="admin-form-card" action={saveTestimonials}>
        <input type="hidden" name="count" value={value.testimonials.length} />
        {value.testimonials.map((item, index) => (
          <div className="admin-testimonial-editor" key={`${item.name}-${index}`}>
            <label className="admin-field">
              Nama
              <input name={`name_${index}`} defaultValue={item.name} maxLength={120} />
            </label>
            <label className="admin-field">
              Kutipan
              <textarea name={`quote_${index}`} defaultValue={item.quote} maxLength={1000} rows={3} />
            </label>
            <label className="admin-checkbox">
              <input type="checkbox" name={`remove_${index}`} />
              <span>Hapus dari website</span>
            </label>
          </div>
        ))}
        <h2 className="admin-form-subheading">Tambah testimoni yang telah disetujui</h2>
        <label className="admin-field">
          Nama pelanggan
          <input name="new_name" maxLength={120} />
        </label>
        <label className="admin-field">
          Kutipan persis dari pelanggan
          <textarea name="new_quote" maxLength={1000} rows={3} />
        </label>
        <button className="admin-button admin-button--primary" type="submit">Simpan testimoni</button>
      </form>
    </section>
  );
}

export function NavigationEditor({
  value,
  saved,
  error,
}: {
  value: SiteValue;
  saved: boolean;
  error?: string;
}) {
  const items = [
    ...value.nav,
    { label: "", href: "", children: [] as { label: string; href: string }[] },
  ];
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Navigation Manager"
        description="Ubah label dan tujuan tautan navigasi yang sudah dipakai website."
      />
      {saved && <p className="admin-alert" role="status">Navigasi berhasil disimpan.</p>}
      {error && <p className="admin-alert admin-alert--error" role="alert">Pastikan label dan tautan tidak dibiarkan kosong, kecuali baris baru yang tidak digunakan.</p>}
      <form className="admin-form-card" action={saveNavigation}>
        <input type="hidden" name="count" value={items.length} />
        {items.map((item, index) => (
          <div className="admin-navigation-editor" key={`${item.href}-${index}`}>
            <input type="hidden" name={`children_count_${index}`} value={(item.children?.length ?? 0) + 1} />
            <div className="admin-form-grid">
              <label className="admin-field">
                Label
                <input name={`label_${index}`} defaultValue={item.label} maxLength={80} />
              </label>
              <label className="admin-field">
                Tautan
                <input name={`href_${index}`} defaultValue={item.href} maxLength={500} />
              </label>
            </div>
            {item.children && [...item.children, { label: "", href: "" }].map((child, childIndex) => (
              <div className="admin-form-grid admin-navigation-editor__child" key={`${child.href}-${childIndex}`}>
                <label className="admin-field">
                  Submenu
                  <input
                    name={`child_label_${index}_${childIndex}`}
                    defaultValue={child.label}
                    maxLength={80}
                  />
                </label>
                <label className="admin-field">
                  Tautan submenu
                  <input
                    name={`child_href_${index}_${childIndex}`}
                    defaultValue={child.href}
                    maxLength={500}
                  />
                </label>
              </div>
            ))}
          </div>
        ))}
        <button className="admin-button admin-button--primary" type="submit">Simpan navigasi</button>
      </form>
    </section>
  );
}

function ModuleIntro({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-eyebrow">WEBSITE CONTENT</p>
        <h1 className="admin-page-title">{title}</h1>
        <p className="admin-page-description">{description}</p>
      </div>
    </div>
  );
}

function TextField({
  name,
  label,
  value,
  type = "text",
  required = false,
}: {
  name: string;
  label: string;
  value: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="admin-field">
      {label}
      <input type={type} name={name} defaultValue={value} required={required} />
    </label>
  );
}

function stringProperty(value: unknown, key: string) {
  if (!value || typeof value !== "object" || !(key in value)) return "";
  const property = (value as Record<string, unknown>)[key];
  return typeof property === "string" ? property : "";
}
