# HAF-IDS — عرض تقديمي

عرض أكاديمي (14 شريحة، 16:9) لنظام HAF-IDS للكشف عن التسلل والشذوذ في الشبكات.

## الملفات

- `HAF-IDS-Presentation.pptx` — ملف PowerPoint قابل للتحرير (نصوص أصلية، حركات دخول، انتقال Fade، ملاحظات محاضر).
- `HAF-IDS-Presentation.pdf` — نسخة للقراءة والمشاركة.
- `deck-spec.json` — مواصفات الشرائح (المحتوى والتخطيط) بصيغة JSON.
- `build_pptx.py` — سكربت إعادة بناء ملف PowerPoint من المواصفات وصور الخلفيات.

## إعادة البناء

```bash
python3 build_pptx.py deck-spec.json <backgrounds-dir> HAF-IDS-Presentation.pptx
```

## الخطوط

Cairo · IBM Plex Mono · Space Grotesk
