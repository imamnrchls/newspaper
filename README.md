# Undangan Pernikahan Online — Edisi Newspaper

Halaman undangan pernikahan satu file (`index.html`) berformat **koran broadsheet multi-lembar** (*The Wedding News*): sampul depan terlipat (*Folded Newsstand Cover*) dengan label alamat tamu & stempel pos, navigasi indeks seksi koran (*sticky section bar*), **Sheet I — Front Page** (*masthead* dengan *ear boxes* lokasi & *weather forecast*, *headline* `BREAKING NEWS — GETTING MARRIED`, *lead article* dengan *drop cap* & kutipan ayat, stempel *Save the Date*, dan hitung mundur), **Sheet II — Society & Feature** (profil mempelai 2 kolom, *Stories from Their Families*, *The Journey of Us* 2 kolom + *Milestones Along the Way*, serta statistik perjalanan), **Sheet III — Schedule & Etiquette** (*Order of the Day*, *dispatch* Akad & Resepsi dengan peta & kalender Google/Apple `.ics`, *Dress Code*, dan *Live Streaming* opsional), **Sheet IV — Photo Essay & Leisure** (galeri *contact-sheet* + *lightbox*, mini-game *Wedding Word Search* interaktif, kotak *Capture & Share*, dan *Fun Facts*), **Sheet V — Classifieds & Guestbook** (*Wedding Gift* bergaya iklan baris, kupon gunting *Tear-Off RSVP Slip*, dan *Letters to the Couple*), serta **Back Page** penutup.

## Cara mengubah isi
Buka `index.html`, cari objek `CONFIG` di bagian `<script>`, lalu ubah:

- **Identitas koran**: `paperTitle`, `kickerMast`, `issue`, `city`, `venueShort`, `forecast`, `hashtag`, `heroCaption`, dan `frontLead`.
- **Mempelai & keluarga**: `bride`, `groom`, `brideFirst`, `date`, dan `familyQuotes` (kutipan keluarga di Sheet II; kosongkan array untuk menyembunyikan).
- **Acara**: `events` (Akad Nikah & Resepsi), `timeline` (*Order of the Day*), `dressCode`, dan `stream` (`null` untuk menyembunyikan).
- **Love Story, Fun Facts & Puzzle**: `story` (tiap item memiliki `date`, `title`, `summary` untuk kolom *Milestones*, dan `text` untuk artikel 2 kolom), `stats`, `funFacts`, dan `puzzle` (`null` untuk menyembunyikan *Wedding Word Search*).
- **Foto**: taruh file di folder `img/`, lalu isi path-nya di `photos`, `bride.photo`, `groom.photo`, `events[i].photo`, dan `gallery`.
- **Musik**: taruh file `.mp3` di folder `audio/`, lalu isi `music` dan `musicTitle`. Jika kosong, pemutar musik otomatis disembunyikan.
- **Nama tamu / kirim undangan**: buka `/kirim` untuk membuat link personal (`/?to=Nama+Tamu`) dan mengirim langsung lewat WhatsApp. Nama tamu tampil di label alamat sampul depan dan otomatis terisi di kupon RSVP.
- **Ucapan untuk semua tamu**: tanpa backend, ucapan tersimpan di `localStorage` browser tamu. Pasang `apps-script.gs` di Google Sheets (langkah lengkap ada di bagian atas file itu), lalu tempel Web App URL-nya ke `CONFIG.rsvpEndpoint`.

## Integrasi Buku Tamu Lembar Kabar

Dengan blok `guestbook` di `CONFIG` (dalam `index.html`), ucapan dan RSVP tersimpan di buku tamu acara (Supabase), sehingga semua tamu melihat daftar yang sama, mempelai bisa memoderasi dan mengekspornya, dan tamu yang datang bisa check-in di kiosk dengan QR. Blok ini menggantikan `rsvpEndpoint`; bila dikosongkan, perilaku lama (Google Apps Script atau penyimpanan di perangkat) tidak berubah.

```js
guestbook: { url: "https://PROYEK.supabase.co", anonKey: "ANON_KEY", slug: "nadia-dimas", appUrl: "https://bukutamu.lembarkabar.web.id" },
```

Salin nilainya dari dasbor buku tamu, **Pengaturan > Integrasi undangan**. `slug` wajib diisi. Acara perlu fitur `embed` (dan `rsvp` untuk konfirmasi kehadiran). `anonKey` adalah kunci publik Supabase yang memang boleh tampil di halaman. Isi `appUrl` agar QR memuat tautan `/<slug>/u/<kode>`.

- **Tautan personal**: bila `?to=` berbentuk kode tamu (6 atau 8 karakter; tab *QR undangan* di dasbor), sampul menyapa tamu dengan namanya, nama terisi otomatis, pilihan jumlah tamu dibatasi jatahnya, ucapan ditautkan ke kodenya, dan muncul kartu **check-in** berisi QR (hanya bila paket acara menyertakan QR). Kode tak dikenal dan nama biasa disapa seperti biasa.
- Di mode ini ucapan wajib diisi, tidak ada pilihan "ragu" (buku tamu hanya mengenal hadir atau tidak hadir), dan daftar menampilkan 200 ucapan terbaru yang menyegarkan diri tiap 60 detik. Bila acara belum mulai, sudah selesai, diarsipkan, atau fiturnya mati, formulir diganti kalimat singkat.
- Halaman harus dibuka lewat `http(s)` (bukan `file://`). Folder `vendor/` (`guestbook-client.js`, `qrcode.mjs`) harus ikut di-deploy; isinya salinan tanpa perubahan, jangan diedit.

## Hosting
Langsung deploy ke Vercel, Netlify, atau GitHub Pages tanpa proses build.

## Layar Ucapan Bertema (`C:/Program Files/Git/layar/`)

Layar proyektor untuk hari acara, bertema The Wedding News (halaman depan koran, masthead blackletter, kliping Letters to the Editor). Mesinnya dipakai bersama dari buku tamu Lembar Kabar (`vendor/guestbook-layar.js`); tampilannya ada di `layar/`.

- Alamat: `C:/Program Files/Git/layar/`. Membaca blok `guestbook` di blok `CONFIG` di `index.html` yang sama dengan undangan. Acara perlu fitur **Layar ucapan** (`layar`) menyala.
- Dua tampilan: `spotlight` (satu ucapan besar, bawaan) dan `wall` (dinding 3x3 ucapan terbaru). Pilih lewat `?mode=wall` atau `?wall`. Papan ketik: `F` layar penuh, `M` ganti tampilan, `Spasi` ucapan berikutnya.
- Pratinjau tanpa server: `C:/Program Files/Git/layar/?demo` memutar umpan contoh. Tanpa blok `guestbook`, layar juga masuk mode demo. Alamat menerima `?poll=` dan `?dwell=` (milidetik).
- Pasang di dasbor buku tamu: **Pengaturan > Alamat layar ucapan bertema** isi `https://DOMAIN-UNDANGANC:/Program Files/Git/layar/`. Tombol "Layar ucapan" di tab Ringkasan lalu membuka layar ini.
- `vendor/guestbook-layar.js` (dan `.d.ts`) adalah salinan byte-identik dari `public/embed/` repo `lembar-digital-guestbook` (commit `f42b24a`); jangan diedit, timpa bila mesin diperbarui.
- Layar membaca konfigurasinya langsung dari blok `const CONFIG = { ... };` di `index.html` (lewat `fetch`), jadi blok `guestbook` cukup diisi sekali dan nama, urutan mempelai, tanggal, serta identitas edisi (`paperTitle`, `issue`, `city`) ikut undangan. Jangan menghapus penanda `const CONFIG = {` dan penutup `};` di barisnya sendiri.
