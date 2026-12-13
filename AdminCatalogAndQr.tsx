import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Check,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { DEMO_RESTAURANT_ID } from '../../data/demoSeedData';
import { MenuCategory, MenuItem } from '../../types/restaurant';
import { exportAllTableQrPdf } from '../../utils/exportReports';

export const AdminMenuPanel: React.FC = () => {
  const { restaurant, categories, menuItems, saveMenuItem, deleteMenuItem } = useRestaurant();
  const [editing, setEditing] = useState<MenuItem | null>(null);

  const openNewItem = () => {
    const firstCat = categories[0];
    setEditing({
      id: `item-${Date.now().toString(36)}`,
      restaurantId: DEMO_RESTAURANT_ID,
      categoryId: firstCat?.id || 'cat-starters',
      categoryName: firstCat?.name || 'Starters',
      name: '',
      description: '',
      price: 250,
      isVeg: true,
      available: true,
      rating: 4.8,
      prepTimeMinutes: 15,
      isBestseller: false,
      isRecommended: false,
      isPopular: false,
      customizations: ['Extra Spicy', 'Less Spicy'],
      isDemo: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const cat = categories.find((c) => c.id === editing.categoryId || c.name === editing.categoryName);
    await saveMenuItem({
      ...editing,
      price: Math.max(0, Number(editing.price) || 0),
      prepTimeMinutes: Math.max(1, Math.min(180, Math.round(Number(editing.prepTimeMinutes) || 15))),
      categoryId: cat?.id || editing.categoryId,
      categoryName: cat?.name || editing.categoryName,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Menu Management ({menuItems.length} Dishes)</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes sync immediately to the public website and Table QR menus.
          </p>
        </div>
        <button
          onClick={openNewItem}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Menu Dish
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
        >
          <h3 className="text-sm font-bold">
            {menuItems.some((m) => m.id === editing.id) ? `Edit ${editing.name}` : 'Create New Dish'}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Dish Name"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
            />
            <select
              value={editing.categoryId}
              onChange={(e) => {
                const cat = categories.find((c) => c.id === e.target.value);
                setEditing({ ...editing, categoryId: e.target.value, categoryName: cat?.name });
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              required
              value={editing.price}
              onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
              placeholder="Price"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
            />
            <input
              type="number"
              min={1}
              value={editing.prepTimeMinutes}
              onChange={(e) => setEditing({ ...editing, prepTimeMinutes: Number(e.target.value) })}
              placeholder="Prep Minutes"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
            />
          </div>
          <input
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            placeholder="Dish description..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <input
            value={editing.imageUrl || ''}
            onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
            placeholder="Image path or URL (optional)"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isVeg}
                onChange={(e) => setEditing({ ...editing, isVeg: e.target.checked })}
              />
              <span>Vegetarian</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.available}
                onChange={(e) => setEditing({ ...editing, available: e.target.checked })}
              />
              <span>Available</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isBestseller)}
                onChange={(e) => setEditing({ ...editing, isBestseller: e.target.checked })}
              />
              <span>Bestseller</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isRecommended)}
                onChange={(e) => setEditing({ ...editing, isRecommended: e.target.checked })}
              />
              <span>Recommended</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
              Save Dish
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Mobile Menu Item Cards */}
      <div className="grid gap-3 md:hidden">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold">
                  {item.name}
                  {item.isBestseller && <span className="ml-2 text-[11px] text-amber-600">Bestseller</span>}
                </p>
                <p className="text-xs text-slate-500">
                  {item.categoryName} · {item.isVeg ? 'Veg' : 'Non-Veg'}
                </p>
              </div>
              <span className="font-mono-tabular font-bold">
                {restaurant.currencySymbol}{item.price}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => saveMenuItem({ ...item, available: !item.available })}
                className={`text-xs font-semibold cursor-pointer ${
                  item.available ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                {item.available ? 'Available' : 'Unavailable'}
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditing(item)}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteMenuItem(item.id)}
                  className="p-1.5 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Menu Table */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-4">Dish</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Diet</th>
              <th className="py-3 px-4 text-right">Price</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {menuItems.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="py-2.5 px-4 font-medium">
                  {item.name}
                  {item.isBestseller && <span className="ml-2 text-[11px] text-amber-600">Bestseller</span>}
                </td>
                <td className="py-2.5 px-4 text-xs text-slate-500">{item.categoryName}</td>
                <td className="py-2.5 px-4 text-xs">{item.isVeg ? 'Veg' : 'Non-Veg'}</td>
                <td className="py-2.5 px-4 text-right font-mono-tabular">
                  {restaurant.currencySymbol}{item.price}
                </td>
                <td className="py-2.5 px-4">
                  <button
                    onClick={() => saveMenuItem({ ...item, available: !item.available })}
                    className={`text-xs font-semibold cursor-pointer ${
                      item.available ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  >
                    {item.available ? 'Available' : 'Unavailable'}
                  </button>
                </td>
                <td className="py-2.5 px-4 text-right space-x-2">
                  <button
                    onClick={() => setEditing(item)}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-1.5 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminCategoriesPanel: React.FC = () => {
  const { categories, saveCategory } = useRestaurant();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cat: MenuCategory = {
      id: `cat-${Date.now().toString(36)}`,
      restaurantId: DEMO_RESTAURANT_ID,
      name: name.trim(),
      description: desc.trim(),
      sortOrder: categories.length + 1,
      visible: true,
      isDemo: true,
    };
    await saveCategory(cat);
    setName('');
    setDesc('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Food Categories ({categories.length})</h2>
        <p className="text-xs text-slate-500">Rearrange category order or toggle public visibility.</p>
      </div>

      <form onSubmit={handleCreate} className="flex flex-wrap gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New Category Name"
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
        />
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description"
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer">
          Add Category
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...categories]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((cat) => (
            <div key={cat.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{cat.sortOrder}. {cat.name}</p>
                <p className="text-xs text-slate-500">{cat.description || 'Menu category'}</p>
              </div>
              <button
                onClick={() => saveCategory({ ...cat, visible: !cat.visible })}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                title={cat.visible ? 'Visible' : 'Hidden'}
              >
                {cat.visible ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
              </button>
            </div>
          ))}
      </div>
    </div>
  );
};

export const AdminTablesAndQrPanel: React.FC = () => {
  const {
    restaurant,
    tables,
    addTable,
    updateTableStatus,
    toggleTableQrActive,
    regenerateTableQrToken,
    setView,
  } = useRestaurant();

  const [newTableNum, setNewTableNum] = useState('');
  const [newCap, setNewCap] = useState(4);
  const [newZone, setNewZone] = useState('Main Dining');
  const qrRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const baseUrl = window.location.origin;

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNum.trim()) return;
    await addTable({
      tableNumber: newTableNum.trim(),
      capacity: Math.max(1, Math.min(40, Math.round(Number(newCap) || 4))),
      zone: newZone,
      qrActive: true,
      status: 'Available',
      assignedWaiter: 'Rohan Verma',
      activeSessionId: '',
    });
    setNewTableNum('');
  };

  const downloadSingleQr = (tableNumber: string) => {
    const container = qrRefs.current[tableNumber];
    const canvas = container?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${restaurant.id}-table-${tableNumber}-qr.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Table Management & QR Code Generator</h2>
          <p className="text-xs text-slate-500">
            Every QR resolves directly to its table ordering session with secure token verification.
          </p>
        </div>
        <div className="flex gap-2 no-print">
          <button
            onClick={() => exportAllTableQrPdf(restaurant, tables, baseUrl)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download All QRs (PDF)
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Labels
          </button>
        </div>
      </div>

      <form onSubmit={handleAddTable} className="flex flex-wrap gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 no-print">
        <input
          required
          value={newTableNum}
          onChange={(e) => setNewTableNum(e.target.value)}
          placeholder="Table # (e.g. 13)"
          className="w-36 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular"
        />
        <input
          type="number"
          min={1}
          max={20}
          value={newCap}
          onChange={(e) => setNewCap(Number(e.target.value))}
          className="w-24 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular"
        />
        <select
          value={newZone}
          onChange={(e) => setNewZone(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          {['Main Dining', 'Window Seating', 'Courtyard', 'Family Dining', 'Outdoor', 'Private Dining'].map((z) => (
            <option key={z} value={z}>{z}</option>
          ))}
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
          + Add Table & QR
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tables.map((t) => {
          const qrUrl = `${baseUrl}/restaurant/${restaurant.id}/menu?table=${t.tableNumber}&token=${t.qrToken}`;
          return (
            <div
              key={t.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-mono-tabular font-bold text-base">Table {t.tableNumber}</h3>
                  <p className="text-xs text-slate-500">{t.zone} · {t.capacity} seats</p>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => updateTableStatus(t.id, e.target.value as typeof t.status)}
                  className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                >
                  {(['Available', 'Occupied', 'Needs Cleaning', 'Reserved'] as const).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div
                ref={(el) => {
                  qrRefs.current[t.tableNumber] = el;
                }}
                className={`p-3 rounded-xl bg-white flex flex-col items-center justify-center border border-slate-100 ${
                  !t.qrActive ? 'opacity-35' : ''
                }`}
              >
                <QRCodeCanvas value={qrUrl} size={136} level="M" includeMargin />
                <span className="font-mono-tabular text-[10px] text-slate-500 mt-1">
                  Token: {t.qrToken}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] no-print">
                <button
                  onClick={() => setView('menu', { tableNumber: t.tableNumber })}
                  className="flex-1 py-1.5 px-2 rounded bg-slate-900 dark:bg-slate-700 text-white font-semibold cursor-pointer"
                >
                  Open Menu
                </button>
                <button
                  onClick={() => downloadSingleQr(t.tableNumber)}
                  className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Download QR PNG"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => regenerateTableQrToken(t.id)}
                  className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Rotate QR Token"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => toggleTableQrActive(t.id, !t.qrActive)}
                  className={`p-1.5 rounded border cursor-pointer ${
                    t.qrActive
                      ? 'border-emerald-300 text-emerald-700'
                      : 'border-rose-300 text-rose-600'
                  }`}
                  title={t.qrActive ? 'Active (Click to Deactivate)' : 'Disabled (Click to Activate)'}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
