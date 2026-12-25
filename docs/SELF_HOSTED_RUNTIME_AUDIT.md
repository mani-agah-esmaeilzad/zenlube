# Oilbar self-hosted runtime audit

Date: 2026-09-16

Goal: remove critical foreign runtime dependencies from Oilbar without changing the database, hosting architecture, Zarinpal, SMS.ir, Iranian shipping services, or storefront UI design.

## Result

- Foreign runtime image dependencies: 0 verified automatic browser dependencies.
- Foreign runtime font dependencies: 0.
- Foreign runtime CSS dependencies: 0.
- Foreign runtime JavaScript dependencies: 0.
- Foreign CAPTCHA dependencies: 0.
- Foreign critical API dependencies: 0 for normal storefront runtime, assuming the current local storage driver is kept.

The remaining automatic third-party runtime requests are Iranian operational services: Zarinpal, SMS provider endpoints, Enamad, and optional Amadast shipping endpoints when enabled.

## Runtime hostname audit

| Hostname | Usage | Location in code | Foreign/Iranian | Runtime/build-time | Action taken | Remaining dependency |
| --- | --- | --- | --- | --- | --- | --- |
| `images.pexels.com` | Old Next image allowlist only | `next.config.ts` | Foreign | Unused/dead config | Removed from `images.remotePatterns` | No |
| `images.unsplash.com` | Old Next image allowlist only | `next.config.ts` | Foreign | Unused/dead config | Removed from `images.remotePatterns` | No |
| `aidlube.ir`, `www.aidlube.ir` | Old Next image allowlist only | `next.config.ts` | Foreign | Unused/dead config | Removed from `images.remotePatterns` | No |
| `cdn-sth1.bama.ir` | Vehicle images | Previously in `prisma/vehicle-data/verified-cars.ts` and `next.config.ts` | Iranian, but external site dependency | Runtime image dependency | Downloaded 458 vehicle images to `public/vehicles/**`; replaced seed image paths; removed from Next remote images. A guard remains in `src/lib/local-assets.ts` only to map old DB values to local paths. | No automatic browser request |
| `hcaptcha.com` | CAPTCHA verification endpoint | Previously in `src/app/api/questions/route.ts` | Foreign | Server runtime | Removed hCaptcha verification and env var; replaced with local honeypot, completion-time check, payload-size limit, IP rate-limit, and cooldown. | No |
| `fonts.googleapis.com`, `fonts.gstatic.com`, Adobe/Bunny/Fontshare runtime CDNs | Fonts | Production code audit | Foreign | Runtime font dependency | No runtime dependency found. Vazirmatn is local under `public/fonts/vazirmatn`. | No |
| `fonts.bunny.net` | Font documentation/design scratch files | `public/fonts/vazirmatn/README.md`, `.superdesign/**` | Foreign | Documentation/design-only | No production runtime usage; left untouched. | No |
| `cdn.tailwindcss.com`, `code.iconify.design`, Supabase design preview hosts | Superdesign generated scratch files | `.superdesign/**` | Foreign | Design-only/dead runtime | No production code usage; left untouched. | No |
| `trustseal.enamad.ir` | Enamad trust seal/logo in footer | `src/components/layout/site-footer.tsx` | Iranian operational service | Browser runtime | Allowed by task constraints. | Yes, Iranian non-foreign dependency |
| `payment.zarinpal.com`, `api.zarinpal.com`, `sandbox.zarinpal.com`, `www.zarinpal.com` | Payment request/verification/startpay | `src/lib/payments/zarinpal.ts`, `payment-service/src/zarinpal.service.ts`, `src/lib/config.ts` | Iranian operational service | Server/payment runtime | Allowed by task constraints; not modified. | Yes, Iranian non-foreign dependency |
| `api.sms.ir` | SMS delivery | `src/lib/sms/smsir.ts`, `payment-service/src/sms.ts` | Iranian operational service | Server runtime | Allowed by task constraints; not modified. | Yes, Iranian non-foreign dependency |
| `console.melipayamak.com` | Optional Melipayamak SMS endpoint | `src/lib/sms/melipayamak.ts` | Iranian operational service | Server runtime if configured | Allowed by task constraints; not modified. | Conditional Iranian dependency |
| `shop-integration.amadast.com`, `api.amadast.com` | Optional Amadast shipping integration | `src/lib/config.ts`, `src/lib/shipping/providers/amadast.ts` | Iranian operational service | Server runtime if enabled | Allowed by task constraints; not modified. | Conditional Iranian dependency |
| `oilbar.ir`, `www.oilbar.ir`, `api.oilbar.ir` | Own app/API/canonical URLs | `src/lib/seo.ts`, payment config/docs | Oilbar-owned | Runtime | Allowed own domains. | Yes, first-party |
| S3 host from `STORAGE_BUCKET`/`AWS_REGION` | Optional upload storage when `STORAGE_DRIVER=s3` | `src/lib/storage/index.ts` | Depends on configuration; AWS would be foreign | Runtime only if S3 driver enabled | Not changed because the task forbids infrastructure migration and default config remains local. | Conditional risk if production enables S3/AWS |
| `schema.org` | JSON-LD vocabulary identifiers | `src/lib/seo.ts`, `src/app/(storefront)/blog/[slug]/page.tsx` | Foreign hostname string, not fetched | Metadata identifier | No browser/server request is made for these identifiers. | No runtime dependency |
| `www.w3.org` | SVG XML namespace | `public/**/*.svg` | Foreign hostname string, not fetched | Static markup namespace | No browser/server request is made for SVG namespaces. | No runtime dependency |

## Self-hosted assets

### Vehicle images

All active vehicle seed images were migrated from Bama-hosted remote images to local WebP files.

- Count: 458 WebP files.
- Size: about 11 MB.
- Location pattern: `public/vehicles/<brand>/<car-slug>.webp`
- Placeholder: `public/vehicles/placeholders/car.svg`
- Seed paths updated in `prisma/vehicle-data/verified-cars.ts`.

Examples:

- `/vehicles/alfaromeo/alfaromeo-4c.webp`
- `/vehicles/bmw/bmw-x5-e70.webp`
- `/vehicles/mg/mg-5.webp`

### Local fallback/placeholders

Added local placeholders so no component needs a foreign fallback image:

- `/images/placeholders/product.svg`
- `/images/placeholders/category.svg`
- `/images/placeholders/brand.svg`
- `/images/placeholders/banner.svg`
- `/images/placeholders/blog.svg`
- `/images/placeholders/image.svg`
- `/vehicles/placeholders/car.svg`

## Browser-facing safeguards

The new `src/lib/local-assets.ts` helper prevents foreign image URLs from leaking into storefront/admin browser output.

It is now used for:

- product listing/detail/search/reviews/Torob image output;
- cart and account product images;
- vehicle cards and vehicle guide images;
- category and brand images;
- blog cover images;
- marketing banners and gallery images;
- admin list/overview images;
- SEO OpenGraph/Twitter/JSON-LD image URLs.

Admin image validation now accepts only safe local paths or Oilbar-owned URLs for image fields, preventing new foreign image URLs from being saved through normal admin forms.

## hCaptcha removal and local anti-spam

hCaptcha was removed from the questions API runtime path.

Current local protections:

- hidden honeypot field named `website`;
- minimum form completion time;
- per-IP submission rate limit;
- per-IP cooldown between accepted submissions;
- server-side schema validation;
- payload size limit before JSON parsing.

Removed references:

- `HCAPTCHA_SECRET` from runtime config.
- `HCAPTCHA_SECRET` from `.env.example`.
- hCaptcha documentation references from `README.md`.

No hCaptcha package was installed, so no npm package removal was needed.

## Product image audit

Product seed images are local under `public/products/**`.

Verified product seed files contain no remote `imageUrl` values:

- `prisma/product-data/aidlube-engine-oils.ts`
- `prisma/product-data/extended-engine-oils.ts`
- `prisma/product-data/extended-accessories.ts`
- `prisma/product-data/extended-gear-oils.ts`
- `prisma/product-data/catalog-products.ts`

Torob export now only emits a product image when the source is Oilbar-hosted/local. Foreign image URLs are not exported as product images.

## Remaining non-runtime external references

The repository still contains foreign URLs used as source/reference metadata, docs, tests, scripts, or optional click-out links. They are not automatically requested by the browser during normal page load.

| Hostname | Usage | Runtime classification |
| --- | --- | --- |
| `aidlube.de`, `fosser.de`, `aisinaftermarket.com`, `www.aisin.com.sg`, `www.skzic.com`, `m.skzic.com`, `xado.com`, `xado.us`, `www.linkedin.com` | Product source/reference URLs in seed data | Content/reference only |
| `bama.ir`, `choise.ravenol.com`, `www.liqui-moly.com`, `mg-wiki.com`, `mg-israel.co.il`, `media-hub-prod.mgmotor.me`, `mgmotors-prod-s3.s3.us-east-2.amazonaws.com` | Vehicle data/manual/source references and optional source links | Reference/click-only, not automatic asset/API runtime |
| `petrosharlub.com`, `www.petrosharlub.com`, `persiamobility.com`, `wooferco.ir`, `caspian.com`, `www.ravanmotor.com`, `www.tasnimnews.ir` | Product source/reference URLs | Content/reference only |
| `deb.nodesource.com`, `api.ipify.org` | Debian startup script setup/diagnostics | Deployment/setup only |
| `mycarlubs.com`, `www.motul.com`, scraper/debug hosts | Import/scraper scripts | Development/data pipeline only |
| `github.com`, `scripts.sil.org`, `pris.ly`, `unpkg.com`, `www.prisma.io`, package registry/support hosts | Licenses, generated Prisma docs, package metadata | Documentation/build/development only |
| `example.com`, `cdn.example.com`, `calculator.example.test`, `localhost`, `127.0.0.1` | Tests and local development examples | Test/development only |

## Final verification commands run

- `npm run lint`
- `npm run test` — 185 tests passed.
- `npm run build` — Prisma generation, lint, tests, type checks, and Next.js production build completed successfully.
- Repository URL scans for:
  - `http://`
  - `https://`
  - Pexels/Unsplash/Bama/hCaptcha/font/CDN keywords
  - remote image fields
  - server-side `fetch` call sites

Focused keyword check after changes found no runtime usage of:

- Pexels
- Unsplash
- hCaptcha
- Google Fonts
- foreign CSS/CDN JavaScript

The only remaining `cdn-sth1.bama.ir` mention is a defensive mapper in `src/lib/local-assets.ts`; it prevents old DB values from becoming browser requests by translating them to local `/vehicles/...` paths.

## Final answer

If international internet access is completely blocked, Oilbar's frontend should not make any automatic runtime request to a foreign domain for core storefront operation.

Remaining automatic external frontend request:

- `trustseal.enamad.ir` for the Enamad badge/logo. This is an Iranian operational service and was intentionally left in place.

Remaining foreign links are click-only source/reference links. They may fail if a user explicitly clicks them during an international internet outage, but they do not block normal Oilbar browsing, product discovery, cart, checkout, login, or admin operation.
