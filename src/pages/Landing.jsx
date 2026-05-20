import { useState, useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight, Shield, FileText, MessageSquare, CheckCircle,
  Users, TrendingUp, ChevronDown, Send, X, Bot, User,
  MapPin, Phone, Mail, Menu, AlertCircle, Clock, Star
} from "lucide-react"

// ─── Chatbot data ────────────────────────────────────────────────────────────
const BOT_RESPONSES = {
  greeting: "Halo! 👋 Saya RANU, asisten virtual RakyatNusantara. Ada yang bisa saya bantu?",
  default: "Maaf, saya kurang memahami pertanyaan Anda. Coba tanya tentang: cara melapor, status laporan, atau kategori pengaduan.",
  keywords: [
    {
      keys: ["lapor", "buat laporan", "cara lapor", "pengaduan"],
      reply: "Untuk membuat laporan:\n1. Klik tombol **Buat Laporan** di dashboard\n2. Isi judul dan deskripsi\n3. Pilih kategori yang sesuai\n4. Upload foto bukti (opsional)\n5. Klik Kirim\n\nLaporan Anda akan diproses dalam 1x24 jam! ✅"
    },
    {
      keys: ["status", "cek laporan", "laporan saya"],
      reply: "Untuk cek status laporan:\n• **Pending** 🟡 — Laporan sedang ditinjau\n• **Disetujui** 🟢 — Laporan diterima & diproses\n• **Ditolak** 🔴 — Laporan tidak memenuhi syarat\n\nLogin ke dashboard untuk melihat status terbaru laporan Anda."
    },
    {
      keys: ["kategori", "jenis", "apa saja"],
      reply: "Kategori pengaduan yang tersedia:\n🏗️ Infrastruktur\n🌿 Lingkungan\n🏥 Kesehatan\n📚 Pendidikan\n🔒 Keamanan\n🚌 Transportasi\n\nDan masih banyak lagi sesuai kebutuhan daerah!"
    },
    {
      keys: ["daftar", "register", "akun baru", "buat akun"],
      reply: "Untuk mendaftar akun baru:\n1. Klik tombol **Daftar** di halaman ini\n2. Masukkan username dan password\n3. Selesai! Langsung bisa buat laporan 🎉\n\nPendaftaran gratis dan mudah!"
    },
    {
      keys: ["login", "masuk", "lupa password"],
      reply: "Untuk login, klik tombol **Masuk** di pojok kanan atas.\n\nJika lupa password, hubungi admin melalui:\n📧 admin@rakyatnusantara.id\n📞 (021) 1234-5678"
    },
    {
      keys: ["kontak", "hubungi", "telepon", "email"],
      reply: "Kontak kami:\n📧 admin@rakyatnusantara.id\n📞 (021) 1234-5678\n📍 Jl. Merdeka No. 1, Jakarta\n\n⏰ Jam layanan: Senin–Jumat, 08.00–17.00 WIB"
    },
    {
      keys: ["aman", "privasi", "data", "keamanan"],
      reply: "Data Anda aman bersama kami! 🔒\n• Enkripsi end-to-end\n• Data tidak dijual ke pihak ketiga\n• Identitas pelapor terlindungi\n• Sistem diaudit secara berkala\n\nPrivasi Anda adalah prioritas kami."
    },
  ]
}

const getBotReply = (msg) => {
  const lower = msg.toLowerCase()
  for (const item of BOT_RESPONSES.keywords) {
    if (item.keys.some(k => lower.includes(k))) return item.reply
  }
  return BOT_RESPONSES.default
}

const formatBotText = (text) => {
  return text.split("\n").map((line, i) => {
    const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    return <p key={i} className="mb-0.5 last:mb-0" dangerouslySetInnerHTML={{ __html: formatted }} />
  })
}

// ─── Chatbot component ────────────────────────────────────────────────────────
function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: "bot", text: BOT_RESPONSES.greeting, time: new Date() }
  ])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typing])

  const send = () => {
    if (!input.trim()) return
    const userMsg = { from: "user", text: input, time: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, {
        from: "bot", text: getBotReply(userMsg.text), time: new Date()
      }])
    }, 900)
  }

  const fmt = (d) => d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })

  return (
    <>
      {/* Bubble */}
      <button onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
        style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>
        {open
          ? <X size={22} className="text-white" />
          : <>
              <Bot size={24} className="text-white" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-dark animate-pulse" />
            </>
        }
      </button>

      {/* Panel */}
      <div className={`fixed bottom-24 right-6 z-50 w-80 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden transition-all duration-300
        ${open ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4 pointer-events-none"}`}
        style={{ background: "#0f172a" }}>

        {/* Header */}
        <div className="px-4 py-3 flex items-center gap-3"
          style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">RANU</p>
            <p className="text-blue-100 text-xs mt-0.5">Asisten Virtual • Online</p>
          </div>
          <span className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        </div>

        {/* Messages */}
        <div className="h-72 overflow-y-auto px-3 py-3 space-y-3 scrollbar-none"
          style={{ scrollbarWidth: "none" }}>
          {messages.map((m, i) => (
            <div key={i} className={`flex items-end gap-2 ${m.from === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0
                ${m.from === "bot" ? "bg-primary/20 border border-primary/30" : "bg-slate-700"}`}>
                {m.from === "bot"
                  ? <Bot size={12} className="text-primary" />
                  : <User size={12} className="text-slate-300" />}
              </div>
              <div className={`max-w-[80%] ${m.from === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                <div className={`px-3 py-2 rounded-2xl text-xs leading-relaxed
                  ${m.from === "bot"
                    ? "bg-slate-800 text-slate-200 rounded-tl-sm"
                    : "text-white rounded-tr-sm"}`}
                  style={m.from === "user" ? { background: "linear-gradient(135deg, #1a56db, #0ea5e9)" } : {}}>
                  {m.from === "bot" ? formatBotText(m.text) : m.text}
                </div>
                <span className="text-slate-600 text-[10px]">{fmt(m.time)}</span>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex items-end gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Bot size={12} className="text-primary" />
              </div>
              <div className="bg-slate-800 rounded-2xl rounded-tl-sm px-3 py-2.5 flex gap-1">
                {[0,1,2].map(i => (
                  <span key={i} className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick replies */}
        <div className="px-3 pb-2 flex gap-1.5 flex-wrap">
          {["Cara lapor", "Cek status", "Kategori"].map(q => (
            <button key={q} onClick={() => { setInput(q); }}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700 transition">
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-3 pb-3">
          <div className="flex gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="Ketik pertanyaan..." 
              className="flex-1 bg-transparent text-white text-xs placeholder-slate-500 focus:outline-none" />
            <button onClick={send}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition hover:scale-110"
              style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>
              <Send size={13} className="text-white" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Main Landing ─────────────────────────────────────────────────────────────
export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const stats = [
    { value: "12.4K+", label: "Laporan Masuk", icon: FileText },
    { value: "89%", label: "Terselesaikan", icon: CheckCircle },
    { value: "340+", label: "Kota Terdaftar", icon: MapPin },
    { value: "48 Jam", label: "Rata-rata Respons", icon: Clock },
  ]

  const features = [
    {
      icon: Shield,
      title: "Aman & Terpercaya",
      desc: "Identitas pelapor dilindungi dengan enkripsi end-to-end. Data Anda tidak pernah dijual ke pihak ketiga.",
      color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20"
    },
    {
      icon: TrendingUp,
      title: "Pantau Secara Real-time",
      desc: "Lacak status laporan Anda secara langsung. Dapatkan notifikasi setiap ada perkembangan.",
      color: "text-green-400", bg: "bg-green-400/10 border-green-400/20"
    },
    {
      icon: Users,
      title: "Dikelola Profesional",
      desc: "Tim admin terlatih memverifikasi setiap laporan dan meneruskan ke instansi terkait.",
      color: "text-purple-400", bg: "bg-purple-400/10 border-purple-400/20"
    },
    {
      icon: MessageSquare,
      title: "Diskusi Terbuka",
      desc: "Warga bisa saling berkomentar dan memberikan dukungan pada laporan yang masuk.",
      color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20"
    },
    {
      icon: CheckCircle,
      title: "Multi Kategori",
      desc: "Laporkan masalah infrastruktur, lingkungan, kesehatan, pendidikan, keamanan, dan banyak lagi.",
      color: "text-cyan-400", bg: "bg-cyan-400/10 border-cyan-400/20"
    },
    {
      icon: Star,
      title: "Mudah Digunakan",
      desc: "Interface yang intuitif. Buat laporan hanya dalam 3 langkah mudah dari mana saja.",
      color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20"
    },
  ]

  const steps = [
    { num: "01", title: "Daftar Akun", desc: "Buat akun gratis dengan username dan password. Proses hanya 30 detik." },
    { num: "02", title: "Buat Laporan", desc: "Isi judul, pilih kategori, tulis deskripsi, dan upload foto bukti jika ada." },
    { num: "03", title: "Pantau Status", desc: "Lacak perkembangan laporan Anda secara real-time di dashboard." },
  ]

  return (
    <div className="min-h-screen bg-dark overflow-x-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300
        ${scrolled ? "bg-dark/95 backdrop-blur-md border-b border-slate-800 py-3" : "py-5"}`}>
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="font-display font-bold text-xl text-white">
            Rakyat<span style={{ color: "#1a56db" }}>Nusantara</span>
          </div>
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {["Fitur", "Cara Kerja", "Statistik", "Kontak"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(" ", "-")}`}
                className="text-slate-400 hover:text-white text-sm transition">{item}</a>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-slate-300 hover:text-white text-sm px-4 py-2 rounded-xl transition">
              Masuk
            </Link>
            <Link to="/register"
              className="text-white text-sm px-5 py-2.5 rounded-xl font-semibold transition hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>
              Daftar Gratis
            </Link>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-slate-400 hover:text-white">
            <Menu size={22} />
          </button>
        </div>
        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-surface border-t border-slate-700 px-6 py-4 space-y-3">
            {["Fitur", "Cara Kerja", "Statistik", "Kontak"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(" ", "-")}`}
                onClick={() => setMenuOpen(false)}
                className="block text-slate-400 hover:text-white text-sm transition">{item}</a>
            ))}
            <div className="flex gap-3 pt-2">
              <Link to="/login" className="flex-1 text-center border border-slate-600 text-slate-300 text-sm py-2 rounded-xl">Masuk</Link>
              <Link to="/register" className="flex-1 text-center text-white text-sm py-2 rounded-xl font-semibold"
                style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>Daftar</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: "radial-gradient(circle, #1a56db, transparent)" }} />
          <div className="absolute bottom-20 right-1/4 w-80 h-80 rounded-full opacity-10 blur-3xl"
            style={{ background: "radial-gradient(circle, #0ea5e9, transparent)" }} />
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-2 mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-blue-300 text-sm font-medium">Platform Pengaduan Resmi Masyarakat Indonesia</span>
          </div>

          <h1 className="font-display font-black text-white mb-6 leading-tight"
            style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)" }}>
            Suara Rakyat,<br />
            <span style={{ WebkitTextFillColor: "transparent", WebkitBackgroundClip: "text", backgroundClip: "text",
              backgroundImage: "linear-gradient(135deg, #1a56db, #0ea5e9, #38bdf8)" }}>
              Didengar Nyata
            </span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Laporkan masalah di sekitar Anda — infrastruktur rusak, lingkungan kotor, layanan publik buruk.
            Kami pastikan setiap laporan sampai ke tangan yang tepat.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/register"
              className="group flex items-center gap-2 text-white px-8 py-4 rounded-2xl font-bold text-lg transition hover:opacity-90 hover:scale-105 shadow-xl"
              style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)", boxShadow: "0 0 40px rgba(26,86,219,0.4)" }}>
              Mulai Melapor Sekarang
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login"
              className="flex items-center gap-2 text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 px-8 py-4 rounded-2xl font-semibold text-lg transition">
              Sudah punya akun? Masuk
            </Link>
          </div>

          {/* Mock dashboard preview */}
          <div className="relative mx-auto max-w-3xl">
            <div className="bg-surface border border-slate-700 rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="flex-1 bg-slate-700 rounded-full h-5 mx-2" />
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {[["12.4K", "Total Laporan", "text-blue-400"], ["89%", "Terselesaikan", "text-green-400"], ["48 Jam", "Avg Respons", "text-yellow-400"]].map(([v, l, c]) => (
                  <div key={l} className="bg-dark rounded-xl p-3 text-center">
                    <p className={`font-bold text-xl ${c}`}>{v}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{l}</p>
                  </div>
                ))}
              </div>
              {[
                { title: "Jalan berlubang di Jl. Sudirman", cat: "Infrastruktur", status: "approved" },
                { title: "Sampah menumpuk TPS Pasar Minggu", cat: "Lingkungan", status: "pending" },
                { title: "Lampu jalan mati 3 minggu", cat: "Infrastruktur", status: "approved" },
              ].map((l, i) => (
                <div key={i} className="flex items-center gap-3 bg-dark rounded-xl p-3 mb-2 last:mb-0">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${l.status === "approved" ? "bg-green-400" : "bg-yellow-400"}`} />
                  <span className="text-slate-300 text-sm flex-1 truncate">{l.title}</span>
                  <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">{l.cat}</span>
                </div>
              ))}
            </div>
            {/* Glow */}
            <div className="absolute -inset-4 rounded-3xl opacity-20 blur-2xl -z-10"
              style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }} />
          </div>

          <a href="#fitur" className="inline-flex flex-col items-center gap-1 text-slate-600 hover:text-slate-400 mt-12 transition">
            <span className="text-xs">Scroll untuk lebih lanjut</span>
            <ChevronDown size={18} className="animate-bounce" />
          </a>
        </div>
      </section>

      {/* ── Stats ── */}
      <section id="statistik" className="py-20 border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <div key={i} className="text-center group">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition">
                  <s.icon size={22} className="text-primary" />
                </div>
                <p className="font-display font-black text-3xl text-white">{s.value}</p>
                <p className="text-slate-500 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Fitur ── */}
      <section id="fitur" className="py-24 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-semibold uppercase tracking-widest">Mengapa Kami</span>
          <h2 className="font-display font-black text-4xl text-white mt-2 mb-4">
            Platform yang Anda Percaya
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Dibangun untuk masyarakat, oleh masyarakat. Setiap fitur dirancang untuk memudahkan proses pengaduan Anda.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div key={i} className={`bg-surface border ${f.bg} rounded-2xl p-6 group hover:scale-105 transition-transform duration-200`}>
              <div className={`w-11 h-11 rounded-xl ${f.bg} border flex items-center justify-center mb-4`}>
                <f.icon size={22} className={f.color} />
              </div>
              <h3 className="font-display font-bold text-white text-lg mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Cara Kerja ── */}
      <section id="cara-kerja" className="py-24 border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-primary text-sm font-semibold uppercase tracking-widest">Mudah & Cepat</span>
            <h2 className="font-display font-black text-4xl text-white mt-2 mb-4">
              3 Langkah Sederhana
            </h2>
            <p className="text-slate-400">Mulai laporkan masalah Anda dalam hitungan menit.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-8 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            {steps.map((s, i) => (
              <div key={i} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 font-display font-black text-xl text-white shadow-lg"
                  style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>
                  {s.num}
                </div>
                <h3 className="font-display font-bold text-white text-xl mb-2">{s.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/register"
              className="inline-flex items-center gap-2 text-white px-8 py-4 rounded-2xl font-bold transition hover:opacity-90 hover:scale-105"
              style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)" }}>
              Mulai Sekarang <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Alert Banner ── */}
      <section className="py-16 max-w-5xl mx-auto px-6">
        <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-6 flex gap-4">
          <AlertCircle size={22} className="text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-white mb-1">Laporan Darurat?</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Untuk situasi darurat seperti kebakaran, bencana alam, atau kriminalitas, segera hubungi
              <strong className="text-white"> 112 (Darurat Nasional)</strong> atau
              <strong className="text-white"> 110 (Kepolisian)</strong>.
              Platform ini untuk pengaduan non-darurat.
            </p>
          </div>
        </div>
      </section>

      {/* ── Kontak ── */}
      <section id="kontak" className="py-20 border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-primary text-sm font-semibold uppercase tracking-widest">Hubungi Kami</span>
            <h2 className="font-display font-black text-4xl text-white mt-2 mb-4">Ada Pertanyaan?</h2>
            <p className="text-slate-400">Tim kami siap membantu Anda.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { icon: Phone, label: "Telepon", value: "(021) 1234-5678", sub: "Senin–Jumat, 08.00–17.00" },
              { icon: Mail, label: "Email", value: "admin@rakyatnusantara.id", sub: "Respons dalam 1x24 jam" },
              { icon: MapPin, label: "Alamat", value: "Jl. Merdeka No. 1", sub: "Jakarta Pusat, 10110" },
            ].map((c, i) => (
              <div key={i} className="bg-surface border border-slate-700 rounded-2xl p-6 flex items-start gap-4 hover:border-slate-500 transition">
                <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <c.icon size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">{c.label}</p>
                  <p className="text-white font-semibold text-sm">{c.value}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at center, rgba(26,86,219,0.15) 0%, transparent 70%)" }} />
        <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
          <h2 className="font-display font-black text-white mb-4" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
            Bersama Wujudkan<br />Indonesia yang Lebih Baik
          </h2>
          <p className="text-slate-400 text-lg mb-10">
            Bergabunglah dengan jutaan warga yang sudah mempercayakan pengaduannya kepada kami.
          </p>
          <Link to="/register"
            className="inline-flex items-center gap-3 text-white px-10 py-5 rounded-2xl font-bold text-xl transition hover:opacity-90 hover:scale-105 shadow-2xl"
            style={{ background: "linear-gradient(135deg, #1a56db, #0ea5e9)", boxShadow: "0 0 60px rgba(26,86,219,0.4)" }}>
            Daftar Gratis Sekarang <ArrowRight size={22} />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="font-display font-bold text-xl text-white">
            Rakyat<span style={{ color: "#1a56db" }}>Nusantara</span>
          </div>
          <p className="text-slate-600 text-sm">© 2026 RakyatNusantara. Hak cipta dilindungi.</p>
          <div className="flex gap-4">
            <Link to="/login" className="text-slate-500 hover:text-white text-sm transition">Masuk</Link>
            <Link to="/register" className="text-slate-500 hover:text-white text-sm transition">Daftar</Link>
          </div>
        </div>
      </footer>

      {/* Chatbot */}
      <Chatbot />
    </div>
  )
}