import {
  publishPage,
  saveAboutPage,
  saveHomepage,
  saveNavigation,
  saveTestimonials,
  saveWebsiteSettings,
  unpublishPage,
} from "@/app/admin/(protected)/cms-actions";
import type { SiteValue } from "@/lib/cms/site-settings";
import { AdminNotice, AdminSubmitButton } from "@/components/admin/AdminFeedback";
import { MediaUploadPicker } from "@/components/admin/MediaUploadPicker";

type HomepageSection = Record<string, unknown> & { key: string };

export function AboutPageEditor({
  page,
  about,
  media,
  notice,
}: {
  page: { id: string; title: string; subtitle: string; status: string };
  about: { heroTitle: string; story: string; values: string[]; heroImageId: string; heroImage: string; heroImageAlt: string };
  media: { id: string; filename: string; url: string }[];
  notice: { saved?: string; published?: string; unpublished?: string; error?: string };
}) {
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Tentang Dinar"
        description="Edit judul, cerita, dan cara kerja yang tampil di halaman Tentang Dinar."
      />
      <AdminNotice
        message={notice.saved ? "Draft Tentang Dinar berhasil disimpan." : notice.published ? "Halaman Tentang Dinar berhasil diterbitkan." : notice.unpublished ? "Halaman Tentang Dinar disembunyikan." : notice.error ? "Perubahan gagal disimpan. Periksa isian lalu coba lagi." : ""}
        tone={notice.error ? "error" : "success"}
      />
      <form className="admin-form-card" action={saveAboutPage}>
        <input type="hidden" name="id" value={page.id} />
        <h2 className="admin-form-subheading">Bagian pembuka</h2>
        <TextField name="hero_title" label="Judul yang dilihat pengunjung" value={about.heroTitle} required />
        <TextField name="seo_title" label="Judul untuk mesin pencari" value={page.title} required />
        <label className="admin-field admin-field--wide">
          Deskripsi pembuka
          <textarea name="subtitle" rows={3} maxLength={1000} defaultValue={page.subtitle} required />
        </label>
        <MediaUploadPicker name="hero_image_id" label="Foto utama halaman" media={media} value={about.heroImageId} imageUrl={about.heroImage} emptyLabel="Pertahankan foto saat ini" />
        <TextField name="hero_image_alt" label="Deskripsi foto (alt text)" value={about.heroImageAlt} />
        <h2 className="admin-form-subheading">Cerita Dinar</h2>
        <label className="admin-field admin-field--wide">
          Paragraf cerita (pisahkan paragraf dengan satu baris kosong)
          <textarea name="story" rows={8} maxLength={5000} defaultValue={about.story} />
        </label>
        <label className="admin-field admin-field--wide">
          Cara kami bekerja (satu poin per baris)
          <textarea name="values" rows={6} maxLength={2000} defaultValue={about.values.join("\n")} />
        </label>
        <AdminSubmitButton>Simpan sebagai draft</AdminSubmitButton>
      </form>
      <div className="admin-page-actions">
        <form action={publishPage}>
          <input type="hidden" name="id" value={page.id} />
          <input type="hidden" name="returnTo" value="/admin/about/" />
          <AdminSubmitButton>Terbitkan perubahan</AdminSubmitButton>
        </form>
        {page.status === "published" && (
          <form action={unpublishPage}>
            <input type="hidden" name="id" value={page.id} />
            <input type="hidden" name="returnTo" value="/admin/about/" />
            <AdminSubmitButton className="admin-button admin-button--secondary">Sembunyikan halaman</AdminSubmitButton>
          </form>
        )}
        <a className="admin-button admin-button--secondary" href="/tentang-dinar/" target="_blank" rel="noreferrer">Lihat halaman</a>
      </div>
    </section>
  );
}

export function HomepageEditor({
  pageId,
  pageStatus,
  pageTitle,
  pageSubtitle,
  sections,
  media,
  saved,
  published,
  unpublished,
  error,
}: {
  pageId: string;
  pageStatus: string;
  pageTitle: string;
  pageSubtitle: string;
  sections: HomepageSection[];
  media: { id: string; filename: string; url: string }[];
  saved: boolean;
  published?: string;
  unpublished?: string;
  error?: string;
}) {
  const hero = sections.find((section) => section.key === "hero");
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Beranda"
        description="Edit bagian beranda, simpan sebagai draft, lalu terbitkan setelah ditinjau."
      />
      <AdminNotice message={saved ? "Draft beranda berhasil disimpan." : published ? "Beranda berhasil diterbitkan." : unpublished ? "Beranda berhasil disembunyikan dari website." : error ? "Draft gagal disimpan. Periksa data dan coba lagi." : ""} tone={error ? "error" : "success"} />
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
              <MediaUploadPicker
                name={`image_${section.key}`}
                label="Foto bagian"
                media={media}
                value={String(section.image_id ?? "")}
                imageUrl={typeof section.image === "string" ? section.image : ""}
                emptyLabel="Pertahankan foto saat ini"
              />
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  name={`visible_${section.key}`}
                  defaultChecked={section.is_visible !== false}
                />
                <span>Tampilkan bagian</span>
              </label>
            </div>
            {section.key === "services" && Array.isArray(section.items) && (
              <div className="admin-homepage-items">
                <input type="hidden" name="cards_services_count" value="4" />
                <p className="admin-helper-text">Empat pilihan utama yang tampil di beranda. Detail lengkap keenam kategori layanan dikelola di menu Layanan.</p>
                {section.items.slice(0, 4).map((value, itemIndex) => {
                  const item = value && typeof value === "object" ? value as Record<string, unknown> : {};
                  return (
                    <div className="admin-homepage-item" key={`service-${itemIndex}`}>
                      <h3>Pilihan {itemIndex + 1}</h3>
                      <TextField name={`card_services_title_${itemIndex}`} label="Nama kartu" value={String(item.title ?? "")} required />
                      <label className="admin-field">Deskripsi<textarea name={`card_services_description_${itemIndex}`} rows={3} maxLength={600} defaultValue={String(item.description ?? "")} /></label>
                      <div className="admin-form-grid">
                        <TextField name={`card_services_cta_${itemIndex}`} label="Teks tombol" value={String(item.cta ?? "")} required />
                        <TextField name={`card_services_href_${itemIndex}`} label="Tautan halaman" value={String(item.href ?? "")} required />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {section.key === "price-examples" && Array.isArray(section.items) && (
              <div className="admin-homepage-items">
                <input type="hidden" name="cards_price-examples_count" value="4" />
                <p className="admin-helper-text">Harga diambil dari paket atau price list, jadi perubahan harga pada menu terkait ikut tampil di sini.</p>
                {section.items.slice(0, 4).map((value, itemIndex) => {
                  const item = value && typeof value === "object" ? value as Record<string, unknown> : {};
                  const source = String(item.source ?? "");
                  return (
                    <div className="admin-homepage-item" key={`price-${itemIndex}`}>
                      <h3>Harga pilihan {itemIndex + 1}</h3>
                      <div className="admin-form-grid">
                        <TextField name={`card_price-examples_label_${itemIndex}`} label="Nama harga" value={String(item.label ?? "")} required />
                        <label className="admin-field">Data harga<select name={`card_price-examples_source_${itemIndex}`} defaultValue={source} required>
                          <option value="package:makeup-wisuda-lily">Paket Wisuda Lily</option>
                          <option value="package:makeup-pengantin-nonpaes">Makeup Pengantin Non-Paes</option>
                          <option value="package:wedding-silver">Wedding Package Silver</option>
                          <option value="pricing:jahit:Kebaya">Jasa Jahit Kebaya</option>
                        </select></label>
                        <TextField name={`card_price-examples_href_${itemIndex}`} label="Tautan halaman" value={String(item.href ?? "")} required />
                      </div>
                      <label className="admin-field">Keterangan<textarea name={`card_price-examples_detail_${itemIndex}`} rows={2} maxLength={500} defaultValue={String(item.detail ?? "")} /></label>
                    </div>
                  );
                })}
              </div>
            )}
            {Array.isArray(section.items) && !["services", "price-examples"].includes(section.key) && (
              <details className="admin-advanced-json">
                <summary>Pengaturan isi lanjutan</summary>
                <label className="admin-field">
                  Data bagian
                  <textarea name={`items_${section.key}`} rows={Math.min(14, Math.max(5, section.items.length + 2))} defaultValue={JSON.stringify(section.items, null, 2)} spellCheck={false} />
                </label>
              </details>
            )}
            {typeof section.body === "string" && (
              <label className="admin-field">
                Teks isi
                <textarea name={`body_${section.key}`} rows={4} defaultValue={section.body} maxLength={2500} />
              </label>
            )}
            {Array.isArray(section.points) && (
              <label className="admin-field">
                Poin utama (satu per baris)
                <textarea name={`points_${section.key}`} rows={4} defaultValue={section.points.join("\n")} maxLength={2000} />
              </label>
            )}
          </div>
        ))}
        <div className="admin-page-actions">
          <AdminSubmitButton>Simpan draft beranda</AdminSubmitButton>
          <a className="admin-button admin-button--secondary" href="/" target="_blank" rel="noreferrer">Lihat beranda</a>
        </div>
      </form>
      <div className="admin-page-actions">
        <form action={publishPage}>
          <input type="hidden" name="id" value={pageId} />
          <input type="hidden" name="returnTo" value="/admin/homepage/" />
          <AdminSubmitButton>Terbitkan ke website</AdminSubmitButton>
        </form>
        {pageStatus === "published" && (
          <form action={unpublishPage}>
            <input type="hidden" name="id" value={pageId} />
            <input type="hidden" name="returnTo" value="/admin/homepage/" />
            <AdminSubmitButton className="admin-button admin-button--secondary">Sembunyikan beranda</AdminSubmitButton>
          </form>
        )}
      </div>
    </section>
  );
}

export function WebsiteSettingsEditor({
  value,
  saved,
  error,
}: {
  value: SiteValue;
  saved: boolean;
  error?: string;
}) {
  return (
    <section className="admin-content">
      <ModuleIntro
        title="Kontak"
        description="Kelola nomor WhatsApp, alamat, Instagram, dan informasi bisnis yang tampil di website."
      />
      <AdminNotice message={saved ? "Pengaturan berhasil disimpan." : error ? "Pengaturan gagal disimpan. Periksa data dan coba lagi." : ""} tone={error ? "error" : "success"} />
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
        <AdminSubmitButton>Simpan kontak dan identitas</AdminSubmitButton>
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
      <AdminNotice
        message={saved
          ? "Testimoni berhasil disimpan."
          : error === "incomplete"
            ? "Isi nama dan kutipan, atau hapus testimoni tersebut."
            : error
              ? "Data testimoni tidak valid. Periksa kembali lalu coba lagi."
              : ""}
        tone={error ? "error" : "success"}
      />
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
        <AdminSubmitButton>Simpan testimoni</AdminSubmitButton>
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
      <AdminNotice message={saved ? "Navigasi berhasil disimpan." : error ? "Periksa label dan tautan navigasi, lalu coba lagi." : ""} tone={error ? "error" : "success"} />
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
        <AdminSubmitButton>Simpan navigasi</AdminSubmitButton>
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
