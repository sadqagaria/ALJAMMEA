# مخطط وحدات الجامع

الوحدة ملف JSON مستقل. مثال مبسط:

```json
{
  "id": "tafsir_example",
  "title": "اسم التفسير",
  "type": "tafsir",
  "author": "اسم المؤلف",
  "source": "اسم الجهة أو المستودع",
  "sourceUrl": "https://example.org",
  "publisher": "الناشر",
  "edition": "الطبعة",
  "version": "1.0.0",
  "license": "نص الترخيص أو إذن إعادة النشر",
  "formatVersion": 1,
  "records": {
    "1:1": {
      "content": "النص المرتبط بالآية",
      "volume": "1",
      "page": "10",
      "reference": "مرجع إضافي",
      "sourceRecordId": "record-1"
    }
  }
}
```

## أنواع مقترحة

- `tafsir`
- `translation`
- `science`
- `hadith`
- `language`
- `qiraat`
- `fiqh`
- `reflections`

## حقول الحديث

يمكن أن يضيف السجل:

```json
{
  "content": "متن الحديث أو البيان المرتبط بالآية",
  "book": "اسم الكتاب",
  "chapter": "اسم الباب",
  "hadithNumber": "رقم الحديث",
  "grade": "درجة الحديث",
  "scholar": "العالم الذي حكم عليه",
  "volume": "1",
  "page": "20"
}
```

## ضوابط

1. لا تعدّل نص المصدر.
2. لا تخلط أكثر من مصدر داخل وحدة بلا بيان واضح لكل سجل.
3. لا تضع رأيًا شخصيًا داخل وحدة تفسير.
4. التدبرات يجب أن تحمل النوع `reflections` وتوصف بوضوح بأنها ليست تفسيرًا.
5. يجب أن يكون كل مرجع موجودًا فعلًا ضمن 114 سورة و6236 آية.
