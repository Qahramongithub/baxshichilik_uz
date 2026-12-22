# Baxshichilik Markazi — veb-sayt

O‘zbekiston Respublikasi Baxshichilik Markazi uchun bir sahifali sayt.

- Bosh rasm (kun / tun rejimi), o‘tov eshigini bosganda 360° o‘tov-muzey (three.js, 3D cholg‘ular)
- Bo‘limlar: Markaz haqida, Maktablar, Termalar arxivi, Tadbirlar, Ta’lim, Aloqa
- Tillar: o‘zbek, rus, ingliz
- Admin panel: `#admin` havolasi, login-parol bilan

## Ishga tushirish

Statik sayt — istalgan veb-serverda ochiladi:

```
python3 -m http.server 8000
```

So‘ng brauzerda `http://localhost:8000` ni oching.

> Eslatma: admin panel claude.ai artifact muhitidagi ma’lumotlar bazasidan foydalanadi. Boshqa hostingda sayt namunaviy ma’lumotlar bilan ishlaydi, admin panelda saqlash esa ishlamaydi.
