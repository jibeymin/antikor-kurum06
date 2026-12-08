# Tema ve Renk Sistemi Rehberi (Dark & Light)

Bu doküman, Web sitesi (`src/app/globals.css`) ve istenirse Android uygulaması için belirlenen **Dark** ve **Light** renk paletlerinin birebir tasarım token'larına (CSS değişkenlerine) nasıl eşleneceğini açıklar.

---

## 1. Renk Paleti Eşleşme Tablosu

Verilen 8'er renklik iki palet, anlamsal olarak birbirinin tam karşılığıdır:

| CSS Değişkeni | Kullanım Alanı | Dark Tema | Light Tema |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | Sayfa ana arka planı | `#00082D` | `#F2F4FF` |
| `--bg-secondary` | Navbar, footer, yan panel arka planı | `#07143C` | `#FFFFFF` |
| `--bg-card` | Kurum kartları ve modal arka planı | `#0D1C4D` | `#FFFFFF` |
| `--bg-elevated` | Hover durumu, arama inputu, badge yüzeyi | `#15275A` | `#E7EBF7` |
| `--text-primary` | Başlıklar, kurum adları, ana metin | `#F2F4FF` | `#00082D` |
| `--text-secondary` | Özet açıklamalar, ikincil bilgiler | `#B4B4B4` | `#475569` |
| `--border-or-muted` | Dark'ta yardımcı metin/ikon; Light'ta kart kenarlığı | `#98A5C2` | `#D8DFF2` |
| `--accent-primary` | Dark'ta derin çerçeve/buton; Light'ta ana vurgu butonu | `#1E336E` | `#15275A` |

> **Önemli Kontrast Notu:**
> - Dark modda `--accent-primary` (`#1E336E`) üzerine yazı yazarken mutlaka `#F2F4FF` kullanın.
> - Light modda `--accent-primary` (`#15275A`) üzerine yazı yazarken `#FFFFFF` veya `#F2F4FF` kullanın.
> - Dark modda kart kenarlıkları için `#1E336E`, yardımcı etiket/ikonlar için `#98A5C2` kullanmak mükemmel görsel hiyerarşi sağlar.
> - Light modda kartları `#F2F4FF` zemin üzerinde `#FFFFFF` yüzey + `1px solid #D8DFF2` kenarlık ile ayırın; alt etiketlerde `#475569` metin ve `#E7EBF7` rozet arka planı kullanın.

---

## 2. `src/app/globals.css` İçin Hazır Tema Kodu

Beyza, `src/app/globals.css` dosyasını yazarken aşağıdaki Tailwind v4 + CSS Custom Properties yapısını kullanabilirsin:

```css
@import "tailwindcss";

:root,
[data-theme="light"] {
  --bg-primary: #F2F4FF;
  --bg-secondary: #FFFFFF;
  --bg-card: #FFFFFF;
  --bg-elevated: #E7EBF7;
  --text-primary: #00082D;
  --text-secondary: #475569;
  --text-muted: #475569;
  --border-color: #D8DFF2;
  --accent-primary: #15275A;
  --accent-text: #FFFFFF;
}

.dark,
[data-theme="dark"] {
  --bg-primary: #00082D;
  --bg-secondary: #07143C;
  --bg-card: #0D1C4D;
  --bg-elevated: #15275A;
  --text-primary: #F2F4FF;
  --text-secondary: #B4B4B4;
  --text-muted: #98A5C2;
  --border-color: #1E336E;
  --accent-primary: #1E336E;
  --accent-text: #F2F4FF;
}

@layer base {
  html {
    background-color: var(--bg-primary);
    color: var(--text-primary);
    scroll-behavior: smooth;
  }

  body {
    background-color: var(--bg-primary);
    color: var(--text-primary);
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    transition: background-color 0.2s ease, color 0.2s ease;
  }
}
```

---

## 3. Tailwind İçinde Kullanım Örneği

JSX bileşenlerinde (örneğin `KurumCard.tsx` içinde) inline `style` yerine Tailwind arbitrary CSS değişkenlerini kullanmak çok temizdir:

```tsx
<article className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 transition-all hover:bg-[var(--bg-elevated)]">
  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
    TÜBİTAK
  </h2>
  <p className="mt-2 text-sm text-[var(--text-secondary)]">
    Açıklama metni...
  </p>
  <span className="mt-3 inline-block rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
    Araştırma Kurumu
  </span>
</article>
```

---

## 4. Android (Jetpack Compose) İçin Aynı Renk Paleti

Android tarafında da Web sitesiyle birebir aynı görsel kimliği yakalamak isterseniz `Color.kt` içine şu sabitleri ekleyebilirsiniz:

```kotlin
// Dark Tema Renkleri
val DarkBgPrimary = Color(0xFF00082D)
val DarkBgSecondary = Color(0xFF07143C)
val DarkBgCard = Color(0xFF0D1C4D)
val DarkBgElevated = Color(0xFF15275A)
val DarkTextPrimary = Color(0xFFF2F4FF)
val DarkTextSecondary = Color(0xFFB4B4B4)
val DarkTextMuted = Color(0xFF98A5C2)
val DarkAccent = Color(0xFF1E336E)

// Light Tema Renkleri
val LightBgPrimary = Color(0xFFF2F4FF)
val LightBgSecondary = Color(0xFFFFFFFF)
val LightBgCard = Color(0xFFFFFFFF)
val LightBgElevated = Color(0xFFE7EBF7)
val LightTextPrimary = Color(0xFF00082D)
val LightTextSecondary = Color(0xFF475569)
val LightBorder = Color(0xFFD8DFF2)
val LightAccent = Color(0xFF15275A)
```
