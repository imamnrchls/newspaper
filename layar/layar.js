// Layar ucapan langsung ("layar ucapan") untuk proyektor. Kulit bertema The Wedding News untuk mesin bersama Lembar Kabar.
// Undangan ini satu berkas: konfigurasinya adalah blok `const CONFIG = { ... }` di ../index.html. Layar membaca blok yang
// sama (satu sumber kebenaran), jadi blok `guestbook` cukup diisi sekali. Tanpa `guestbook` (atau dengan `?demo`)
// berjalan dengan umpan contoh agar tema bisa dipratinjau.
import { createGuestbook } from '../vendor/guestbook-client.js'
import { mountLayar } from '../vendor/guestbook-layar.js'

/** Membaca `const CONFIG = {...}` dari halaman undangan (berkas yang sama, satu domain). */
async function loadConfig() {
  try {
    const html = await (await fetch('../index.html', { cache: 'no-cache' })).text()
    const start = html.indexOf('const CONFIG = {')
    const open = html.indexOf('{', start)
    const end = html.indexOf('\n};', open)
    if (start < 0 || end < 0) return {}
    return new Function('"use strict"; return (' + html.slice(open, end + 2) + ')')()
  } catch { return {} }
}
const data = await loadConfig()
const q = new URLSearchParams(location.search)
const cfg = data.layar || {}
const root = document.querySelector('[data-lk-root]')
const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d)

const gb = data.guestbook || {}
const slug = String(gb.slug || '').trim()
const live = gb.url && gb.anonKey && slug ? { url: gb.url, anonKey: gb.anonKey, slug } : null
const demo = q.has('demo') || !live

// Urutan nama mengikuti sampul undangan ini (brideFirst: mempelai wanita lebih dulu).
const groom = data.groom?.nick || ''
const bride = data.bride?.nick || ''
const [partnerA, partnerB] = (data.brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).concat(['', ''])
const names = [partnerA, partnerB].filter(Boolean).join(' & ') || 'Mempelai'
document.title = `Layar Ucapan · ${names}`
root.querySelectorAll('[data-lk-couple]').forEach((n) => { n.textContent = names })
// Identitas edisi koran dari CONFIG yang sama dengan undangan.
const setText = (sel, v) => { const n = root.querySelector(sel); if (n && v) n.textContent = v }
setText('.mast', data.paperTitle)
setText('.issue', data.issue)
setText('.city', data.city)
const dateEl = root.querySelector('.date')
const longDate = (iso) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
}
if (dateEl) dateEl.textContent = longDate(data.date) || longDate(data.events?.[0]?.start)

/** Server palsu untuk umpan contoh: acara aktif yang ucapannya terus berdatangan. */
function demoFetch() {
  const people = ['Bu Ani', 'Pak Haji Salim', 'Citra', 'Dewi & Eko', 'Farah', 'Gilang', 'Hana', 'Keluarga Pak Irfan', 'Rina', 'Mbak Laras']
  const wishes = [
    'Selamat menempuh hidup baru!',
    'Semoga sakinah, mawaddah, warahmah.',
    'Bahagia selalu ya. Ditunggu kabar baik berikutnya!',
    'Doa terbaik untuk kalian berdua. Semoga rumah tangganya selalu hangat dan penuh berkah.',
    'Selamat ya! Maaf belum bisa hadir, tapi doa kami menyertai kalian.',
    'Barakallahu lakuma wa baraka alaikuma wa jama\'a bainakuma fii khair. Semoga langgeng sampai kakek nenek.',
    'Alhamdulillah akhirnya sampai di hari bahagia ini. Kami sekeluarga ikut berbahagia dan mendoakan yang terbaik untuk perjalanan kalian berdua. Semoga setiap langkah dimudahkan, setiap perbedaan jadi alasan untuk saling melengkapi, dan setiap hari diisi tawa. Salam sayang dari kami semua.',
    'Semoga rezekinya lancar, anak-anaknya sehat dan pintar, rumah tangganya penuh tawa, dan cintanya tidak pernah pudar walau waktu terus berjalan. Kalau ada waktu, mampir ke rumah kami ya. Selamat berbahagia, kami ikut bahagia sekali melihat kalian akhirnya bersanding di pelaminan.',
  ]
  const start = Date.now()
  const make = (n) => ({
    id: `demo-${String(n).padStart(4, '0')}`, name: people[n % people.length], body: wishes[n % wishes.length],
    created_at: new Date(start - 900_000 + n * 40_000).toISOString(),
    source: n % 2 ? 'undangan' : 'kiosk', attendance: n % 4 === 3 ? 'tidak' : 'hadir',
  })
  const count = () => 8 + Math.floor((Date.now() - start) / 9000)
  const reply = {
    get_public_event: () => ({ id: 'demo', slug: 'demo', partner_a: partnerA, partner_b: partnerB, event_date: '', venue: '', welcome_text: '', moderation: false, features: { layar: true, embed: true }, active_from: '', active_until: '', state: 'active' }),
    get_public_stats: () => ({ guests: 38 + count() * 2, pax: 70 + count() * 4, wishes: count() }),
    list_public_messages: (a) => ({ items: Array.from({ length: Math.min(count(), a.p_limit || 40) }, (_, i) => make(count() - 1 - i)), next: null }),
  }
  return async (url, init) => {
    const fn = String(url).split('/').pop()
    const args = init && init.body ? JSON.parse(init.body) : {}
    return new Response(JSON.stringify(reply[fn](args)), { status: 200 })
  }
}

const guestbook = demo
  ? createGuestbook({ url: 'https://demo.invalid', anonKey: 'demo', slug: 'demo', fetch: demoFetch() })
  : createGuestbook(live)

if (demo) root.querySelector('.preview-tag').hidden = false

const labels = {
  hadir: 'Hadir',
  tidak: 'Berhalangan hadir',
  loading: 'Menyiapkan layar…',
  empty: 'Belum ada ucapan. Doa pertama dari Anda akan muncul di sini.',
  offline: 'Koneksi terputus, mencoba lagi…',
  closed: 'Layar ini belum bisa dipakai.',
  event_not_found: 'Alamat acara ini belum dikenali. Periksa pengaturan layar.',
  event_not_started: 'Acara ini belum dibuka. Layar ucapan akan menyala saat acara dimulai.',
  event_ended: 'Acara sudah selesai. Terima kasih atas semua doa dan ucapannya.',
  event_archived: 'Acara ini sudah diarsipkan. Terima kasih atas semua doa dan ucapannya.',
  feature_off: 'Layar ucapan belum diaktifkan untuk acara ini.',
}

const mode = q.get('mode') === 'wall' || q.has('wall') ? 'wall' : q.get('mode') === 'spotlight' ? 'spotlight' : cfg.mode === 'wall' ? 'wall' : 'spotlight'
const tune = demo ? { pollMs: 2000, dwellMs: 6500 } : {}

// Mesin menulis ulang nama mempelai dari acara buku tamu; sesuaikan ukuran huruf dengan panjang nama yang datang.
const coupleEl = root.querySelector('[data-lk-couple]')
const fitNames = () => root.style.setProperty('--n', String(Math.max(6, (coupleEl?.textContent || '').length)))
fitNames()
if (coupleEl) new MutationObserver(fitNames).observe(coupleEl, { childList: true, characterData: true, subtree: true })

window.layar = mountLayar({
  guestbook,
  root,
  mode,
  labels,
  pollMs: num(q.get('poll'), num(cfg.pollMs, tune.pollMs || 5000)),
  dwellMs: num(q.get('dwell'), num(cfg.dwellMs, tune.dwellMs || 9000)),
  // layar tegak: dinding 1 kolom x 4 kartu; mendatar: 3 x 3
  wallSize: num(cfg.wallSize, matchMedia('(max-aspect-ratio: 1/1)').matches ? 4 : 9),
  onState: (state, detail) => console.info('layar:', state, detail),
})
