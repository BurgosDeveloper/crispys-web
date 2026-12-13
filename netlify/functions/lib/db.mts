import { neon } from "@neondatabase/serverless";

export function getEnv(name: string): string | undefined {
  const fromNetlify =
    typeof Netlify !== "undefined" && Netlify?.env
      ? Netlify.env.get(name)
      : undefined;
  return fromNetlify || process.env[name];
}

export function getSql() {
  const url = getEnv("DATABASE_URL");
  if (!url) {
    throw new Error("Falta configurar la conexión a la base de datos.");
  }
  return neon(url);
}

let schemaPromise: Promise<void> | null = null;

export async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = runMigrations().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

async function applyPngImageUpgrades(sql: ReturnType<typeof getSql>) {
  const pngUpgrades = [
    ["extra-queso-cheddar", "/images/menu/queso.png", "/images/menu/DSC_1013.jpg"],
    ["extra-tocineta", "/images/menu/tocineta.png", "item:extra-bacon"],
    ["refresco-350ml", "/images/menu/refresco-350ml.png", "drink:bottle-350"],
    ["refresco-2lt", "/images/menu/refresco-2lt.png", "drink:bottle-2l"],
    ["agua-mineral", "/images/menu/agua.png", "drink:water"],
    ["lata", "/images/menu/lata.png", "drink:can"],
    ["super-smash", "/images/menu/burger-supersmash.jpg", "item:burger-new"],
    ["super-smash", "/images/menu/burger-supersmash.jpg", "/images/menu/supersmash.jpg"],
    ["tasty", "/images/menu/burger-tasty.jpg", "item:burger-new"],
    ["tasty", "/images/menu/burger-tasty.jpg", "/images/menu/tasty.jpg"],
    ["bistro", "/images/menu/burger-bistro.jpg", "/images/menu/DSC_0969.jpg"],
    ["crispys", "/images/menu/burger-crispys.jpg", "/images/menu/DSC_0956.jpg"],
    ["chicken-grill", "/images/menu/burger-chicken-grill.jpg", "/images/menu/DSC_1040.jpg"],
    ["mr-pork", "/images/menu/burger-mr-pork.jpg", "/images/menu/DSC_0987.jpg"],
    ["street", "/images/menu/burger-street.jpg", "/images/menu/DSC_1035.jpg"],
    ["mixtura", "/images/menu/burger-mixtura.jpg", "/images/menu/DSC_0982.jpg"],
    ["house", "/images/menu/burger-house.jpg", "/images/menu/DSC_0989.jpg"],
    ["3-0", "/images/menu/burger-3-0.jpg", "/images/menu/DSC_0998.jpg"],
    ["nuggets", "/images/menu/nuggets-crisps.jpg", "/images/menu/DSC_1068.jpg"],
    ["racion-papas", "/images/menu/papas-crisps.jpg", "/images/menu/DSC_0994.jpg"],
  ] as const;

  for (const [slug, newUrl, oldUrl] of pngUpgrades) {
    await sql`
      UPDATE menu_items
      SET image_url = ${newUrl}, updated_at = NOW()
      WHERE slug = ${slug} AND image_url = ${oldUrl}
    `;
  }
}

async function runMigrations() {
  const sql = getSql();

  const schemaCheck = await sql`
    SELECT
      to_regclass('public.free_toppings') IS NOT NULL AS has_toppings,
      to_regclass('public.proteins') IS NOT NULL AS has_proteins,
      EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'order_items'
          AND column_name = 'selected_proteins'
      ) AS has_selected_proteins,
      EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'orders'
          AND column_name = 'customer_address'
      ) AS has_customer_address
  `;

  if (
    schemaCheck[0]?.has_toppings &&
    schemaCheck[0]?.has_proteins &&
    schemaCheck[0]?.has_selected_proteins &&
    schemaCheck[0]?.has_customer_address
  ) {
    await applyPngImageUpgrades(sql);
    return;
  }

  await sql`
    CREATE TABLE IF NOT EXISTS menu_items (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(64) UNIQUE NOT NULL,
      name VARCHAR(120) NOT NULL,
      category VARCHAR(32) NOT NULL,
      description TEXT NOT NULL,
      price_eur NUMERIC(10, 2) NOT NULL,
      image_url TEXT NOT NULL,
      badge VARCHAR(40),
      supports_toppings BOOLEAN NOT NULL DEFAULT FALSE,
      supports_fries BOOLEAN NOT NULL DEFAULT FALSE,
      requires_flavor BOOLEAN NOT NULL DEFAULT FALSE,
      default_proteins TEXT[] NOT NULL DEFAULT '{}',
      available BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_code VARCHAR(24) UNIQUE NOT NULL,
      customer_name VARCHAR(80) NOT NULL,
      customer_address VARCHAR(200) NOT NULL DEFAULT '',
      delivery_type VARCHAR(16) NOT NULL,
      status VARCHAR(24) NOT NULL DEFAULT 'enviado',
      total_eur NUMERIC(10, 2) NOT NULL,
      items_count INTEGER NOT NULL,
      whatsapp_message TEXT NOT NULL,
      ip_hash VARCHAR(64) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
      item_name VARCHAR(120) NOT NULL,
      category VARCHAR(32) NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_eur NUMERIC(10, 2) NOT NULL,
      free_toppings TEXT[] NOT NULL DEFAULT '{}',
      removed_ingredients TEXT[] NOT NULL DEFAULT '{}',
      selected_proteins TEXT[] NOT NULL DEFAULT '{}',
      note TEXT NOT NULL DEFAULT '',
      flavor VARCHAR(60) NOT NULL DEFAULT '',
      with_fries BOOLEAN NOT NULL DEFAULT FALSE,
      fries_price_eur NUMERIC(10, 2) NOT NULL DEFAULT 0,
      extras_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      line_total_eur NUMERIC(10, 2) NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS site_events (
      id BIGSERIAL PRIMARY KEY,
      event_type VARCHAR(32) NOT NULL,
      item_slug VARCHAR(64),
      session_id VARCHAR(64),
      device_type VARCHAR(16),
      ip_hash VARCHAR(64),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      store_open BOOLEAN NOT NULL DEFAULT TRUE,
      closed_message TEXT NOT NULL DEFAULT 'Estamos preparando las brasas. Volvemos pronto para recibir tu pedido.',
      whatsapp_number VARCHAR(24) NOT NULL DEFAULT '584247233577',
      fries_service_price NUMERIC(10, 2) NOT NULL DEFAULT 2.00,
      announcement_text TEXT NOT NULL DEFAULT '¡Toppings gratis en todas tus hamburguesas!',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(40) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key VARCHAR(128) PRIMARY KEY,
      hits INTEGER NOT NULL DEFAULT 1,
      reset_at TIMESTAMPTZ NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS soda_flavors (
      id SERIAL PRIMARY KEY,
      name VARCHAR(60) UNIQUE NOT NULL,
      available BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS proteins (
      id SERIAL PRIMARY KEY,
      name VARCHAR(60) UNIQUE NOT NULL,
      available BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS free_toppings (
      id SERIAL PRIMARY KEY,
      name VARCHAR(60) UNIQUE NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      available BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS requires_flavor BOOLEAN NOT NULL DEFAULT FALSE`;
  await sql`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS default_proteins TEXT[] NOT NULL DEFAULT '{}'`;
  await sql`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS removed_ingredients TEXT[] NOT NULL DEFAULT '{}'`;
  await sql`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS selected_proteins TEXT[] NOT NULL DEFAULT '{}'`;
  await sql`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS note TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS flavor VARCHAR(60) NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS rate_bs_eur NUMERIC(12, 2) NOT NULL DEFAULT 60.00`;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS rate_cop_eur NUMERIC(12, 2) NOT NULL DEFAULT 4500.00`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_address VARCHAR(200) NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(32) NOT NULL DEFAULT 'efectivo'`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS rate_bs_eur NUMERIC(12, 2) NOT NULL DEFAULT 60.00`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS rate_cop_eur NUMERIC(12, 2) NOT NULL DEFAULT 4500.00`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_bs NUMERIC(14, 2) NOT NULL DEFAULT 0`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_cop NUMERIC(14, 0) NOT NULL DEFAULT 0`;
  await sql`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_site_events_created_at ON site_events(created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_site_events_type ON site_events(event_type)`;

  const flavorCount = await sql`SELECT COUNT(*)::int AS total FROM soda_flavors`;
  if (Number(flavorCount[0]?.total ?? 0) === 0) {
    const initialFlavors = [
      ["Coca-Cola", 1],
      ["Coca-Cola Zero", 2],
      ["Naranja", 3],
      ["Uva", 4],
      ["Toronja", 5],
      ["Frescolita", 6],
    ] as const;
    for (const [name, sortOrder] of initialFlavors) {
      await sql`
        INSERT INTO soda_flavors (name, available, sort_order)
        VALUES (${name}, TRUE, ${sortOrder})
        ON CONFLICT (name) DO NOTHING
      `;
    }
  }

  const proteinCount = await sql`SELECT COUNT(*)::int AS total FROM proteins`;
  if (Number(proteinCount[0]?.total ?? 0) === 0) {
    const initialProteins = [
      ["Carne de novillo", 1],
      ["Pollo crispy", 2],
      ["Pechuga a la plancha", 3],
      ["Chuleta ahumada", 4],
      ["Carne mechada", 5],
      ["Carne smash", 6],
    ] as const;
    for (const [name, sortOrder] of initialProteins) {
      await sql`
        INSERT INTO proteins (name, available, sort_order)
        VALUES (${name}, TRUE, ${sortOrder})
        ON CONFLICT (name) DO NOTHING
      `;
    }
  }

  const toppingCount = await sql`SELECT COUNT(*)::int AS total FROM free_toppings`;
  if (Number(toppingCount[0]?.total ?? 0) === 0) {
    for (let i = 0; i < FREE_TOPPINGS.length; i += 1) {
      const t = FREE_TOPPINGS[i];
      await sql`
        INSERT INTO free_toppings (name, image_url, available, sort_order)
        VALUES (${t.name}, ${t.image}, TRUE, ${i + 1})
        ON CONFLICT (name) DO NOTHING
      `;
    }
  }

  await sql`
    INSERT INTO store_settings (id, store_open, closed_message, whatsapp_number, fries_service_price, announcement_text)
    VALUES (
      1,
      TRUE,
      'Ahora mismo estamos cerrados, pero pronto volvemos a encender la plancha.',
      '584247233577',
      2.00,
      'Toppings gratis en todas tus hamburguesas · Delivery rápido'
    )
    ON CONFLICT (id) DO NOTHING
  `;

  await applyPngImageUpgrades(sql);
}

export const FREE_TOPPINGS = [
  { id: "jalapenos", name: "Jalapeños picantes", image: "/images/menu/DSC_1024.jpg" },
  { id: "cebolla-caramelizada", name: "Cebolla caramelizada", image: "/images/menu/DSC_1032.jpg" },
  { id: "sweet-relish", name: "Sweet relish", image: "/images/menu/DSC_1023.jpg" },
  { id: "maiz", name: "Maíz", image: "/images/menu/DSC_1025.jpg" },
  { id: "pepinillos", name: "Pepinillos", image: "/images/menu/DSC_1029.jpg" },
];
