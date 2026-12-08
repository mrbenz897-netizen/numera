# حارس النشر على السوشيال

بينشر الفيديوهات اللي في `queue.json` في ميعادها. الحارس بيشتغل كل 30 دقيقة (`.github/workflows/social-publish.yml`).

## إضافة فيديو للطابور
```json
{
  "id": "ar-vat-01",
  "at": "2026-12-10 20:30",
  "lang": "ar",
  "video": "https://github.com/mrbenz897-netizen/numera/releases/download/branding/ar-vat-01.mp4",
  "title": "دفع 115 وفكرها 100 😳",
  "caption": "الضريبة 15% مو دايم تنضاف فوق السعر!",
  "link": "https://calcrely.com/ar/vat-calculator.html",
  "hashtags": ["#الضريبة", "#السعودية", "#حاسبة", "#vat", "#calcrely"],
  "platforms": ["youtube", "facebook", "instagram", "threads", "tiktok", "snapchat", "whatsapp"]
}
```
- `at`: الميعاد بتوقيت السعودية. الفيديو بيتنشر لو الوقت ده عدّى بأقل من 48 ساعة. لو عدّى أكتر من كده، مش هيتنشر.
- `video`: لازم يكون رابط عام. ارفع الفيديو على الإصدار `branding` في GitHub (Releases).
- `hashtags`: 5 بالظبط (القاعدة 4).
- اختياري:
  - `youtube_title` و`youtube_description` لو عايز عنوان أو وصف مختلف ليوتيوب.
  - `youtube_privacy` (الافتراضي `public`).
  - `youtube_long: true` للفيديو الطويل (16:9): من غير `#Shorts` في العنوان، والرابط بيبقى فيديو عادي.
  - `youtube_thumbnail`: رابط عام للصورة المصغرة (jpg/png أقل من 2 ميجا). لو فشلت، الفيديو بيفضل منشور وتحط الصورة بإيدك من يوتيوب ستوديو.
  - `youtube_tags`: كلمات البحث (العلامات) ليوتيوب. لو مش موجودة، بتتاخد من `hashtags`.
  - `ai`: الافتراضي `true`، يعني بيتعلّم على الفيديو إنه «محتوى بالذكاء الاصطناعي» في يوتيوب.

## المنصات والحسابات
| المنصة | اللغات | طريقة النشر |
|---|---|---|
| youtube | ar, de, en | أوتوماتيك كامل (Shorts، تصنيف «تعليم») |
| facebook | ar, de | أوتوماتيك كامل (ريلز الصفحة) |
| instagram | ar, de | أوتوماتيك كامل (ريلز + الصفحة الرئيسية) |
| threads | ar, de | أوتوماتيك كامل (فيديو + الرابط) |
| tiktok | ar, de | الفيديو بيوصل صندوق تيك توك، وبيتفتح Issue فيه الكلام الجاهز. إنت تكمّل النشر من التطبيق |
| snapchat, whatsapp | ar | تذكير في Issue فيه الفيديو والكلام. النشر بإيدك |

## المفاتيح (Settings ← Secrets and variables ← Actions)
أي منصة مفاتيحها مش موجودة، الحارس بيعديها من غير ما يطلع خطأ.
| المنصة | المفاتيح |
|---|---|
| يوتيوب | `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_AR`, `YT_REFRESH_DE`, `YT_REFRESH_EN` |
| فيسبوك | `FB_PAGE_ID_AR`, `FB_PAGE_TOKEN_AR`, `FB_PAGE_ID_DE`, `FB_PAGE_TOKEN_DE` |
| إنستجرام | `IG_USER_ID_AR`, `IG_USER_ID_DE` (+ `IG_TOKEN_*` اختياري، والافتراضي توكن الصفحة) |
| Threads | `THREADS_USER_ID_AR`, `THREADS_TOKEN_AR` (+ `_DE`) |
| تيك توك | `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_REFRESH_AR`, `TIKTOK_REFRESH_DE` |
| حفظ التوكنات المتجددة | `SOCIAL_STATE_KEY`: أي كلمة سر طويلة. التوكنات بتتحفظ مشفّرة في فرع `social-state` |

## الحماية
- كل منصة ليها 3 محاولات بس. بعد تالت فشل، التشغيل بيفشل وGitHub بيبعتلك إيميل.
- مفيش فيديو بيتنشر مرتين على نفس المنصة. اللي اتنشر بيتسجل في `posted.json` في فرع `social-state`.
- للتجربة من غير نشر: `python3 .github/social/publish.py --dry-run --now "2026-12-10 20:45"`
