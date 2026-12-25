import { useEffect, useState, type FormEvent } from 'react';
import {
  DEFAULT_RESTAURANT_SETTINGS,
  THEME_PRESETS,
} from '../../config/defaultRestaurant';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  saveRestaurantSettings,
  seedSampleRestaurantData,
  uploadImageAsset,
} from '../../services/dataService';
import { isFirebaseConfigured } from '../../services/firebase';
import type { RestaurantSettings } from '../../types/models';

export function AdminSettingsTab() {
  const { settings } = useRestaurant();
  const [form, setForm] = useState<RestaurantSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'banner' | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleUpload = async (field: 'logo' | 'banner', file: File | null) => {
    if (!file) return;
    setUploading(field);
    setNotice(null);
    try {
      const url = await uploadImageAsset(file, 'branding');
      setForm((prev) =>
        field === 'logo' ? { ...prev, logoUrl: url } : { ...prev, bannerUrl: url },
      );
      setNotice({
        type: 'success',
        text: `${field === 'logo' ? 'Logo' : 'Banner'} uploaded. Click "Save Restaurant Settings" to publish.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await saveRestaurantSettings(form);
      setNotice({
        type: 'success',
        text: 'Restaurant branding and settings saved! Customer pages update immediately.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await seedSampleRestaurantData();
      setNotice({
        type: 'success',
        text: 'Sample restaurant branding, categories, menu items, and tables loaded!',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to seed sample data.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {notice && <div className={`qr-alert qr-alert--${notice.type}`}>{notice.text}</div>}

      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <h2>Restaurant Identity &amp; Contact</h2>
          <p style={{ fontSize: '0.88rem', color: '#6a5b51' }}>
            Customize every client&apos;s restaurant name, description, hours, currency, and tax here — no code editing required.
          </p>
        </div>

        <div className="qr-field-grid">
          <div className="qr-field">
            <label htmlFor="set-name">Restaurant Name</label>
            <input
              id="set-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-tagline">Tagline</label>
            <input
              id="set-tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="qr-field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="set-hero-title">Home Hero Headline</label>
            <input
              id="set-hero-title"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            />
          </div>
          <div className="qr-field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="set-desc">About / Description</label>
            <textarea
              id="set-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-phone">Phone Number</label>
            <input
              id="set-phone"
              value={form.contact.phone}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-email">Email Address</label>
            <input
              id="set-email"
              type="email"
              value={form.contact.email}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
              }
            />
          </div>
          <div className="qr-field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="set-address">Address</label>
            <input
              id="set-address"
              value={form.contact.address}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, address: e.target.value } })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-weekdays">Weekday Hours</label>
            <input
              id="set-weekdays"
              value={form.hours.weekdays}
              onChange={(e) =>
                setForm({ ...form, hours: { ...form.hours, weekdays: e.target.value } })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-weekends">Weekend Hours</label>
            <input
              id="set-weekends"
              value={form.hours.weekends}
              onChange={(e) =>
                setForm({ ...form, hours: { ...form.hours, weekends: e.target.value } })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-currency">Currency Symbol</label>
            <input
              id="set-currency"
              value={form.currencySymbol}
              onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
            />
          </div>
          <div className="qr-field">
            <label htmlFor="set-tax">Tax Rate (%)</label>
            <input
              id="set-tax"
              type="number"
              min="0"
              max="40"
              step="0.1"
              value={form.taxRatePercent}
              onChange={(e) =>
                setForm({ ...form, taxRatePercent: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>
      </section>

      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2>Logo &amp; Banner Images</h2>
        <div className="qr-field-grid">
          <div className="qr-field">
            <label htmlFor="set-logo-file">Upload Restaurant Logo</label>
            <input
              id="set-logo-file"
              type="file"
              accept="image/*"
              disabled={uploading === 'logo'}
              onChange={(e) => void handleUpload('logo', e.target.files?.[0] ?? null)}
            />
            {form.logoUrl && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.35rem' }}>
                <img src={form.logoUrl} alt="Logo preview" style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 8, border: '1px solid #ddd' }} />
                <button
                  type="button"
                  className="qr-btn qr-btn--ghost qr-btn--sm"
                  onClick={() => setForm({ ...form, logoUrl: '' })}
                >
                  Remove Logo
                </button>
              </div>
            )}
          </div>

          <div className="qr-field">
            <label htmlFor="set-banner-file">Upload Cover / Banner Image</label>
            <input
              id="set-banner-file"
              type="file"
              accept="image/*"
              disabled={uploading === 'banner'}
              onChange={(e) => void handleUpload('banner', e.target.files?.[0] ?? null)}
            />
            {form.bannerUrl && (
              <img
                src={form.bannerUrl}
                alt="Banner preview"
                style={{ width: '100%', height: 96, objectFit: 'cover', borderRadius: 8, marginTop: '0.35rem' }}
              />
            )}
          </div>
        </div>
      </section>

      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2>Theme Colors &amp; Branding</h2>
            <p style={{ fontSize: '0.88rem', color: '#6a5b51' }}>
              Pick a preset or customize exact brand colors.
            </p>
          </div>
          <button
            type="button"
            className="qr-btn qr-btn--ghost qr-btn--sm"
            onClick={() =>
              setForm({ ...form, theme: DEFAULT_RESTAURANT_SETTINGS.theme })
            }
          >
            Reset Default Colors
          </button>
        </div>

        <div className="qr-pill-tabs">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className="qr-pill-tab"
              onClick={() => setForm({ ...form, theme: preset.theme })}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: preset.theme.primaryColor,
                  marginRight: 6,
                }}
              />
              {preset.name}
            </button>
          ))}
        </div>

        <div className="qr-field-grid">
          <div className="qr-field">
            <label htmlFor="col-primary">Primary Color (Buttons &amp; Highlights)</label>
            <input
              id="col-primary"
              type="color"
              value={form.theme.primaryColor}
              onChange={(e) =>
                setForm({
                  ...form,
                  theme: { ...form.theme, primaryColor: e.target.value },
                })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="col-hover">Primary Hover Color</label>
            <input
              id="col-hover"
              type="color"
              value={form.theme.primaryHoverColor}
              onChange={(e) =>
                setForm({
                  ...form,
                  theme: { ...form.theme, primaryHoverColor: e.target.value },
                })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="col-accent">Dark Accent / Headings</label>
            <input
              id="col-accent"
              type="color"
              value={form.theme.accentColor}
              onChange={(e) =>
                setForm({
                  ...form,
                  theme: { ...form.theme, accentColor: e.target.value },
                })
              }
            />
          </div>
          <div className="qr-field">
            <label htmlFor="col-bg">Page Background Color</label>
            <input
              id="col-bg"
              type="color"
              value={form.theme.backgroundColor}
              onChange={(e) =>
                setForm({
                  ...form,
                  theme: { ...form.theme, backgroundColor: e.target.value },
                })
              }
            />
          </div>
        </div>
      </section>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="submit" className="qr-btn qr-btn--primary" disabled={saving || Boolean(uploading)}>
          {saving ? 'Saving...' : 'Save Restaurant Settings'}
        </button>
        <button
          type="button"
          className="qr-btn qr-btn--ghost"
          disabled={saving}
          onClick={() => void handleSeed()}
        >
          Seed Sample Menu &amp; Tables
        </button>
      </div>

      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <h3>Backend Connection Status</h3>
        <p style={{ fontSize: '0.9rem', color: '#5c4e44' }}>
          {isFirebaseConfigured ? (
            <>
              ✅ Connected to live <strong>Firebase</strong> (Firestore, Auth, Storage, Cloud Functions).
            </>
          ) : (
            <>
              ⚠️ Running in <strong>Local Demo Mode</strong>. Add your client&apos;s Firebase keys to <code>.env</code> (see <code>.env.example</code> and <code>CLIENT_SETUP_GUIDE.md</code>) and rebuild to connect live Firebase.
            </>
          )}
        </p>
      </section>
    </form>
  );
}
