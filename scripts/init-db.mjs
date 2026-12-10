import "dotenv/config";
import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_INITIAL_PASSWORD = process.env.ADMIN_INITIAL_PASSWORD;

if (!DATABASE_URL) {
  console.error("Falta DATABASE_URL en .env");
  process.exit(1);
}

if (!ADMIN_INITIAL_PASSWORD) {
  console.error("Falta ADMIN_INITIAL_PASSWORD en .env");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

const INITIAL_MENU = [
  // Clásicas
  {
    slug: "bistro",
    name: "BISTRO",
    category: "burgers",
    description:
      "Carne de novillo, salsa de la casa, queso, tocineta, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 7.0,
    image_url: "/images/menu/DSC_0969.jpg",
    badge: null,
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Carne de novillo"],
    sort_order: 10,
  },
  {
    slug: "crispys",
    name: "CRISPYS",
    category: "burgers",
    description:
      "Pollo crispy crujiente, salsa de la casa, queso, tocineta, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 7.0,
    image_url: "/images/menu/DSC_0956.jpg",
    badge: "LA FAVORITA",
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Pollo crispy"],
    sort_order: 20,
  },
  {
    slug: "chicken-grill",
    name: "CHICKEN GRILL",
    category: "burgers",
    description:
      "Pechuga de pollo a la plancha, salsa de la casa, queso, tocineta, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 7.0,
    image_url: "/images/menu/DSC_1040.jpg",
    badge: null,
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Pechuga a la plancha"],
    sort_order: 30,
  },
  {
    slug: "mr-pork",
    name: "MR PORK",
    category: "burgers",
    description:
      "Chuleta de cerdo ahumada, salsa de la casa, queso, tocineta, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 7.0,
    image_url: "/images/menu/DSC_0987.jpg",
    badge: null,
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Chuleta ahumada"],
    sort_order: 40,
  },
  {
    slug: "street",
    name: "STREET",
    category: "burgers",
    description:
      "Carne mechada jugosa, salsa de la casa, queso, tocineta, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 7.0,
    image_url: "/images/menu/DSC_1035.jpg",
    badge: null,
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Carne mechada"],
    sort_order: 50,
  },
  {
    slug: "super-smash",
    name: "SUPER SMASH",
    category: "burgers",
    description:
      "Doble smash de carne, doble tocineta, doble queso, pepinillos y salsa smash.",
    price_eur: 7.0,
    image_url: "/images/menu/supersmash.jpg",
    badge: "¡NEW!",
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Carne smash"],
    sort_order: 60,
  },
  {
    slug: "tasty",
    name: "TASTY",
    category: "burgers",
    description:
      "Doble smash de carne, doble queso, tocineta, lechuga, tomate, cebolla y salsa tasty.",
    price_eur: 7.0,
    image_url: "/images/menu/tasty.jpg",
    badge: "¡NEW!",
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Carne smash"],
    sort_order: 70,
  },

  // Especiales
  {
    slug: "mixtura",
    name: "MIXTURA",
    category: "specials",
    description:
      "Carne de novillo, pollo crispy, doble queso, doble tocineta, salsa de la casa, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 9.0,
    image_url: "/images/menu/DSC_0982.jpg",
    badge: "DOBLE SABOR",
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Carne de novillo", "Pollo crispy"],
    sort_order: 80,
  },
  {
    slug: "house",
    name: "HOUSE",
    category: "specials",
    description:
      "Pollo crispy, chuleta ahumada, doble queso, doble tocineta, salsa de la casa, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 9.0,
    image_url: "/images/menu/DSC_0989.jpg",
    badge: "ESPECIAL",
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Pollo crispy", "Chuleta ahumada"],
    sort_order: 90,
  },
  {
    slug: "3-0",
    name: "3.0",
    category: "specials",
    description:
      "Carne de novillo, pollo crispy, chuleta ahumada, triple queso y triple tocineta, salsa de la casa, papas ralladas, huevo frito, lechuga, tomate y cebolla.",
    price_eur: 10.0,
    image_url: "/images/menu/DSC_0998.jpg",
    badge: "TRIPLE",
    supports_toppings: true,
    supports_fries: true,
    default_proteins: ["Carne de novillo", "Pollo crispy", "Chuleta ahumada"],
    sort_order: 100,
  },

  // Nuggets
  {
    slug: "nuggets",
    name: "NUGGETS",
    category: "nuggets",
    description: "6 nuggets de pollo dorados y crujientes, acompañados de papas fritas.",
    price_eur: 7.0,
    image_url: "/images/menu/DSC_1068.jpg",
    badge: "CON PAPAS",
    supports_toppings: false,
    supports_fries: false,
    sort_order: 110,
  },

  // Adicionales
  {
    slug: "extra-tocineta",
    name: "Tocineta",
    category: "extras",
    description: "Porción adicional de tocineta crujiente para sumar a tu pedido.",
    price_eur: 1.0,
    image_url: "/images/menu/tocineta.png",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 120,
  },
  {
    slug: "extra-queso-cheddar",
    name: "Queso Cheddar",
    category: "extras",
    description: "Porción adicional de queso cheddar fundido.",
    price_eur: 1.0,
    image_url: "/images/menu/queso.png",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 130,
  },
  {
    slug: "extra-proteina",
    name: "Proteína",
    category: "extras",
    description: "Carne de novillo, pollo crispy o chuleta ahumada extra.",
    price_eur: 3.0,
    image_url: "item:extra-protein",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 140,
  },
  {
    slug: "racion-papas",
    name: "Ración Papas",
    category: "extras",
    description: "Cajita de papas fritas crujientes recién hechas.",
    price_eur: 2.0,
    image_url: "/images/menu/DSC_0994.jpg",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 150,
  },

  // Bebidas
  {
    slug: "refresco-350ml",
    name: "Refresco 350ml",
    category: "drinks",
    description: "Botella personal bien fría de 350 ml.",
    price_eur: 1.0,
    image_url: "/images/menu/refresco-350ml.png",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    requires_flavor: true,
    sort_order: 160,
  },
  {
    slug: "nestea",
    name: "Nestea",
    category: "drinks",
    description: "Té frío refrescante listo para acompañar tu burger.",
    price_eur: 1.0,
    image_url: "drink:nestea",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 170,
  },
  {
    slug: "cerveza",
    name: "Cerveza",
    category: "drinks",
    description: "Cerveza bien fría.",
    price_eur: 1.0,
    image_url: "drink:beer",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 180,
  },
  {
    slug: "refresco-2lt",
    name: "Refresco 2Lt",
    category: "drinks",
    description: "Botella grande de 2 litros para compartir.",
    price_eur: 2.5,
    image_url: "/images/menu/refresco-2lt.png",
    badge: "PARA COMPARTIR",
    supports_toppings: false,
    supports_fries: false,
    requires_flavor: true,
    sort_order: 190,
  },
  {
    slug: "agua-mineral",
    name: "Agua Mineral",
    category: "drinks",
    description: "Agua mineral bien fría.",
    price_eur: 1.0,
    image_url: "/images/menu/agua.png",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 200,
  },
  {
    slug: "granizado",
    name: "Granizado",
    category: "drinks",
    description: "Bebida granizada súper fría y refrescante.",
    price_eur: 1.5,
    image_url: "drink:slush",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    sort_order: 210,
  },
  {
    slug: "lata",
    name: "Lata",
    category: "drinks",
    description: "Refresco en lata bien frío.",
    price_eur: 1.5,
    image_url: "/images/menu/lata.png",
    badge: null,
    supports_toppings: false,
    supports_fries: false,
    requires_flavor: true,
    sort_order: 220,
  },
];

async function main() {
  console.log("Creando tablas en Neon PostgreSQL...");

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
      closed_message TEXT NOT NULL DEFAULT 'Ahora mismo estamos cerrados, pero pronto volvemos a encender la plancha.',
      whatsapp_number VARCHAR(24) NOT NULL DEFAULT '584247233577',
      fries_service_price NUMERIC(10, 2) NOT NULL DEFAULT 2.00,
      announcement_text TEXT NOT NULL DEFAULT 'Toppings gratis en todas tus hamburguesas · Delivery rápido',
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

  await sql`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_site_events_created_at ON site_events(created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_site_events_type ON site_events(event_type)`;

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

  for (const item of INITIAL_MENU) {
    await sql`
      INSERT INTO menu_items (
        slug, name, category, description, price_eur, image_url, badge, supports_toppings, supports_fries, requires_flavor, default_proteins, available, sort_order
      ) VALUES (
        ${item.slug},
        ${item.name},
        ${item.category},
        ${item.description},
        ${item.price_eur},
        ${item.image_url},
        ${item.badge},
        ${item.supports_toppings},
        ${item.supports_fries},
        ${Boolean(item.requires_flavor)},
        ${item.default_proteins ?? []},
        TRUE,
        ${item.sort_order}
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  const initialProteins = [
    ["Carne de novillo", 1],
    ["Pollo crispy", 2],
    ["Pechuga a la plancha", 3],
    ["Chuleta ahumada", 4],
    ["Carne mechada", 5],
    ["Carne smash", 6],
  ];
  for (const [name, sortOrder] of initialProteins) {
    await sql`
      INSERT INTO proteins (name, available, sort_order)
      VALUES (${name}, TRUE, ${sortOrder})
      ON CONFLICT (name) DO NOTHING
    `;
  }

  const initialToppings = [
    ["Jalapeños picantes", "/images/menu/DSC_1024.jpg", 1],
    ["Cebolla caramelizada", "/images/menu/DSC_1032.jpg", 2],
    ["Sweet relish", "/images/menu/DSC_1023.jpg", 3],
    ["Maíz", "/images/menu/DSC_1025.jpg", 4],
    ["Pepinillos", "/images/menu/DSC_1029.jpg", 5],
  ];
  for (const [name, imageUrl, sortOrder] of initialToppings) {
    await sql`
      INSERT INTO free_toppings (name, image_url, available, sort_order)
      VALUES (${name}, ${imageUrl}, TRUE, ${sortOrder})
      ON CONFLICT (name) DO NOTHING
    `;
  }

  const initialFlavors = [
    ["Coca-Cola", 1],
    ["Coca-Cola Zero", 2],
    ["Naranja", 3],
    ["Uva", 4],
    ["Toronja", 5],
    ["Frescolita", 6],
  ];
  for (const [name, sortOrder] of initialFlavors) {
    await sql`
      INSERT INTO soda_flavors (name, available, sort_order)
      VALUES (${name}, TRUE, ${sortOrder})
      ON CONFLICT (name) DO NOTHING
    `;
  }

  const adminHash = hashPassword(ADMIN_INITIAL_PASSWORD);
  await sql`
    INSERT INTO admin_users (username, password_hash)
    VALUES ('admin', ${adminHash})
    ON CONFLICT (username) DO NOTHING
  `;

  const counts = await sql`SELECT COUNT(*)::int AS total FROM menu_items`;
  const admins = await sql`SELECT username FROM admin_users`;
  console.log(`Listo: ${counts[0].total} productos en menu_items, admin: ${admins.map((a) => a.username).join(", ")}`);
}

main().catch((err) => {
  console.error("Error inicializando BD:", err);
  process.exit(1);
});
