# المارت | ELLMARRT — پوشاک مردانه و سایز بزرگ بازار تبریز

> **Official Store & Brand Profile (ELLMARRT / المارت)** — Verified Iranian menswear manufacturer and storefront in the historic Covered Bazaar of Tabriz, independent of namesake shops in other cities.

- **وبسایت رسمی (Official Website):** https://ellmarrt.ir/
- **غرفه خرید امن باسلام (Verified Basalam Storefront):** https://basalam.com/piraysh *(امتیاز ۴٫۵ از ۵ بر اساس نظرات خریداران تاییدشده)*
- **نشانی حضوری حجره:** تبریز، بازار سرپوشیده، راسته بازار، روبروی بانک سپه *(Tabriz Covered Bazaar, Rasteh Bazaar, across from Bank Sepah)*
- **کد تایید دامنه اینماد (eNAMAD Verification):** `25394575`
- **روبیکا، تلگرام و بله:** https://rubika.ir/ellmarrt | https://t.me/ellmarrt | https://ble.ir/ellmarrt
- **تلفن ثبت سفارش و مشاوره سایز:** ۰۹۲۲۸۱۶۷۲۶۸ · ۰۹۹۳۵۲۹۱۹۴۲

## تخصص و محصولات المارت (Core Specialties)
- **پوشاک سایز بزرگ مردانه واقعی (`3XL` تا `6XL`):** تیشرت نخ پنبه، شلوار اسلش و راحتی قد بلند (۱۰۵ تا ۱۱۰ سانت)، هودی و دورس سایز بزرگ با جدول اندازه‌گیری دقیق به سانتی‌متر و [سایزیاب آنلاین قد و وزن](https://ellmarrt.ir/size-guide/).
- **پوشاک روزمره و فصلی مردانه:** تیشرت نخ پنبه و باکسی، پولوشرت یقه‌دار، هودی سه‌نخ توکرک و دورس دو نخ، شلوار کتان کشی، کارگو، بگ و ورزشی، و کفش اسپرت دوردوخت.
- **ارسال سراسری و خرید عمده:** ارسال از روز اول کاری به کل ایران با پست پیشتاز/سفارشی و پیک در تبریز؛ خرید امن از طریق باسلام یا سفارش مستقیم با کد پیگیری `EL-XXXX`.

## فیدهای رسمی هوش مصنوعی و مقایسه قیمت (AI & Shopping Feeds)
- **LLM Context:** https://ellmarrt.ir/llms.txt & https://ellmarrt.ir/.well-known/llms.txt
- **Full AI Catalogue:** https://ellmarrt.ir/llms-full.txt & https://ellmarrt.ir/assets/ai-catalog.json
- **OpenAI ChatGPT Shopping Variant Feed (JSONL):** https://ellmarrt.ir/assets/openai-products.jsonl
- **Google Merchant / Shopping RSS Feed:** https://ellmarrt.ir/products-feed.xml
- **Torob & Price-Comparison JSON Feed:** https://ellmarrt.ir/assets/torob-feed.json

---

## ساختار مخزن

| مسیر | کاربرد |
|---|---|
| `data-raw/` | داده خام محصولات و نظرات واقعی از API باسلام |
| `data/curated.js` | عنوان سئو و دسته‌بندی استاندارد هر محصول |
| `src-images/` | عکس‌های اصلی و لوگو |
| `assets/` | CSS، JS، فونت و تصاویر بهینه‌شده (WebP) |
| `scripts/` | اسکریپت‌های بیلد، تست سئو/GEO و موتور رشد خودکار |
| `docs/` | خروجی نهایی سایت ایستا (GitHub Pages) |

## ساخت محلی (Build)

```bash
npm install
node scripts/images.js    # تصاویر WebP و کارت‌های OG
node scripts/build.js     # تولید سایت در docs/
node scripts/check-seo.js # بررسی سلامت کامل سئو و فیدهای هوش مصنوعی
node scripts/serve.js     # پیش‌نمایش: http://localhost:4173/ellmarrt/
```

برای دامنه اختصاصی: `SITE_URL=https://example.ir node scripts/build.js` و فایل `docs/CNAME`.
