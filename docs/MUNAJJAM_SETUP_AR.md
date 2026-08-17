# إعداد Munajjam لمزامنة «تلاواتي»

التطبيق يحتوي على مزامنة محلية تقريبية تعتمد على السكتات، ويستطيع استخدام Munajjam للحصول على مزامنة أدق للآيات.

المستودع: https://github.com/Itqan-community/Munajjam

## تشغيل سريع عبر Docker

```bash
git clone https://github.com/Itqan-community/Munajjam.git
cd Munajjam
docker compose up --build
```

الخادم الافتراضي: `http://localhost:8000`

من إعدادات تطبيق «الجامع» أدخل عنوان الخادم الذي يستطيع الهاتف الوصول إليه، مثل عنوان الكمبيوتر داخل شبكة Wi‑Fi: `http://192.168.1.10:8000`.

يستخدم التطبيق:
- `POST /align/{surah_number}` مع الملف و `riwaya=hafs`
- `GET /align/status/{job_id}` لمتابعة النتيجة

> تنبيه: إذا كان التطبيق يعمل من نطاق HTTPS فلن يسمح المتصفح عادة بطلب خادم HTTP بسبب Mixed Content؛ استخدم HTTPS للخادم أو شغّل التطبيق والخادم ضمن بيئة مناسبة.
