import { useState, type FormEvent } from 'react';
import { ConfirmModal } from '../ConfirmModal';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  deleteCategory,
  deleteMenuItem,
  reorderCategories,
  saveCategory,
  saveMenuItem,
  uploadImageAsset,
} from '../../services/dataService';
import type { DietaryType, MenuCategory, MenuItem } from '../../types/models';

export function AdminMenuTab() {
  const { categories, menuItems, formatMoney } = useRestaurant();

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Category form state
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catTitle, setCatTitle] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catEnabled, setCatEnabled] = useState(true);
  const [savingCat, setSavingCat] = useState(false);

  // Item form state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState('');
  const [itemDietary, setItemDietary] = useState<DietaryType>('veg');
  const [itemImage, setItemImage] = useState('');
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemFeatured, setItemFeatured] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingItem, setSavingItem] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'category'; item: MenuCategory }
    | { kind: 'menuItem'; item: MenuItem }
    | null
  >(null);

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatTitle('');
    setCatSubtitle('');
    setCatEnabled(true);
  };

  const resetItemForm = () => {
    setEditingItemId(null);
    setItemName('');
    setItemDesc('');
    setItemPrice('');
    setItemCategoryId(categories[0]?.id ?? '');
    setItemDietary('veg');
    setItemImage('');
    setItemAvailable(true);
    setItemFeatured(false);
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catTitle.trim()) return;
    setSavingCat(true);
    setNotice(null);
    try {
      const existing = categories.find((c) => c.id === editingCategoryId);
      await saveCategory({
        id: editingCategoryId ?? undefined,
        title: catTitle.trim(),
        subtitle: catSubtitle.trim(),
        enabled: catEnabled,
        order: existing ? existing.order : categories.length,
      });
      setNotice({
        type: 'success',
        text: editingCategoryId ? 'Category updated.' : 'Category added.',
      });
      resetCategoryForm();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save category.',
      });
    } finally {
      setSavingCat(false);
    }
  };

  const handleMoveCategory = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    try {
      await reorderCategories(copy);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to reorder categories.',
      });
    }
  };

  const handleToggleCategory = async (cat: MenuCategory) => {
    try {
      await saveCategory({ ...cat, enabled: !cat.enabled });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update category.',
      });
    }
  };

  const handleUploadItemImage = async (file: File | null) => {
    if (!file) return;
    setUploadingImage(true);
    setNotice(null);
    try {
      const url = await uploadImageAsset(file, 'menu-items');
      setItemImage(url);
      setNotice({ type: 'success', text: 'Image uploaded successfully.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to upload image.',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveItem = async (e: FormEvent) => {
    e.preventDefault();
    const resolvedCategory = itemCategoryId || categories[0]?.id;
    const priceNum = Number(itemPrice);

    if (!itemName.trim() || !resolvedCategory) {
      setNotice({ type: 'error', text: 'Please enter an item name and choose a category.' });
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setNotice({ type: 'error', text: 'Please enter a valid price.' });
      return;
    }

    setSavingItem(true);
    setNotice(null);
    try {
      const existing = menuItems.find((m) => m.id === editingItemId);
      await saveMenuItem({
        id: editingItemId ?? undefined,
        categoryId: resolvedCategory,
        name: itemName.trim(),
        description: itemDesc.trim(),
        price: priceNum,
        dietary: itemDietary,
        image: itemImage.trim(),
        imageAlt: itemName.trim(),
        available: itemAvailable,
        featured: itemFeatured,
        order: existing ? existing.order : menuItems.length,
      });
      setNotice({
        type: 'success',
        text: editingItemId ? 'Menu item updated.' : 'Menu item added.',
      });
      resetItemForm();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save menu item.',
      });
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleItemAvailability = async (item: MenuItem) => {
    try {
      await saveMenuItem({ ...item, available: !item.available });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update availability.',
      });
    }
  };

  const filteredItems =
    selectedCategoryFilter === 'all'
      ? menuItems
      : menuItems.filter((item) => item.categoryId === selectedCategoryFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {notice && (
        <div className={`qr-alert qr-alert--${notice.type}`}>{notice.text}</div>
      )}

      {/* Categories Section */}
      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <h2>Menu Categories ({categories.length})</h2>
          <p style={{ fontSize: '0.88rem', color: '#6a5b51' }}>
            Organize your menu into sections. Reorder or temporarily hide categories anytime.
          </p>
        </div>

        <form onSubmit={(e) => void handleSaveCategory(e)} className="qr-field-grid">
          <div className="qr-field">
            <label htmlFor="cat-title">Category Name</label>
            <input
              id="cat-title"
              required
              placeholder="e.g. Signature Coffees"
              value={catTitle}
              onChange={(e) => setCatTitle(e.target.value)}
            />
          </div>
          <div className="qr-field">
            <label htmlFor="cat-subtitle">Subtitle (optional)</label>
            <input
              id="cat-subtitle"
              placeholder="Short description shown under heading"
              value={catSubtitle}
              onChange={(e) => setCatSubtitle(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', gridColumn: '1 / -1', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={catEnabled}
                onChange={(e) => setCatEnabled(e.target.checked)}
              />
              Visible on customer menu
            </label>
            <button type="submit" className="qr-btn qr-btn--primary qr-btn--sm" disabled={savingCat}>
              {savingCat
                ? 'Saving...'
                : editingCategoryId
                  ? 'Update Category'
                  : '+ Add Category'}
            </button>
            {editingCategoryId && (
              <button type="button" className="qr-btn qr-btn--ghost qr-btn--sm" onClick={resetCategoryForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {categories.length === 0 ? (
          <div className="qr-empty-state">
            <p>No categories yet. Add your first category above.</p>
          </div>
        ) : (
          <div className="qr-table-wrap">
            <table className="qr-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Category</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat, idx) => (
                  <tr key={cat.id}>
                    <td>
                      <button
                        type="button"
                        className="qr-btn qr-btn--ghost qr-btn--sm"
                        disabled={idx === 0}
                        onClick={() => void handleMoveCategory(idx, -1)}
                        aria-label={`Move ${cat.title} up`}
                      >
                        ↑
                      </button>{' '}
                      <button
                        type="button"
                        className="qr-btn qr-btn--ghost qr-btn--sm"
                        disabled={idx === categories.length - 1}
                        onClick={() => void handleMoveCategory(idx, 1)}
                        aria-label={`Move ${cat.title} down`}
                      >
                        ↓
                      </button>
                    </td>
                    <td>
                      <strong>{cat.title}</strong>
                      {cat.subtitle && (
                        <div style={{ fontSize: '0.8rem', color: '#6b5b51' }}>{cat.subtitle}</div>
                      )}
                    </td>
                    <td>{menuItems.filter((i) => i.categoryId === cat.id).length}</td>
                    <td>
                      <button
                        type="button"
                        className={`qr-btn qr-btn--sm ${cat.enabled ? 'qr-btn--success' : 'qr-btn--ghost'}`}
                        onClick={() => void handleToggleCategory(cat)}
                      >
                        {cat.enabled ? 'Enabled' : 'Hidden'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="qr-btn qr-btn--ghost qr-btn--sm"
                          onClick={() => {
                            setEditingCategoryId(cat.id);
                            setCatTitle(cat.title);
                            setCatSubtitle(cat.subtitle);
                            setCatEnabled(cat.enabled);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="qr-btn qr-btn--danger qr-btn--sm"
                          onClick={() => setDeleteTarget({ kind: 'category', item: cat })}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Menu Items Section */}
      <section className="qr-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <h2>Menu Items ({menuItems.length})</h2>
          <p style={{ fontSize: '0.88rem', color: '#6a5b51' }}>
            Add dishes, upload food photos, update prices, or mark items sold out instantly.
          </p>
        </div>

        <form onSubmit={(e) => void handleSaveItem(e)} className="qr-field-grid">
          <div className="qr-field">
            <label htmlFor="item-name">Item Name</label>
            <input
              id="item-name"
              required
              placeholder="e.g. Classic Cappuccino"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
            />
          </div>

          <div className="qr-field">
            <label htmlFor="item-category">Category</label>
            <select
              id="item-category"
              required
              value={itemCategoryId || categories[0]?.id || ''}
              onChange={(e) => setItemCategoryId(e.target.value)}
            >
              {categories.length === 0 && <option value="">Create a category first</option>}
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div className="qr-field">
            <label htmlFor="item-price">Price</label>
            <input
              id="item-price"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="210"
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
            />
          </div>

          <div className="qr-field">
            <label htmlFor="item-diet">Dietary Type</label>
            <select
              id="item-diet"
              value={itemDietary}
              onChange={(e) => setItemDietary(e.target.value as DietaryType)}
            >
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-Vegetarian</option>
            </select>
          </div>

          <div className="qr-field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="item-desc">Description</label>
            <textarea
              id="item-desc"
              rows={2}
              placeholder="Describe ingredients and flavor notes"
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
            />
          </div>

          <div className="qr-field">
            <label htmlFor="item-image-file">Upload Food Image</label>
            <input
              id="item-image-file"
              type="file"
              accept="image/*"
              disabled={uploadingImage}
              onChange={(e) => void handleUploadItemImage(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="qr-field">
            <label htmlFor="item-image-url">Or Image URL</label>
            <input
              id="item-image-url"
              placeholder="https://..."
              value={itemImage}
              onChange={(e) => setItemImage(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', gridColumn: '1 / -1', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={itemAvailable}
                onChange={(e) => setItemAvailable(e.target.checked)}
              />
              Available to order
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={itemFeatured}
                onChange={(e) => setItemFeatured(e.target.checked)}
              />
              Feature on Home page
            </label>
            <button
              type="submit"
              className="qr-btn qr-btn--primary qr-btn--sm"
              disabled={savingItem || uploadingImage || categories.length === 0}
            >
              {savingItem
                ? 'Saving...'
                : uploadingImage
                  ? 'Uploading Image...'
                  : editingItemId
                    ? 'Update Item'
                    : '+ Add Menu Item'}
            </button>
            {editingItemId && (
              <button type="button" className="qr-btn qr-btn--ghost qr-btn--sm" onClick={resetItemForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <div className="qr-pill-tabs">
          <button
            type="button"
            className={`qr-pill-tab ${selectedCategoryFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedCategoryFilter('all')}
          >
            All ({menuItems.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`qr-pill-tab ${selectedCategoryFilter === cat.id ? 'is-active' : ''}`}
              onClick={() => setSelectedCategoryFilter(cat.id)}
            >
              {cat.title} ({menuItems.filter((i) => i.categoryId === cat.id).length})
            </button>
          ))}
        </div>

        <div className="qr-table-wrap">
          <table className="qr-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const catName =
                  categories.find((c) => c.id === item.categoryId)?.title ?? 'Uncategorized';
                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8 }}
                          />
                        )}
                        <div>
                          <strong>{item.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#6b5b51' }}>
                            {item.dietary === 'veg' ? 'Veg' : 'Non-Veg'}
                            {item.featured ? ' · Featured' : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{catName}</td>
                    <td>
                      <strong>{formatMoney(item.price)}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`qr-btn qr-btn--sm ${item.available ? 'qr-btn--success' : 'qr-btn--ghost'}`}
                        onClick={() => void handleToggleItemAvailability(item)}
                      >
                        {item.available ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="qr-btn qr-btn--ghost qr-btn--sm"
                          onClick={() => {
                            setEditingItemId(item.id);
                            setItemName(item.name);
                            setItemDesc(item.description);
                            setItemPrice(String(item.price));
                            setItemCategoryId(item.categoryId);
                            setItemDietary(item.dietary);
                            setItemImage(item.image);
                            setItemAvailable(item.available);
                            setItemFeatured(item.featured);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="qr-btn qr-btn--danger qr-btn--sm"
                          onClick={() => setDeleteTarget({ kind: 'menuItem', item })}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === 'category'
            ? `Delete category "${deleteTarget.item.title}"?`
            : `Delete item "${deleteTarget?.item.name ?? ''}"?`
        }
        message="This action cannot be undone. Existing historical orders will stay intact because order items are saved as snapshots."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          const target = deleteTarget;
          setDeleteTarget(null);
          if (!target) return;
          if (target.kind === 'category') {
            void deleteCategory(target.item.id).then(() =>
              setNotice({ type: 'success', text: 'Category deleted.' }),
            );
          } else {
            void deleteMenuItem(target.item.id).then(() =>
              setNotice({ type: 'success', text: 'Menu item deleted.' }),
            );
          }
        }}
      />
    </div>
  );
}
