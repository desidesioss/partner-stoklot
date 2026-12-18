function catalogKey(email) {
  return `partner_stoklot_catalog.v1.${email}`;
}

function shipmentsKey(email) {
  return `partner_stoklot_shipments.v1.${email}`;
}

function readList(storageApi, key) {
  const raw = storageApi.getItem(key);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

const DEMO_CATALOG = [
  {
    sku: "DEMO-001",
    name: "Гель для стирки 5 л",
    category: "Стирка",
    stock: 1200,
    discount: "Сток производителя",
    status: "На модерации",
  },
  {
    sku: "DEMO-002",
    name: "Средство для посуды 0,5 л",
    category: "Посуда",
    stock: 800,
    discount: "Витринный образец",
    status: "Черновик",
  },
];

const DEMO_SHIPMENTS = [
  {
    id: "П-1042",
    date: "22.12.2026",
    warehouse: "Склад СТОКЛОТ",
    items: 2,
    status: "Запланирована",
  },
];

export function ensureDemoCatalog(storageApi, email) {
  const key = catalogKey(email);
  let list = readList(storageApi, key);
  if (!list.length) {
    list = DEMO_CATALOG.map((row) => ({ ...row }));
    storageApi.setItem(key, JSON.stringify(list));
  }
  return list;
}

export function ensureDemoShipments(storageApi, email) {
  const key = shipmentsKey(email);
  let list = readList(storageApi, key);
  if (!list.length) {
    list = DEMO_SHIPMENTS.map((row) => ({ ...row }));
    storageApi.setItem(key, JSON.stringify(list));
  }
  return list;
}