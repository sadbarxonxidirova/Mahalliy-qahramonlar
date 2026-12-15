# Mahalliy Qahramonlar — veb-sayt loyihasi

## Ishga tushirish
**1-usul (eng oson):** ZIP arxivni to‘liq oching (Extract All), so‘ng `Website/index.html` faylini brauzerda (Chrome, Edge, Firefox) ikki marta bosib oching. O‘rnatish va internet talab qilinmaydi.

**2-usul (lokal server, Python 3 kerak):**

    cd Website
    python -m http.server 8000

Brauzerda `http://localhost:8000` manzilini oching. To‘xtatish: Ctrl+C.

**VS Code:** `Website` papkasini oching, "Live Server" kengaytmasida "Go Live" tugmasini bosing.

## Papkalar
- `Website/` — sayt (HTML, CSS, JavaScript, rasmlar)
- `Report/` — Word hisoboti
- `Screenshots/` — sayt skrinshotlari
- `Documentation/` — qo‘shimcha hujjatlar

## Himoyadan oldin
1. Hisobotning titul varag‘idagi bo‘sh joylarni to‘ldiring.
2. Xo‘jaobodlik qahramonlarni `Documentation/Qahramon_qoshish.md` bo‘yicha qo‘shing.
3. Faktlarni `Documentation/Manbalar.md` bo‘yicha qayta tekshiring.

## Cheklovlar
- Aloqa formasi xabarni faqat brauzerda saqlaydi (server yo‘q).
- Kartochkalarda portret emas, ramziy belgilar ishlatilgan.
