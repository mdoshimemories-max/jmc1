import { products } from '/tmp/products.mjs';
import fs from 'fs';

const catMap = {
  'pipes': 'c0000000-0000-0000-0000-000000000001',
  'fittings': 'c0000000-0000-0000-0000-000000000002',
  'valves': 'c0000000-0000-0000-0000-000000000003',
  'sanitary-ware': 'c0000000-0000-0000-0000-000000000004',
  'bathroom-fixtures': 'c0000000-0000-0000-0000-000000000005',
  'plumbing-accessories': 'c0000000-0000-0000-0000-000000000006',
};
const brandMap = {
  'supreme': 'b0000000-0000-0000-0000-000000000001',
  'finolex': 'b0000000-0000-0000-0000-000000000002',
  'astral': 'b0000000-0000-0000-0000-000000000003',
  'prince': 'b0000000-0000-0000-0000-000000000004',
  'jindal': 'b0000000-0000-0000-0000-000000000005',
  'jaquar': 'b0000000-0000-0000-0000-000000000006',
  'hindware': 'b0000000-0000-0000-0000-000000000007',
  'cilantro': 'b0000000-0000-0000-0000-000000000008',
  'parryware': 'b0000000-0000-0000-0000-000000000009',
  'sirocco': 'b0000000-0000-0000-0000-000000000010',
};

function esc(s) { return String(s).replace(/'/g, "''"); }
function arr(a) { return `ARRAY['${a.map(x => esc(x)).join("','")}']::text[]`; }
function jsonb(o) { return `'${JSON.stringify(o).replace(/'/g, "''")}'::jsonb`; }
// Convert p01..p50 to fixed UUIDs for referential integrity
function prodId(id) {
  const n = parseInt(id.replace(/\D/g, ''), 10);
  const hex = String(n).padStart(12, '0');
  return `d0000000-0000-0000-0000-${hex}`;
}

// Products
const productRows = products.map(p => {
  const pr = p.pressureRating ? `'${esc(p.pressureRating)}'` : 'NULL';
  const col = p.color ? `'${esc(p.color)}'` : 'NULL';
  const fin = p.finish ? `'${esc(p.finish)}'` : 'NULL';
  const pid = prodId(p.id);
  return `('${pid}','${esc(p.sku)}','${esc(p.slug)}','${esc(p.name)}','${esc(p.description)}','${catMap[p.categorySlug]}','${brandMap[p.brandSlug]}','${esc(p.subcategorySlug)}','${esc(p.material)}',${pr},${col},${fin},'${esc(p.size)}',${p.sizeMm || 0},'${esc(p.unitOfSale)}',${p.packSize},${p.moq},${p.moq},${p.price},${18},'${esc(p.warranty)}',${arr(p.certification || [])},'${esc(p.application)}','${p.type}',${p.featured},${p.bestSeller},${p.newArrival},'published','${p.stock}',${p.rating},${p.reviewCount},${p.priceVisible},${jsonb(p.specs)},${jsonb(p.variants || [])},'${esc(p.video || '')}')`;
}).join(',\n  ');

const productSql = `INSERT INTO products (id, sku, slug, name, description, category_id, brand_id, subcategory_slug, material, pressure_rating, color, finish, size, size_mm, unit, pack_size, moq, quantity_increment, retail_price, gst_rate, warranty, certifications, application, type, is_featured, is_best_seller, is_new, status, stock_status, rating, review_count, price_visible, specs, variants, video_url) VALUES\n  ${productRows}\nON CONFLICT (slug) DO NOTHING;`;
fs.writeFileSync('/home/project/scripts/products-seed.sql', productSql);
console.log('Generated', products.length, 'product rows');

// Product images
const imgRows = [];
products.forEach(p => {
  p.gallery.forEach((url, i) => {
    imgRows.push(`(gen_random_uuid(), '${prodId(p.id)}', '${esc(url)}', '${esc(p.name)}', ${i})`);
  });
});
const imgSql = `INSERT INTO product_images (id, product_id, url, alt_text, sort_order) VALUES\n  ${imgRows.join(',\n  ')};`;
fs.writeFileSync('/home/project/scripts/images-seed.sql', imgSql);
console.log('Generated', imgRows.length, 'image rows');

// Product documents
const docRows = [];
products.forEach(p => {
  (p.downloads || []).forEach(d => {
    docRows.push(`(gen_random_uuid(), '${prodId(p.id)}', '${d.type}', '${esc(d.label)}', '${esc(d.url)}')`);
  });
});
const docSql = `INSERT INTO product_documents (id, product_id, type, title, file_url) VALUES\n  ${docRows.join(',\n  ')};`;
fs.writeFileSync('/home/project/scripts/docs-seed.sql', docSql);
console.log('Generated', docRows.length, 'document rows');

// Bulk price tiers
const tierRows = [];
products.forEach(p => {
  (p.bulkPricing || []).forEach(t => {
    tierRows.push(`(gen_random_uuid(), '${prodId(p.id)}', ${t.minQty}, ${t.pricePerUnit})`);
  });
});
const tierSql = `INSERT INTO bulk_price_tiers (id, product_id, min_qty, price) VALUES\n  ${tierRows.join(',\n  ')};`;
fs.writeFileSync('/home/project/scripts/tiers-seed.sql', tierSql);
console.log('Generated', tierRows.length, 'tier rows');
