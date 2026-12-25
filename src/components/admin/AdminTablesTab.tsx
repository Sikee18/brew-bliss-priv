import { useEffect, useState, type FormEvent } from 'react';
import QRCode from 'qrcode';
import { ConfirmModal } from '../ConfirmModal';
import { useRestaurant } from '../../context/RestaurantContext';
import { deleteTable, saveTable, subscribeTables } from '../../services/dataService';
import type { DiningTable } from '../../types/models';
import { buildTableQrUrl, generatePublicToken } from '../../utils/table';

function QrCardPreview({
  table,
  restaurantName,
  onEdit,
  onToggleActive,
  onRegenerate,
  onDelete,
}: {
  table: DiningTable;
  restaurantName: string;
  onEdit: (table: DiningTable) => void;
  onToggleActive: (table: DiningTable) => void;
  onRegenerate: (table: DiningTable) => void;
  onDelete: (table: DiningTable) => void;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const qrUrl = buildTableQrUrl(table.publicToken);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(qrUrl, {
      width: 360,
      margin: 2,
      color: { dark: '#1f1712', light: '#ffffff' },
    }).then((url) => {
      if (active) setDataUrl(url);
    });
    void QRCode.toString(qrUrl, {
      type: 'svg',
      margin: 2,
      color: { dark: '#1f1712', light: '#ffffff' },
    }).then((svg) => {
      if (active) setSvgMarkup(svg);
    });
    return () => {
      active = false;
    };
  }, [qrUrl]);

  const downloadPng = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${restaurantName.toLowerCase().replace(/\s+/g, '-')}-table-${table.number}-qr.png`;
    link.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${restaurantName.toLowerCase().replace(/\s+/g, '-')}-table-${table.number}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printSingle = () => {
    const win = window.open('', '_blank', 'width=520,height=640');
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>${table.name} QR Code</title></head>
        <body style="font-family: system-ui, sans-serif; text-align: center; padding: 48px;">
          <h2 style="margin:0 0 8px;">${restaurantName}</h2>
          <h1 style="margin:0 0 18px;">${table.name}</h1>
          <img src="${dataUrl}" width="260" height="260" style="border: 1px solid #ddd; border-radius: 12px; padding: 12px;" />
          <p style="margin-top: 18px; color: #555; font-size: 16px;">Scan to view menu &amp; order</p>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <article
      className="qr-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        opacity: table.active ? 1 : 0.65,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{table.name}</h3>
          <span style={{ fontSize: '0.8rem', color: '#6b5b51' }}>
            #{table.number} · {table.capacity ?? 4} seats
          </span>
        </div>
        <span className={`qr-status-pill ${table.active ? 'qr-status-pill--ready' : 'qr-status-pill--rejected'}`}>
          {table.active ? 'Active' : 'Inactive'}
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', background: '#fff', borderRadius: 12, padding: '0.6rem', border: '1px solid #ece3d9' }}>
        {dataUrl ? (
          <img src={dataUrl} alt={`QR code for ${table.name}`} width={170} height={170} />
        ) : (
          <div style={{ width: 170, height: 170, display: 'grid', placeItems: 'center' }}>Generating...</div>
        )}
      </div>

      <div style={{ fontSize: '0.74rem', color: '#6c5d53', wordBreak: 'break-all' }}>
        <a href={qrUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--color-caramel)' }}>
          {qrUrl}
        </a>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        <button type="button" className="qr-btn qr-btn--primary qr-btn--sm" onClick={downloadPng}>
          PNG
        </button>
        <button type="button" className="qr-btn qr-btn--ghost qr-btn--sm" onClick={downloadSvg}>
          SVG
        </button>
        <button type="button" className="qr-btn qr-btn--ghost qr-btn--sm" onClick={printSingle}>
          Print
        </button>
        <button type="button" className="qr-btn qr-btn--ghost qr-btn--sm" onClick={() => onEdit(table)}>
          Edit
        </button>
        <button
          type="button"
          className="qr-btn qr-btn--ghost qr-btn--sm"
          onClick={() => onToggleActive(table)}
        >
          {table.active ? 'Deactivate' : 'Activate'}
        </button>
        <button
          type="button"
          className="qr-btn qr-btn--ghost qr-btn--sm"
          onClick={() => onRegenerate(table)}
        >
          New Token
        </button>
        <button
          type="button"
          className="qr-btn qr-btn--danger qr-btn--sm"
          onClick={() => onDelete(table)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export function AdminTablesTab() {
  const { settings } = useRestaurant();
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DiningTable | null>(null);

  useEffect(() => {
    return subscribeTables(true, setTables);
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setNumber('');
    setCapacity('4');
    setActive(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!number.trim()) return;
    setSaving(true);
    setNotice(null);
    try {
      const existing = tables.find((t) => t.id === editingId);
      await saveTable({
        id: editingId ?? undefined,
        name: name.trim() || `Table ${number.trim()}`,
        number: number.trim(),
        capacity: Number(capacity) || 4,
        active,
        publicToken: existing?.publicToken,
      });
      setNotice({
        type: 'success',
        text: editingId ? 'Table updated.' : 'Table created with unique QR code.',
      });
      resetForm();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save table.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePrintAll = async () => {
    const activeTables = tables.filter((t) => t.active);
    if (activeTables.length === 0) return;

    const cards = await Promise.all(
      activeTables.map(async (t) => {
        const img = await QRCode.toDataURL(buildTableQrUrl(t.publicToken), {
          width: 280,
          margin: 2,
        });
        return `
          <div style="border:1px solid #d5c7b8; border-radius:14px; padding:24px; text-align:center; page-break-inside:avoid;">
            <div style="font-size:13px; color:#777; margin-bottom:4px;">${settings.name}</div>
            <div style="font-size:22px; font-weight:700; margin-bottom:12px;">${t.name}</div>
            <img src="${img}" width="180" height="180" />
            <div style="font-size:13px; color:#555; margin-top:10px;">Scan to view menu &amp; order</div>
          </div>
        `;
      }),
    );

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>${settings.name} — Table QR Codes</title></head>
        <body style="font-family:system-ui,sans-serif; padding:24px;">
          <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:20px;">
            ${cards.join('')}
          </div>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {notice && <div className={`qr-alert qr-alert--${notice.type}`}>{notice.text}</div>}

      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2>Manage Tables &amp; QR Codes ({tables.length})</h2>
            <p style={{ fontSize: '0.88rem', color: '#6a5b51' }}>
              Each table gets a unique, unpredictable public QR token that automatically identifies the guest&apos;s table.
            </p>
          </div>
          <button
            type="button"
            className="qr-btn qr-btn--dark qr-btn--sm"
            disabled={tables.filter((t) => t.active).length === 0}
            onClick={() => void handlePrintAll()}
          >
            Print All Active QR Cards
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="qr-field-grid">
          <div className="qr-field">
            <label htmlFor="tbl-number">Table Number / Code</label>
            <input
              id="tbl-number"
              required
              placeholder="e.g. 6 or P1"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
          </div>
          <div className="qr-field">
            <label htmlFor="tbl-name">Display Name</label>
            <input
              id="tbl-name"
              placeholder="e.g. Patio Table 6"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="qr-field">
            <label htmlFor="tbl-cap">Seats</label>
            <input
              id="tbl-cap"
              type="number"
              min="1"
              max="30"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              Active
            </label>
            <button type="submit" className="qr-btn qr-btn--primary qr-btn--sm" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Table' : '+ Add Table & QR'}
            </button>
            {editingId && (
              <button type="button" className="qr-btn qr-btn--ghost qr-btn--sm" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {tables.length === 0 ? (
        <div className="qr-card qr-empty-state">
          <h3>No tables yet</h3>
          <p>Create your first table above to generate its QR code.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1rem',
          }}
        >
          {tables.map((table) => (
            <QrCardPreview
              key={table.id}
              table={table}
              restaurantName={settings.name}
              onEdit={(t) => {
                setEditingId(t.id);
                setName(t.name);
                setNumber(t.number);
                setCapacity(String(t.capacity ?? 4));
                setActive(t.active);
              }}
              onToggleActive={(t) => {
                void saveTable({ ...t, active: !t.active });
              }}
              onRegenerate={(t) => {
                void saveTable({ ...t, publicToken: generatePublicToken(16) }).then(() =>
                  setNotice({
                    type: 'success',
                    text: `Generated a new QR token for ${t.name}. Please re-print its QR code.`,
                  }),
                );
              }}
              onDelete={(t) => setDeleteTarget(t)}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name ?? 'table'}?`}
        message="Its QR code will stop working immediately. Historical orders will remain untouched."
        confirmLabel="Delete Table"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            void deleteTable(deleteTarget.id).then(() =>
              setNotice({ type: 'success', text: 'Table deleted.' }),
            );
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
