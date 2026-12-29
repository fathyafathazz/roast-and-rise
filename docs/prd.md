# ROAST & RISE — PRD Ringkas

- **Brand:** ROAST & RISE (*Coffee · Bakery · Daily Ritual*)
- **Bentuk Repo:** 1 monorepo (Laravel + Inertia.js + React + Tailwind CSS + Framer Motion + MySQL/PostgreSQL). Backend Go lama ditunda.
- **Pemisahan Alur:**
  - Desktop Landing Page interaktif tanpa login (*storytelling*, preview menu, artikel/cerita ringan, review terkurasi, CTA ke katalog).
  - Alur pemesanan inti *mobile-first* (di layar lebar bisa dibingkai *centered viewport*).

## Design Tokens & Motion
- **Font:** `Fraunces` (heading/editorial) + `Plus Jakarta Sans` (UI/POS/antrean, pakai `tabular-nums`).
- **Warna:** Warm Cream `#FAF7F2`, Soft Oat `#EFE6D8`, Card `#FFFFFF` (border `#EAE3D9`), Espresso `#2B1D16`, Deep Forest `#1B3B2B`, Caramel `#C47344`.
- **Aturan Gerak:** animasikan `transform` & `opacity` saja, hormati `useReducedMotion`, 1 layer biji kopi `pointer-events: none` (tidak menutupi teks), *wave* SVG statis; kurangi di mobile, matikan di alur *order*.

## Integrasi & Aturan Bisnis Kunci
- **Payment Gateway:** **DOKU** (*sandbox* via *adapter* ber-flag `PAYMENT_DRIVER=manual|sandbox`, webhook idempoten) + *fallback* QRIS statis / transfer manual dengan verifikasi kasir.
- **Auth:** Google OAuth (Socialite, khusus pelanggan `user`) + *quick demo login* (dibatasi *guard* mode demo publik).
- **WhatsApp Service:** *driver* `log`/`mock` + *deep-link* `wa.me` (tanpa WhatsApp Cloud API resmi di MVP).
- **CMS Artikel:** ringan untuk SEO *landing page* (`title`, `slug`, `excerpt`, `body`, `thumbnail`, `is_published`, `published_at`).
- **Pisahkan Status:** `payment_status` (`unpaid`, `pending_verification`, `paid`, `refunded`/`cancelled`) terpisah dari `order_status` (`pending`, `processing`, `ready`, `completed`, `cancelled`).
- **Uang & Snapshot:** integer Rupiah; `order_items` & modifier menyimpan *snapshot* nama & harga.
- **Stok & Antrean:** kurangi `track_stock` di `DB::transaction` + `lockForUpdate` (balikin saat batal); nomor antrean pakai tabel *counter* per tanggal (WIB) + `lockForUpdate`.
- **Poin & HP:** *ledger* poin (`earn`, `redeem`, `void`), aktif setelah lunas, tukar khusus akun *login*, normalisasi HP `08`/`62`.
- **Komisi Ojol:** disimpan per order dengan *rate* fleksibel (API ojol resmi ditunda).
- **Edge Case:** *idempotency key* saat *checkout*, tandai item habis di keranjang dengan jelas, *delivery* mandiri pakai status tunggu kurir + batas waktu racik.
- **Mode Demo Publik:** batasi hapus massal & *upload* file, data pelanggan fiktif, ada *reset* data dummy.
- **Ditunda:** API ojol resmi, Google Places API, WhatsApp Cloud API resmi, BOM gramasi.

## Roadmap (9 Fase)
1. Landing Page *(target 31 Des)*
2. Skema, auth, & role
3. Menu, modifier, stok, & CRUD admin
4. Order pelanggan
5. Status order, pembayaran, & delivery
6. POS & antrean
7. Voucher & poin
8. Laporan & kas kecil
9. Review, banner, CMS artikel, mode demo, & deploy