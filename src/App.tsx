/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, Home, BookOpen, Users, FileText, Lock, 
  Instagram, Facebook, Music, Mail, Phone, MapPin,
  CheckCircle2, Send, LogOut, Edit, Trash2, Plus, AlertCircle,
  ExternalLink, Image as ImageIcon, GraduationCap, Award, Printer, Download, BarChart3,
  ArrowLeft, Globe
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, limit, where } from 'firebase/firestore';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Firebase & Types
import { 
  auth, db, savePendaftaran, loginAdmin, logoutAdmin, 
  addWebContent, updateWebContent, deleteWebContent, deletePendaftaran,
  loginWithEmail
} from './firebase';
import { 
  Pendaftar, WebContent, Dosen, HeroContent, 
  KaprodiInfo, GalleryItem, MataKuliah 
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Login form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!showLogin) {
      setLoginEmail('');
      setLoginPassword('');
      setLoginError('');
      setIsLoggingIn(false);
    }
  }, [showLogin]);

  const isAdmin = !!user;

  // Navigation Items
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'profil', label: 'Profil', icon: BookOpen },
    { id: 'akreditasi', label: 'Akreditasi', icon: Award },
    { id: 'kurikulum', label: 'Kurikulum', icon: GraduationCap },
    { id: 'dosen', label: 'Dosen', icon: Users },
    { id: 'pmb', label: 'PMB', icon: FileText },
  ];

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollToSection('home')}>
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md overflow-hidden border border-slate-100">
                <img 
                  src="./logo.png" 
                  alt="Logo" 
                  className="w-full h-full object-contain p-1"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <h1 className="text-primary font-bold text-lg leading-tight">PIAUD</h1>
                <p className="text-xs text-slate-500 font-medium">IAI Rakeyan Santang</p>
              </div>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <a 
                href="https://ftar-iai-rakeyansantang.netlify.app/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-600 hover:text-primary flex items-center gap-1"
              >
                Fakultas Tarbiyah <ExternalLink size={14} />
              </a>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`text-sm font-semibold transition-colors hover:text-primary ${
                    activeTab === item.id ? 'text-primary border-b-2 border-gold pb-1' : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button 
                onClick={() => isAdmin ? scrollToSection('admin') : setShowLogin(true)}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-primary-light transition-all shadow-md"
              >
                <Lock size={16} />
                {isAdmin ? 'Dashboard' : 'Admin'}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-primary">
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
            >
              <div className="px-4 py-6 space-y-4">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-700 font-semibold"
                  >
                    <item.icon size={20} className="text-primary" />
                    {item.label}
                  </button>
                ))}
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    isAdmin ? scrollToSection('admin') : setShowLogin(true);
                  }}
                  className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl bg-primary text-white font-bold"
                >
                  <Lock size={20} className="text-gold" />
                  {isAdmin ? 'Admin Dashboard' : 'Login Admin'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="flex-grow pt-20">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <HomeSection 
              onRegister={() => setActiveTab('pmb')} 
              onNewsClick={(newsItem) => {
                setSelectedNews(newsItem);
                setActiveTab('news-detail');
                window.scrollTo({ top: 0 });
              }}
            />
          )}
          {activeTab === 'akreditasi' && <AkreditasiSection />}
          {activeTab === 'news-detail' && selectedNews && (
            <NewsDetailSection 
              news={selectedNews} 
              onBack={() => setActiveTab('home')} 
            />
          )}
          {activeTab === 'profil' && <ProfilSection />}
          {activeTab === 'kurikulum' && <KurikulumSection />}
          {activeTab === 'dosen' && <DosenSection />}
          {activeTab === 'pmb' && <PMBSection />}
          {activeTab === 'admin' && isAdmin && <AdminDashboard onLogout={() => setUser(null)} />}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary font-bold text-xl border-2 border-gold">
                  IAI
                </div>
                <h2 className="text-2xl font-bold tracking-tight">PIAUD IAI Rakeyan Santang</h2>
              </div>
              <p className="text-slate-400 max-w-md leading-relaxed">
                Mencetak pendidik Anak Usia Dini yang profesional, berkarakter Islami, 
                dan unggul dalam teknologi pendidikan untuk masa depan bangsa.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-6 text-gold">Kontak & Legalitas</h3>
              <ul className="space-y-4 text-slate-400">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-primary-light mt-1" />
                  <span>Jl. Lingkar Luar (By Pass)<br />Karawang, Jawa Barat</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={18} className="text-primary-light" />
                  <span>0267-8405570</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={18} className="text-primary-light" />
                  <span>info@rakeyansantang.ac.id</span>
                </li>
                <li className="flex items-center gap-3">
                  <Globe size={18} className="text-primary-light" />
                  <span>www.rakeyansantang.ac.id</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-6 text-gold">Media Sosial</h3>
              <div className="flex gap-4">
                <a 
                  href="https://www.instagram.com/pgmi_iairakesa?igsh=MXg1MHZkNmxxeW1taA==" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                  title="Instagram PIAUD IAI Rakesa"
                >
                  <Instagram size={20} />
                </a>
                <a 
                  href="https://www.facebook.com/share/1DZgQEf2Cy/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                  title="Facebook PIAUD IAI Rakesa"
                >
                  <Facebook size={20} />
                </a>
                <a 
                  href="https://www.tiktok.com/@pgmi.iai.rakesa?_r=1&_t=ZS-93S4F5k7BH2" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
                  title="TikTok PIAUD IAI Rakesa"
                >
                  <Music size={20} />
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} PIAUD IAI Rakeyan Santang. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogin(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-primary" />
              <div className="text-center mb-6">
                <img 
                  src="./logo.png" 
                  alt="Logo" 
                  className="w-20 h-20 object-contain mx-auto mb-4"
                  referrerPolicy="no-referrer"
                />
                <h2 className="text-2xl font-bold text-slate-900">Login Admin</h2>
                <p className="text-sm text-slate-500">Akses dashboard PIAUD IAI Rakeyan Santang</p>
              </div>
              
              <form className="space-y-4" onSubmit={async (e) => {
                e.preventDefault();
                setLoginError('');
                setIsLoggingIn(true);
                try {
                  await loginWithEmail(loginEmail, loginPassword);
                  setShowLogin(false);
                  setActiveTab('admin');
                } catch (error: any) {
                  console.error(error);
                  let msg = "Login gagal. Pastikan email dan password sudah benar.";
                  if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
                    msg = "Email atau password salah.";
                  } else if (error.code === 'auth/invalid-email') {
                    msg = "Format email tidak valid.";
                  }
                  setLoginError(msg);
                } finally {
                  setIsLoggingIn(false);
                }
              }}>
                {loginError && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100 flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email / Username</label>
                  <input
                    required
                    type="text"
                    placeholder="contoh: admin1@piaud.local"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none text-slate-850"
                    disabled={isLoggingIn}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    required
                    type="password"
                    placeholder="Masukkan password Anda..."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none text-slate-850"
                    disabled={isLoggingIn}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full bg-primary text-white py-3.5 rounded-xl font-bold hover:bg-primary-light transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                >
                  {isLoggingIn ? 'Memproses...' : 'Masuk ke Dashboard'}
                </button>
              </form>

              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-100" />
                </div>
                <span className="relative bg-white px-3 text-xs text-slate-400 font-medium">atau masuk dengan</span>
              </div>

              <button 
                type="button"
                onClick={async () => {
                  setLoginError('');
                  try {
                    await loginAdmin();
                    setShowLogin(false);
                    setActiveTab('admin');
                  } catch (error) {
                    setLoginError("Login Google gagal. Pastikan akun terdaftar.");
                  }
                }}
                className="w-full border border-slate-200 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-3"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                Masuk dengan Google
              </button>
              
              <button 
                onClick={() => setShowLogin(false)}
                className="w-full mt-4 text-slate-400 text-sm hover:text-slate-600 transition-colors"
              >
                Batal
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sections ---

function NewsDetailSection({ news, onBack }: { news: any, onBack: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-primary mb-8 font-bold transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Beranda
      </button>

      <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 overflow-hidden">
        <div className="h-[400px] w-full relative">
          <img 
            src={news.metadata?.imageUrl || `https://picsum.photos/seed/${news.id}/1200/800`} 
            alt={news.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-6 left-6 bg-primary text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
            Kegiatan
          </div>
        </div>

        <div className="p-8 md:p-12">
          <div className="flex items-center gap-4 text-slate-400 text-sm mb-6">
            <div className="flex items-center gap-2">
              <FileText size={16} />
              {news.updatedAt?.toDate().toLocaleDateString('id-ID', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="w-1 h-1 bg-slate-300 rounded-full" />
            <span>Oleh: Admin PIAUD</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8 leading-tight">
            {news.title}
          </h1>

          <div className="markdown-body text-slate-600 leading-relaxed text-lg">
            <Markdown 
              remarkPlugins={[remarkGfm]}
              components={{
                img: ({ node, ...props }) => (
                  <img 
                    {...props} 
                    className="rounded-2xl shadow-lg my-8 mx-auto max-w-full h-auto border border-slate-100" 
                    referrerPolicy="no-referrer"
                  />
                )
              }}
            >
              {news.content}
            </Markdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function HomeSection({ onRegister, onNewsClick }: { onRegister: () => void, onNewsClick: (news: any) => void }) {
  const [hero, setHero] = useState<HeroContent | null>(null);
  const [kaprodi, setKaprodi] = useState<KaprodiInfo | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);

  useEffect(() => {
    // Fetch Hero
    const qHero = query(collection(db, 'web_content'), where('type', '==', 'hero'), limit(1));
    const unsubHero = onSnapshot(qHero, (snap) => {
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setHero({ id: snap.docs[0].id, ...data.metadata } as HeroContent);
      }
    });

    // Fetch Kaprodi
    const qKaprodi = query(collection(db, 'web_content'), where('type', '==', 'kaprodi'), limit(1));
    const unsubKaprodi = onSnapshot(qKaprodi, (snap) => {
      if (!snap.empty) {
        setKaprodi(snap.docs[0].data().metadata as KaprodiInfo);
      }
    });

    // Fetch Gallery
    const qGallery = query(collection(db, 'web_content'), where('type', '==', 'gallery'), orderBy('updatedAt', 'desc'), limit(6));
    const unsubGallery = onSnapshot(qGallery, (snap) => {
      setGallery(snap.docs.map(doc => ({ id: doc.id, ...doc.data().metadata } as GalleryItem)));
    });

    // Fetch News
    const qNews = query(collection(db, 'web_content'), where('type', '==', 'berita'), orderBy('updatedAt', 'desc'), limit(3));
    const unsubNews = onSnapshot(qNews, (snap) => {
      setNews(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Fetch Stats
    const qStats = query(collection(db, 'web_content'), where('type', '==', 'stats'), orderBy('updatedAt', 'asc'));
    const unsubStats = onSnapshot(qStats, (snap) => {
      setStats(snap.docs.map(doc => ({ id: doc.id, ...doc.data().metadata })));
    });

    return () => {
      unsubHero();
      unsubKaprodi();
      unsubGallery();
      unsubNews();
      unsubStats();
    };
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-20 pb-20"
    >
      {/* Hero */}
      <section className="relative h-[85vh] flex items-end pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-primary/80 z-10 islamic-pattern opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent z-10" />
        <img 
          src={hero?.imageUrl || "https://picsum.photos/seed/campus/1920/1080"} 
          alt="Hero" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-block px-3 py-1 bg-gold text-primary font-bold rounded-full text-[10px] uppercase tracking-widest mb-4 shadow-lg"
            >
              {hero?.pmbText || "Pendaftaran Dibuka 2024/2025"}
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl md:text-5xl font-bold text-white leading-tight mb-4 drop-shadow-lg"
            >
              {hero?.title || "Membangun Generasi Pendidik Rabbani"}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-base md:text-lg text-slate-100 mb-8 leading-relaxed max-w-lg drop-shadow-md"
            >
              {hero?.subtitle || "Program Studi PIAUD IAI Rakeyan Santang melahirkan guru PAUD/TK yang kompeten, inovatif, dan berakhlakul karimah."}
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-3"
            >
              {hero?.pmbLink ? (
                <a 
                  href={hero.pmbLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-gold text-primary font-bold rounded-xl hover:bg-gold-light transition-all shadow-xl shadow-gold/30 flex items-center gap-2 text-sm"
                >
                  Daftar Sekarang <ExternalLink size={16} />
                </a>
              ) : (
                <button 
                  onClick={onRegister}
                  className="px-6 py-3 bg-gold text-primary font-bold rounded-xl hover:bg-gold-light transition-all shadow-xl shadow-gold/30 flex items-center gap-2 text-sm"
                >
                  Daftar Sekarang <Send size={16} />
                </button>
              )}
              <button className="px-6 py-3 bg-white/10 backdrop-blur-md text-white border border-white/30 font-bold rounded-xl hover:bg-white/20 transition-all text-sm">
                Pelajari Lebih Lanjut
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Sambutan Kaprodi */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 overflow-hidden flex flex-col md:flex-row items-center">
          <div className="w-full md:w-1/3 h-[400px] relative">
            <img 
              src={kaprodi?.fotoUrl || "https://picsum.photos/seed/kaprodi/600/800"} 
              alt="Kaprodi" 
              className="w-full h-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-primary to-transparent text-white">
              <h4 className="font-bold text-xl">{kaprodi?.nama || "Nama Kaprodi, M.Pd."}</h4>
              <p className="text-gold text-sm font-medium">{kaprodi?.jabatan || "Ketua Program Studi PIAUD"}</p>
            </div>
          </div>
          <div className="w-full md:w-2/3 p-10 md:p-16">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
              <BookOpen size={24} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Sambutan Ketua Program Studi</h2>
            <div className="text-slate-600 leading-relaxed italic text-lg mb-8">
              {kaprodi?.sambutan ? (
                kaprodi.sambutan.split('\n').filter((p: string) => p.trim() !== '').map((para: string, i: number, arr: string[]) => (
                  <p key={i} className={i > 0 ? 'mt-4' : ''}>
                    {i === 0 ? `"${para}` : para}{i === arr.length - 1 ? '"' : ''}
                  </p>
                ))
              ) : (
                <p>"Selamat datang di website resmi PIAUD IAI Rakeyan Santang. Kami berkomitmen untuk memberikan pendidikan terbaik bagi calon guru masa depan."</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-1 bg-gold rounded-full" />
              <span className="text-primary font-bold uppercase tracking-widest text-xs">Visi & Misi Terintegrasi</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.length > 0 ? stats.map((stat, i) => (
            <div key={i} className="text-center p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
              <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</div>
            </div>
          )) : [
            { label: 'Mahasiswa Aktif', value: '500+' },
            { label: 'Alumni Sukses', value: '1000+' },
            { label: 'Dosen Profesional', value: '25+' },
            { label: 'Akreditasi', value: 'Unggul' },
          ].map((stat, i) => (
            <div key={i} className="text-center p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
              <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* News/Berita */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Berita Terkini</h2>
            <p className="text-slate-500">Update terbaru seputar kegiatan kampus dan prodi</p>
          </div>
          <button className="text-primary font-bold hover:underline">Lihat Semua</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {news.length > 0 ? news.map((item) => (
            <div 
              key={item.id} 
              onClick={() => onNewsClick(item)}
              className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all cursor-pointer"
            >
              <div className="h-56 overflow-hidden relative">
                <img 
                  src={item.metadata?.imageUrl || `https://picsum.photos/seed/${item.id}/600/400`} 
                  alt="News" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                  Kegiatan
                </div>
              </div>
              <div className="p-6">
                <div className="text-xs text-slate-400 mb-3">{item.updatedAt?.toDate().toLocaleDateString('id-ID')}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-slate-500 text-sm line-clamp-2 mb-6">
                  {item.content}
                </p>
                <button className="text-primary font-bold text-sm flex items-center gap-2">
                  Baca Selengkapnya <Plus size={16} />
                </button>
              </div>
            </div>
          )) : [1, 2, 3].map(n => (
            <div key={n} className="animate-pulse bg-slate-100 h-80 rounded-3xl" />
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className="py-10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Galeri Kegiatan</h2>
          <p className="text-slate-500">Momen-momen berharga di lingkungan PIAUD</p>
        </div>
        
        <div className="relative flex overflow-hidden group/marquee">
          <motion.div 
            animate={{ 
              x: ["0%", "-33.33%"] 
            }}
            transition={{ 
              duration: 30, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            whileHover={{ animationPlayState: "paused" }}
            className="flex gap-4"
          >
            {[...gallery, ...gallery, ...gallery].map((item, i) => (
              <div 
                key={`${item.id}-${i}`}
                className="relative w-72 h-48 flex-shrink-0 rounded-2xl overflow-hidden shadow-md group"
              >
                <img 
                  src={item.imageUrl} 
                  alt={item.caption} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <p className="text-white text-xs font-medium line-clamp-2">{item.caption}</p>
                </div>
              </div>
            ))}
            {gallery.length === 0 && [1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="w-72 h-48 bg-slate-100 rounded-2xl animate-pulse flex-shrink-0" />
            ))}
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}

function AkreditasiSection() {
  const [sk, setSk] = useState<any>(null);
  const [sertifikat, setSertifikat] = useState<any>(null);
  const [activeSubTab, setActiveSubTab] = useState('sk');

  useEffect(() => {
    const unsubSk = onSnapshot(query(collection(db, 'web_content'), where('type', '==', 'akreditasi_sk'), limit(1)), (snap) => {
      if (!snap.empty) setSk(snap.docs[0].data());
    });
    const unsubSertifikat = onSnapshot(query(collection(db, 'web_content'), where('type', '==', 'akreditasi_sertifikat'), limit(1)), (snap) => {
      if (!snap.empty) setSertifikat(snap.docs[0].data());
    });
    return () => { unsubSk(); unsubSertifikat(); };
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-slate-900 mb-4">Akreditasi Program Studi</h2>
        <p className="text-slate-500 max-w-2xl mx-auto">Informasi resmi mengenai status akreditasi dan legalitas Program Studi PIAUD IAI Rakeyan Santang.</p>
      </div>

      <div className="flex justify-center gap-4 mb-12">
        {[
          { id: 'sk', label: 'SK Akreditasi' },
          { id: 'sertifikat', label: 'Sertifikat Akreditasi' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-6 py-3 rounded-2xl font-bold transition-all ${
              activeSubTab === tab.id ? 'bg-primary text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 p-8 md:p-12">
        {activeSubTab === 'sk' ? (
          <div className="space-y-8">
            {sk ? (
              <div className="flex flex-col items-center">
                <h3 className="text-2xl font-bold text-slate-900 mb-8">{sk.metadata?.label || 'SK Akreditasi'}</h3>
                {sk.metadata?.link && (
                  <div className="w-full max-w-3xl">
                    <img 
                      src={sk.metadata.link} 
                      alt="SK Akreditasi" 
                      className="w-full rounded-2xl shadow-lg border border-slate-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="mt-8 text-center">
                      <a 
                        href={sk.metadata.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-all shadow-lg"
                      >
                        <Download size={20} /> Lihat / Download SK
                      </a>
                    </div>
                  </div>
                )}
                {sk.content && (
                  <div className="markdown-body w-full mt-12">
                    <Markdown remarkPlugins={[remarkGfm]}>{sk.content}</Markdown>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">Data SK Akreditasi belum tersedia.</div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {sertifikat ? (
              <div className="flex flex-col items-center">
                <h3 className="text-2xl font-bold text-slate-900 mb-8">{sertifikat.metadata?.label || 'Sertifikat Akreditasi'}</h3>
                {sertifikat.metadata?.link && (
                  <div className="w-full max-w-3xl">
                    <img 
                      src={sertifikat.metadata.link} 
                      alt="Sertifikat Akreditasi" 
                      className="w-full rounded-2xl shadow-lg border border-slate-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="mt-8 text-center">
                      <a 
                        href={sertifikat.metadata.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-all shadow-lg"
                      >
                        <Download size={20} /> Lihat / Download Sertifikat
                      </a>
                    </div>
                  </div>
                )}
                {sertifikat.content && (
                  <div className="markdown-body w-full mt-12">
                    <Markdown remarkPlugins={[remarkGfm]}>{sertifikat.content}</Markdown>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">Data Sertifikat Akreditasi belum tersedia.</div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function ProfilSection() {
  const [profil, setProfil] = useState<any>(null);
  const [visimisi, setVisimisi] = useState<any>(null);
  const [visiKeilmuan, setVisiKeilmuan] = useState<any>(null);
  const [profilLulusan, setProfilLulusan] = useState<any>(null);

  useEffect(() => {
    const types = ['profile', 'visimisi', 'visi_keilmuan', 'profil_lulusan'];
    const unsubscribes = types.map(type => {
      const q = query(collection(db, 'web_content'), where('type', '==', type), limit(1));
      return onSnapshot(q, (snap) => {
        if (!snap.empty) {
          const data = snap.docs[0].data();
          if (type === 'profile') setProfil(data);
          if (type === 'visimisi') setVisimisi(data);
          if (type === 'visi_keilmuan') setVisiKeilmuan(data);
          if (type === 'profil_lulusan') setProfilLulusan(data);
        }
      });
    });
    return () => unsubscribes.forEach(unsub => unsub());
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-5xl mx-auto px-4 py-20"
    >
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-primary mb-4">Profil Program Studi</h2>
        <div className="w-24 h-1 bg-gold mx-auto rounded-full" />
      </div>

      <div className="space-y-12">
        <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <BookOpen size={24} />
            </div>
            Tentang PIAUD
          </h3>
          <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
            {profil?.content || "Program Studi Pendidikan Islam Anak Usia Dini (PIAUD) IAI Rakeyan Santang didirikan untuk melahirkan tenaga pendidik anak usia dini yang memiliki kualifikasi akademik unggul dan integritas moral yang tinggi."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-primary text-white p-10 rounded-3xl shadow-xl shadow-primary/20">
            <h3 className="text-2xl font-bold mb-6 text-gold">Visi Fakultas Tarbiyah</h3>
            <p className="italic text-lg leading-relaxed">
              {visimisi?.content || "Menjadi Program Studi PIAUD yang unggul, kompetitif, dan terdepan dalam mencetak guru PAUD/TK yang profesional dan berkarakter Islami."}
            </p>
          </div>
          <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-2xl font-bold text-primary mb-6">Visi Keilmuan</h3>
            <div className="text-slate-600 leading-relaxed markdown-body">
              {visiKeilmuan?.content ? (
                <Markdown remarkPlugins={[remarkGfm]}>{visiKeilmuan.content}</Markdown>
              ) : (
                <p className="italic">Mengembangkan keilmuan pendidikan dasar Islam yang integratif-interkonektif berbasis kearifan lokal dan teknologi digital.</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-2xl font-bold mb-8 text-primary flex items-center gap-3">
            <Award size={24} /> Profil Lulusan
          </h3>
          <div className="text-slate-600 leading-relaxed markdown-body overflow-x-auto">
            {profilLulusan?.content ? (
              <Markdown remarkPlugins={[remarkGfm]}>{profilLulusan.content}</Markdown>
            ) : (
              <table className="w-full text-left border-collapse rounded-xl overflow-hidden border border-slate-100">
                <thead>
                  <tr className="bg-primary text-white">
                    <th className="p-4 font-bold w-16 text-center">No</th>
                    <th className="p-4 font-bold">Profil Lulusan</th>
                    <th className="p-4 font-bold">Deskripsi Kompetensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { title: 'Guru PAUD/TK', description: 'Pendidik profesional yang menguasai materi dan metodologi pembelajaran anak usia dini.' },
                    { title: 'Peneliti Pendidikan', description: 'Mampu melakukan riset inovatif untuk pengembangan pendidikan anak usia dini.' },
                    { title: 'Edupreneur', description: 'Pengembang media dan lembaga pendidikan kreatif.' },
                    { title: 'Konsultan Pendidikan', description: 'Ahli dalam perencanaan dan evaluasi kurikulum PAUD/TK.' }
                  ].map((item, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 text-center font-bold text-primary">{i + 1}</td>
                      <td className="p-4 font-bold text-slate-900">{item.title}</td>
                      <td className="p-4 text-slate-600 text-sm">{item.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function KurikulumSection() {
  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([]);
  const [selectedMK, setSelectedMK] = useState<MataKuliah | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'web_content'), where('type', '==', 'kurikulum'), orderBy('metadata.semester', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setMataKuliah(snap.docs.map(doc => ({ id: doc.id, ...doc.data().metadata } as MataKuliah)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-7xl mx-auto px-4 py-20"
    >
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-primary mb-4">Sebaran Mata Kuliah</h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Kurikulum yang dirancang secara komprehensif untuk membekali mahasiswa dengan kompetensi pedagogik, profesional, kepribadian, dan sosial.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {semesters.map(sem => (
          <div key={sem} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="bg-primary p-4 text-white font-bold text-center">
              Semester {sem}
            </div>
            <div className="p-4 space-y-2">
              {mataKuliah.filter(mk => mk.semester === sem).length > 0 ? (
                mataKuliah.filter(mk => mk.semester === sem).map(mk => (
                  <button 
                    key={mk.id}
                    onClick={() => setSelectedMK(mk)}
                    className="w-full text-left p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all group"
                  >
                    <div className="text-xs text-slate-400 font-mono mb-1">{mk.kode}</div>
                    <div className="text-sm font-bold text-slate-700 group-hover:text-primary">{mk.nama}</div>
                    <div className="text-xs text-primary-light font-medium mt-1">{mk.sks} SKS</div>
                  </button>
                ))
              ) : (
                <div className="text-xs text-slate-300 text-center py-4 italic">Belum ada data</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* RPS Modal */}
      <AnimatePresence>
        {selectedMK && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMK(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-primary text-white">
                <div>
                  <div className="text-xs text-gold font-bold uppercase tracking-widest mb-1">Rencana Pembelajaran Semester (RPS)</div>
                  <h3 className="text-2xl font-bold">{selectedMK.nama} ({selectedMK.kode})</h3>
                </div>
                <button onClick={() => setSelectedMK(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 overflow-y-auto flex-grow prose prose-slate max-w-none">
                <div className="flex gap-8 mb-8 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 uppercase font-bold">SKS</div>
                    <div className="text-2xl font-bold text-primary">{selectedMK.sks}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-slate-400 uppercase font-bold">Semester</div>
                    <div className="text-2xl font-bold text-primary">{selectedMK.semester}</div>
                  </div>
                </div>
                <h4 className="text-primary font-bold mb-4">Deskripsi Mata Kuliah</h4>
                <div className="text-slate-600 markdown-body">
                  {selectedMK.rps ? (
                    <Markdown remarkPlugins={[remarkGfm]}>{selectedMK.rps}</Markdown>
                  ) : (
                    <p className="italic">Deskripsi RPS belum tersedia untuk mata kuliah ini.</p>
                  )}
                </div>
                
                <div className="mt-10 flex justify-end">
                  {selectedMK.rpsLink ? (
                    <a 
                      href={selectedMK.rpsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all"
                    >
                      <Download size={18} /> Unduh PDF RPS
                    </a>
                  ) : (
                    <button className="flex items-center gap-2 px-6 py-3 bg-slate-200 text-slate-400 font-bold rounded-2xl cursor-not-allowed">
                      <Download size={18} /> RPS Belum Tersedia
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}


function DosenSection() {
  const [dosenList, setDosenList] = useState<Dosen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'web_content'), where('type', '==', 'dosen'), orderBy('updatedAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setDosenList(snap.docs.map(doc => ({ id: doc.id, ...doc.data().metadata } as Dosen)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-7xl mx-auto px-4 py-20"
    >
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-primary mb-4">Tenaga Pengajar</h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Didukung oleh dosen-dosen berpengalaman dan ahli di bidangnya untuk membimbing mahasiswa menjadi pendidik masa depan.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400">Memuat data dosen...</div>
      ) : dosenList.length === 0 ? (
        <div className="py-20 text-center text-slate-400 italic">Belum ada data dosen.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {dosenList.map((dosen) => (
            <div key={dosen.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
              <div className="h-64 bg-slate-100 relative overflow-hidden">
                <img 
                  src={dosen.fotoUrl || `https://picsum.photos/seed/dosen${dosen.id}/400/500`} 
                  alt={dosen.nama} 
                  className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <div className="text-white text-xs font-medium">NIDN: {dosen.nidn}</div>
                </div>
              </div>
              <div className="p-6 text-center">
                <h3 className="font-bold text-slate-900 mb-1">{dosen.nama}</h3>
                <div className="text-primary text-sm font-bold mb-3">{dosen.jabatan}</div>
                <div className="text-xs text-slate-400 bg-slate-50 py-2 rounded-full border border-slate-100">
                  {dosen.pendidikan}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function PMBSection() {
  const [hero, setHero] = useState<HeroContent | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    telepon: '',
    asalSekolah: '',
    alamat: '',
    programStudi: 'PIAUD'
  });

  useEffect(() => {
    const qHero = query(collection(db, 'web_content'), where('type', '==', 'hero'), limit(1));
    const unsubHero = onSnapshot(qHero, (snap) => {
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setHero({ id: snap.docs[0].id, ...data.metadata } as HeroContent);
      }
    });
    return () => unsubHero();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await savePendaftaran(formData);
      setLoading(false);
      setSubmitted(true);
    } catch (error) {
      setLoading(false);
      alert("Gagal mengirim pendaftaran. Silakan coba lagi.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-32 text-center">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Pendaftaran Berhasil!</h2>
        <p className="text-slate-500 mb-10">
          Terima kasih telah mendaftar di PIAUD IAI Rakeyan Santang. Tim kami akan segera menghubungi Anda melalui WhatsApp atau Email untuk proses selanjutnya.
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-all"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 py-20 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center"
    >
      <div>
        <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">PMB Online</span>
        <h2 className="text-5xl font-bold text-slate-900 mb-8 leading-tight">
          Mulai Perjalanan <span className="text-primary">Karir Pendidik</span> Anda Disini
        </h2>
        <p className="text-lg text-slate-500 mb-10 leading-relaxed">
          {hero?.pmbLink 
            ? "Klik tombol di samping untuk menuju halaman pendaftaran resmi kami. Pastikan Anda mengisi data dengan benar."
            : "Isi formulir pendaftaran di samping dengan data yang valid. Pastikan nomor WhatsApp aktif untuk memudahkan koordinasi."
          }
        </p>
        
        <div className="space-y-6">
          {[
            { title: 'Persyaratan Mudah', desc: 'Hanya butuh scan ijazah dan KTP.' },
            { title: 'Beasiswa Tersedia', desc: 'Berbagai skema beasiswa untuk mahasiswa berprestasi.' },
            { title: 'Proses Cepat', desc: 'Verifikasi data maksimal 2x24 jam.' },
          ].map((item, i) => (
            <div key={i} className="flex gap-4">
              <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold flex-shrink-0">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">{item.title}</h4>
                <p className="text-slate-500 text-sm">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-10 rounded-[40px] shadow-2xl border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16" />
        
        {hero?.pmbLink ? (
          <div className="text-center py-10">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
              <ExternalLink size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Link Pendaftaran Resmi</h3>
            <p className="text-slate-500 mb-8">Anda akan diarahkan ke halaman pendaftaran eksternal.</p>
            <a 
              href={hero.pmbLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-10 py-5 bg-primary text-white font-bold rounded-2xl hover:bg-primary-light transition-all shadow-xl shadow-primary/20"
            >
              Buka Formulir Pendaftaran <ExternalLink size={20} />
            </a>
          </div>
        ) : (
          <>
            <h3 className="text-2xl font-bold text-slate-900 mb-8">Formulir Pendaftaran</h3>
            
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                  <input required name="nama" value={formData.nama} onChange={handleChange} type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none" placeholder="Sesuai Ijazah" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                  <input required name="email" value={formData.email} onChange={handleChange} type="email" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none" placeholder="example@mail.com" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                  <input required name="telepon" value={formData.telepon} onChange={handleChange} type="tel" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none" placeholder="0812..." />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Asal Sekolah</label>
                  <input required name="asalSekolah" value={formData.asalSekolah} onChange={handleChange} type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none" placeholder="SMA/MA/SMK..." />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Alamat Lengkap</label>
                <textarea required name="alamat" value={formData.alamat} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none h-24" placeholder="Alamat domisili saat ini..."></textarea>
              </div>

              <button 
                disabled={loading}
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-light transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                {loading ? 'Memproses...' : 'Kirim Pendaftaran'} <Send size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </motion.div>
  );
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [activeSubTab, setActiveSubTab] = useState('pendaftar');
  const [pendaftarList, setPendaftarList] = useState<Pendaftar[]>([]);
  const [contentList, setContentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState<any>(null); // { type: 'hero', data: null }

  useEffect(() => {
    // Pendaftar listener
    const qP = query(collection(db, 'pendaftar'), orderBy('timestamp', 'desc'));
    const unsubP = onSnapshot(qP, (snap) => {
      setPendaftarList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pendaftar)));
    });

    // Content listener
    const qC = query(collection(db, 'web_content'), orderBy('updatedAt', 'desc'));
    const unsubC = onSnapshot(qC, (snap) => {
      setContentList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubP();
      unsubC();
    };
  }, []);

  const handlePrint = (id: string) => {
    const printContent = document.getElementById(id);
    if (!printContent) return;
    const win = window.open('', '', 'height=700,width=900');
    if (win) {
      win.document.write('<html><head><title>Cetak Data</title>');
      win.document.write('<style>table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #ccc; padding: 8px; text-align: left; } h2 { text-align: center; }</style>');
      win.document.write('</head><body>');
      win.document.write(printContent.innerHTML);
      win.document.write('</body></html>');
      win.document.close();
      win.print();
    }
  };

  const deleteItem = async (id: string, isPendaftar: boolean = false) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus data ini?")) {
      try {
        if (isPendaftar) {
          await deletePendaftaran(id);
        } else {
          await deleteWebContent(id);
        }
      } catch (error) {
        console.error("Error deleting item:", error);
        alert("Gagal menghapus data. Silakan cek koneksi atau coba lagi.");
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 py-12"
    >
      <div className="flex flex-wrap justify-between items-center gap-6 mb-12">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Admin Dashboard</h2>
          <p className="text-slate-500">Manajemen Konten & Data Mahasiswa</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => handlePrint(activeSubTab === 'pendaftar' ? 'table-pendaftar' : activeSubTab === 'profil' ? 'table-profil' : 'table-content')}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg"
          >
            <Printer size={18} /> Cetak Data
          </button>
          <button 
            onClick={async () => {
              await logoutAdmin();
              onLogout();
            }}
            className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all"
          >
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-10 overflow-x-auto pb-2">
        {[
          { id: 'pendaftar', label: 'Pendaftar', icon: Users },
          { id: 'hero', label: 'Hero', icon: ImageIcon },
          { id: 'berita', label: 'Berita', icon: FileText },
          { id: 'gallery', label: 'Galeri', icon: ImageIcon },
          { id: 'kurikulum', label: 'Kurikulum', icon: GraduationCap },
          { id: 'dosen', label: 'Dosen', icon: Users },
          { id: 'profil', label: 'Profil & Visi', icon: BookOpen },
          { id: 'stats', label: 'Statistik', icon: BarChart3 },
          { id: 'akreditasi', label: 'Akreditasi', icon: Award },
          { id: 'kaprodi', label: 'Kaprodi', icon: Users },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold whitespace-nowrap transition-all ${
              activeSubTab === tab.id 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'bg-white text-slate-600 border border-slate-100 hover:bg-slate-50'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden min-h-[500px]">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-slate-900 uppercase tracking-wide">
              {activeSubTab === 'pendaftar' ? 'Daftar Mahasiswa Baru' : `Manajemen ${activeSubTab}`}
            </h3>
            {activeSubTab !== 'pendaftar' && (
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowForm({ type: activeSubTab === 'profil' ? 'profile' : activeSubTab, data: null })}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary-light transition-all"
                >
                  <Plus size={16} /> Tambah Baru
                </button>
              </div>
            )}
          </div>

          <div id={activeSubTab === 'pendaftar' ? 'table-pendaftar' : 'table-content'} className="overflow-x-auto">
            {loading ? (
              <div className="py-20 text-center text-slate-400">Memuat data...</div>
            ) : activeSubTab === 'pendaftar' ? (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Nama</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Kontak</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Asal Sekolah</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Tanggal</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {pendaftarList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 font-bold text-slate-900">{item.nama}</td>
                      <td className="py-4">
                        <div className="text-sm text-slate-600">{item.telepon}</div>
                        <div className="text-xs text-slate-400">{item.email}</div>
                      </td>
                      <td className="py-4 text-sm text-slate-600">{item.asalSekolah}</td>
                      <td className="py-4 text-sm text-slate-400">
                        {item.timestamp?.toDate().toLocaleDateString('id-ID')}
                      </td>
                      <td className="py-4 text-right">
                        <button 
                          onClick={() => deleteItem(item.id, true)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Pendaftar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : activeSubTab === 'profil' ? (
              <div id="table-profil" className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                        <BookOpen size={20} /> Visi Keilmuan
                      </h4>
                      <div className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Markdown</div>
                    </div>
                    <ContentForm 
                      type="visi_keilmuan" 
                      initialData={contentList.find(c => c.type === 'visi_keilmuan')} 
                      onSuccess={() => alert('Visi Keilmuan diperbarui!')} 
                    />
                  </div>
                  <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                        <BookOpen size={20} /> Profil Prodi
                      </h4>
                    </div>
                    <ContentForm 
                      type="profile" 
                      initialData={contentList.find(c => c.type === 'profile')} 
                      onSuccess={() => alert('Profil Prodi diperbarui!')} 
                    />
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                        <Award size={20} /> Profil Lulusan
                      </h4>
                      <div className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Markdown</div>
                    </div>
                    <ContentForm 
                      type="profil_lulusan" 
                      initialData={contentList.find(c => c.type === 'profil_lulusan')} 
                      onSuccess={() => alert('Profil Lulusan diperbarui!')} 
                    />
                  </div>
                  <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                        <Award size={20} /> Visi Fakultas Tarbiyah
                      </h4>
                    </div>
                    <ContentForm 
                      type="visimisi" 
                      initialData={contentList.find(c => c.type === 'visimisi')} 
                      onSuccess={() => alert('Visi Fakultas Tarbiyah diperbarui!')} 
                    />
                  </div>
                </div>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Judul/Nama</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Konten/Info</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Terakhir Update</th>
                    <th className="pb-4 font-bold text-slate-400 text-sm uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {contentList.filter(c => {
                    if (activeSubTab === 'akreditasi') {
                      return c.type === 'akreditasi_sk' || c.type === 'akreditasi_sertifikat';
                    }
                    return c.type === activeSubTab;
                  }).map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4">
                        <div className="font-bold text-slate-900">
                          {item.metadata?.label || item.metadata?.nama || item.metadata?.title || item.title || item.type}
                        </div>
                        <div className="text-[10px] text-primary font-bold uppercase tracking-wider opacity-60">
                          {item.type} {item.metadata?.kode ? `(${item.metadata.kode})` : ''}
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="text-sm text-slate-600 line-clamp-1 max-w-xs">
                          {item.type === 'kurikulum' ? (
                            `Semester ${item.metadata?.semester} • ${item.metadata?.sks} SKS`
                          ) : item.type === 'dosen' ? (
                            `${item.metadata?.jabatan} • NIDN: ${item.metadata?.nidn}`
                          ) : item.type === 'stats' ? (
                            `Nilai: ${item.metadata?.value}`
                          ) : item.type === 'gallery' ? (
                            item.metadata?.imageUrl
                          ) : item.type === 'hero' ? (
                            item.metadata?.subtitle
                          ) : (
                            typeof item.content === 'string' ? item.content : JSON.stringify(item.metadata || item.content)
                          )}
                        </div>
                      </td>
                      <td className="py-4 text-sm text-slate-400">
                        {item.updatedAt?.toDate().toLocaleDateString('id-ID')}
                      </td>
                      <td className="py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setShowForm({ type: item.type, data: item })}
                            className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => deleteItem(item.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-900">
                  {showForm.data ? 'Edit' : 'Tambah'} {showForm.type}
                </h3>
                <button onClick={() => setShowForm(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 overflow-y-auto">
                <ContentForm 
                  type={showForm.type} 
                  initialData={showForm.data} 
                  onSuccess={() => setShowForm(null)} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ContentForm({ type, initialData, onSuccess }: { type: string, initialData?: any, onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>(initialData ? {
    type: initialData.type || type,
    title: initialData.title || '',
    content: initialData.content || '',
    metadata: initialData.metadata || {}
  } : {
    type: type === 'akreditasi' ? 'akreditasi_sk' : type,
    title: '',
    content: '',
    metadata: {}
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const finalData = { ...formData, type: formData.type || type };
      if (initialData?.id) {
        await updateWebContent(initialData.id, finalData);
      } else {
        await addWebContent(finalData);
      }
      onSuccess();
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan data: " + (error instanceof Error ? error.message : "Terjadi kesalahan yang tidak terduga."));
    } finally {
      setLoading(false);
    }
  };

  const handleMetaChange = (key: string, value: any) => {
    setFormData({ ...formData, metadata: { ...formData.metadata, [key]: value } });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {['akreditasi', 'akreditasi_sk', 'akreditasi_sertifikat'].includes(type) && (
        <div className="flex gap-4 mb-6">
          {['akreditasi_sk', 'akreditasi_sertifikat'].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setFormData({ ...formData, type: sub })}
              className={`flex-1 py-3 rounded-xl font-bold border-2 transition-all ${
                formData.type === sub ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'
              }`}
            >
              {sub === 'akreditasi_sk' ? 'SK Akreditasi' : 'Sertifikat'}
            </button>
          ))}
        </div>
      )}

      {['akreditasi_sk', 'akreditasi_sertifikat'].includes(formData.type || type) && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Nama {(formData.type || type) === 'akreditasi_sk' ? 'SK' : 'Sertifikat'}</label>
            <input 
              required 
              value={formData.metadata.label || ''} 
              onChange={(e) => handleMetaChange('label', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              placeholder="Contoh: SK Akreditasi BAN-PT 2024"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Link {(formData.type || type) === 'akreditasi_sk' ? 'SK' : 'Sertifikat'} (Gambar/PDF)</label>
            <input 
              required 
              value={formData.metadata.link || ''} 
              onChange={(e) => handleMetaChange('link', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              placeholder="https://..."
            />
          </div>
        </>
      )}

      {type === 'hero' && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Teks PMB (Contoh: Pendaftaran Dibuka 2024/2025)</label>
            <input 
              required 
              value={formData.metadata.pmbText || ''} 
              onChange={(e) => handleMetaChange('pmbText', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              placeholder="Pendaftaran Dibuka 2024/2025"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Link Pendaftaran (PMB)</label>
            <input 
              value={formData.metadata.pmbLink || ''} 
              onChange={(e) => handleMetaChange('pmbLink', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              placeholder="https://forms.gle/... atau link lainnya"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Judul Hero</label>
            <input 
              required 
              value={formData.metadata.title || ''} 
              onChange={(e) => handleMetaChange('title', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Subtitle</label>
            <textarea 
              required 
              value={formData.metadata.subtitle || ''} 
              onChange={(e) => handleMetaChange('subtitle', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none h-24"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">URL Gambar</label>
            <input 
              required 
              value={formData.metadata.imageUrl || ''} 
              onChange={(e) => handleMetaChange('imageUrl', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </>
      )}

      {type === 'berita' && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Judul Berita</label>
            <input 
              required 
              value={formData.title} 
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-bold text-slate-700">Isi Berita</label>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => {
                  const url = prompt("Masukkan URL Gambar:");
                  if (!url) return;
                  const alt = prompt("Masukkan Keterangan Gambar (Opsional):") || "Gambar";
                  const imgMd = `\n![${alt}](${url})\n`;
                  setFormData({ ...formData, content: formData.content + imgMd });
                }}
                className="text-[10px] font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 transition-all flex items-center gap-1"
              >
                <ImageIcon size={12} /> Sisipkan Gambar
              </button>
              <button 
                type="button"
                onClick={() => {
                  const input = prompt("Tempel data dari Excel/Word di sini:");
                  if (!input) return;
                  
                  const text = input.trim();
                  let rows: string[][] = [];

                  // Smart parsing for the user's specific format
                  if (text.match(/\d\s+[A-Z]/)) {
                    const parts = text.split(/(\d+)\s+(?=[A-Z])/);
                    if (parts.length > 1) {
                      const headerLine = parts[0].trim();
                      const headerCells = headerLine.split(/\s{2,}|(?<=No)\s+|(?<=Lulusan)\s+|(?<=Profil)\s+/);
                      rows.push(headerCells.filter(c => c.length > 0));
                      
                      for (let i = 1; i < parts.length; i += 2) {
                        const num = parts[i];
                        const content = parts[i+1] || '';
                        let splitIdx = content.indexOf('  ');
                        if (splitIdx === -1) {
                          const match = content.match(/[a-z]\s+[A-Z]/);
                          if (match) splitIdx = match.index || -1;
                        }
                        
                        if (splitIdx !== -1) {
                          rows.push([num, content.substring(0, splitIdx + 1).trim(), content.substring(splitIdx + 1).trim()]);
                        } else {
                          rows.push([num, content.trim(), '']);
                        }
                      }
                    }
                  }

                  if (rows.length === 0) {
                    const lines = text.split(/\r?\n/);
                    let separator = '\t';
                    if (!text.includes('\t')) {
                      if (text.includes(';')) separator = ';';
                      else if (text.includes(',')) separator = ',';
                      else separator = '  ';
                    }
                    rows = lines.map(line => line.split(separator).map(cell => cell.trim().replace(/\|/g, '\\|')));
                  }

                  const colCount = Math.max(...rows.map(r => r.length));
                  let mdTable = '\n\n';
                  mdTable += '| ' + rows[0].join(' | ') + ' |\n';
                  mdTable += '| ' + Array(colCount).fill('---').join(' | ') + ' |\n';
                  for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    const paddedRow = [...row, ...Array(Math.max(0, colCount - row.length)).fill('')];
                    mdTable += '| ' + paddedRow.join(' | ') + ' |\n';
                  }
                  mdTable += '\n';
                  
                  setFormData({ ...formData, content: formData.content + mdTable });
                  alert("Tabel berhasil dikonversi!");
                }}
                className="text-[10px] font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 transition-all flex items-center gap-1"
              >
                <Plus size={12} /> Import Tabel
              </button>
            </div>
          </div>
          <textarea 
            required 
            value={formData.content} 
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            onPaste={(e) => {
              const pastedData = e.clipboardData.getData('text');
              if (pastedData.includes('\t') || pastedData.includes('\n') || pastedData.match(/\d\s+[A-Z]/)) {
                if (confirm("Terdeteksi data tabel. Konversi ke tabel Markdown?")) {
                  e.preventDefault();
                  const text = pastedData.trim();
                  let rows: string[][] = [];

                  if (text.match(/\d\s+[A-Z]/)) {
                    const parts = text.split(/(\d+)\s+(?=[A-Z])/);
                    if (parts.length > 1) {
                      const headerLine = parts[0].trim();
                      const headerCells = headerLine.split(/\s{2,}|(?<=No)\s+|(?<=Lulusan)\s+|(?<=Profil)\s+/);
                      rows.push(headerCells.filter(c => c.length > 0));
                      for (let i = 1; i < parts.length; i += 2) {
                        const num = parts[i];
                        const content = parts[i+1] || '';
                        let splitIdx = content.indexOf('  ');
                        if (splitIdx === -1) {
                          const match = content.match(/[a-z]\s+[A-Z]/);
                          if (match) splitIdx = match.index || -1;
                        }
                        if (splitIdx !== -1) {
                          rows.push([num, content.substring(0, splitIdx + 1).trim(), content.substring(splitIdx + 1).trim()]);
                        } else {
                          rows.push([num, content.trim(), '']);
                        }
                      }
                    }
                  }

                  if (rows.length === 0) {
                    const lines = text.split(/\r?\n/);
                    let separator = '\t';
                    if (!text.includes('\t')) {
                      if (text.includes(';')) separator = ';';
                      else if (text.includes(',')) separator = ',';
                      else separator = '  ';
                    }
                    rows = lines.map(line => line.split(separator).map(cell => cell.trim().replace(/\|/g, '\\|')));
                  }

                  const colCount = Math.max(...rows.map(r => r.length));
                  let mdTable = '\n\n';
                  mdTable += '| ' + rows[0].join(' | ') + ' |\n';
                  mdTable += '| ' + Array(colCount).fill('---').join(' | ') + ' |\n';
                  for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    const paddedRow = [...row, ...Array(Math.max(0, colCount - row.length)).fill('')];
                    mdTable += '| ' + paddedRow.join(' | ') + ' |\n';
                  }
                  mdTable += '\n';
                  
                  const start = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  const newValue = formData.content.substring(0, start) + mdTable + formData.content.substring(end);
                  setFormData({ ...formData, content: newValue });
                }
              }
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none h-60 font-mono text-sm"
            placeholder="Gunakan format Markdown (contoh: * miring, **tebal**, - list)"
          />
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">URL Gambar</label>
            <input 
              value={formData.metadata.imageUrl || ''} 
              onChange={(e) => handleMetaChange('imageUrl', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </>
      )}

      {type === 'kurikulum' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Kode MK</label>
              <input 
                required 
                value={formData.metadata.kode || ''} 
                onChange={(e) => handleMetaChange('kode', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Nama MK</label>
              <input 
                required 
                value={formData.metadata.nama || ''} 
                onChange={(e) => handleMetaChange('nama', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">SKS</label>
              <input 
                required type="number"
                value={formData.metadata.sks || ''} 
                onChange={(e) => handleMetaChange('sks', parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Semester</label>
              <input 
                required type="number"
                value={formData.metadata.semester || ''} 
                onChange={(e) => handleMetaChange('semester', parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Isi RPS (Deskripsi)</label>
            <textarea 
              required 
              value={formData.metadata.rps || ''} 
              onChange={(e) => handleMetaChange('rps', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none h-32"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Link Download RPS (PDF/Drive)</label>
            <input 
              value={formData.metadata.rpsLink || ''} 
              onChange={(e) => handleMetaChange('rpsLink', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              placeholder="https://..."
            />
          </div>
        </>
      )}

      {type === 'gallery' && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Judul Foto</label>
            <input 
              required 
              value={formData.metadata.title || ''} 
              onChange={(e) => handleMetaChange('title', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">URL Gambar</label>
            <input 
              required 
              value={formData.metadata.imageUrl || ''} 
              onChange={(e) => handleMetaChange('imageUrl', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </>
      )}

      {type === 'dosen' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Nama Dosen</label>
              <input 
                required 
                value={formData.metadata.nama || ''} 
                onChange={(e) => handleMetaChange('nama', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">NIDN</label>
              <input 
                required 
                value={formData.metadata.nidn || ''} 
                onChange={(e) => handleMetaChange('nidn', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Jabatan</label>
            <input 
              required 
              value={formData.metadata.jabatan || ''} 
              onChange={(e) => handleMetaChange('jabatan', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Pendidikan</label>
            <input 
              required 
              value={formData.metadata.pendidikan || ''} 
              onChange={(e) => handleMetaChange('pendidikan', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">URL Foto</label>
            <input 
              required 
              value={formData.metadata.fotoUrl || ''} 
              onChange={(e) => handleMetaChange('fotoUrl', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </>
      )}

      {type === 'stats' && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Label Statistik (Contoh: Mahasiswa Aktif)</label>
            <input 
              required 
              value={formData.metadata.label || ''} 
              onChange={(e) => handleMetaChange('label', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Nilai (Contoh: 500+)</label>
            <input 
              required 
              value={formData.metadata.value || ''} 
              onChange={(e) => handleMetaChange('value', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </>
      )}

      {['profile', 'visimisi', 'visi_keilmuan', 'profil_lulusan', 'akreditasi_sk', 'akreditasi_sertifikat'].includes(type) && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="block text-sm font-bold text-slate-700">
              Konten Teks ({type})
              <span className="ml-2 text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase">Markdown Supported</span>
            </label>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => {
                  const url = prompt("Masukkan URL Gambar:");
                  if (!url) return;
                  const alt = prompt("Masukkan Keterangan Gambar (Opsional):") || "Gambar";
                  const imgMd = `\n![${alt}](${url})\n`;
                  setFormData({ ...formData, content: formData.content + imgMd });
                }}
                className="text-[10px] font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 transition-all flex items-center gap-1"
              >
                <ImageIcon size={12} /> Sisipkan Gambar
              </button>
              <button 
                type="button"
                onClick={() => {
                  const input = prompt("Tempel data dari Excel/Word di sini:");
                  if (!input) return;
                  
                  const text = input.trim();
                  let rows: string[][] = [];

                  // Smart parsing for the user's specific format
                  if (text.match(/\d\s+[A-Z]/)) {
                    const parts = text.split(/(\d+)\s+(?=[A-Z])/);
                    if (parts.length > 1) {
                      const headerLine = parts[0].trim();
                      const headerCells = headerLine.split(/\s{2,}|(?<=No)\s+|(?<=Lulusan)\s+|(?<=Profil)\s+/);
                      rows.push(headerCells.filter(c => c.length > 0));
                      
                      for (let i = 1; i < parts.length; i += 2) {
                        const num = parts[i];
                        const content = parts[i+1] || '';
                        let splitIdx = content.indexOf('  ');
                        if (splitIdx === -1) {
                          const match = content.match(/[a-z]\s+[A-Z]/);
                          if (match) splitIdx = match.index || -1;
                        }
                        
                        if (splitIdx !== -1) {
                          rows.push([num, content.substring(0, splitIdx + 1).trim(), content.substring(splitIdx + 1).trim()]);
                        } else {
                          rows.push([num, content.trim(), '']);
                        }
                      }
                    }
                  }

                  if (rows.length === 0) {
                    const lines = text.split(/\r?\n/);
                    let separator = '\t';
                    if (!text.includes('\t')) {
                      if (text.includes(';')) separator = ';';
                      else if (text.includes(',')) separator = ',';
                      else separator = '  ';
                    }
                    rows = lines.map(line => line.split(separator).map(cell => cell.trim().replace(/\|/g, '\\|')));
                  }

                  const colCount = Math.max(...rows.map(r => r.length));
                  let mdTable = '\n\n';
                  mdTable += '| ' + rows[0].join(' | ') + ' |\n';
                  mdTable += '| ' + Array(colCount).fill('---').join(' | ') + ' |\n';
                  for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    const paddedRow = [...row, ...Array(Math.max(0, colCount - row.length)).fill('')];
                    mdTable += '| ' + paddedRow.join(' | ') + ' |\n';
                  }
                  mdTable += '\n';
                  
                  setFormData({ ...formData, content: formData.content + mdTable });
                  alert("Tabel berhasil dikonversi!");
                }}
                className="text-[10px] font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 transition-all flex items-center gap-1"
              >
                <Plus size={12} /> Import Tabel (Manual)
              </button>
            </div>
          </div>
          <textarea 
            required 
            value={formData.content} 
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            onPaste={(e) => {
              const pastedData = e.clipboardData.getData('text');
              // Check if it looks like a table (multiple lines or has tabs or specific patterns)
              if (pastedData.includes('\t') || pastedData.includes('\n') || pastedData.match(/\d\s+[A-Z]/)) {
                if (confirm("Terdeteksi data tabel. Konversi ke tabel Markdown?")) {
                  e.preventDefault();
                  const text = pastedData.trim();
                  let rows: string[][] = [];

                  // Smart parsing for the user's specific format
                  if (text.match(/\d\s+[A-Z]/)) {
                    const parts = text.split(/(\d+)\s+(?=[A-Z])/);
                    if (parts.length > 1) {
                      const headerLine = parts[0].trim();
                      const headerCells = headerLine.split(/\s{2,}|(?<=No)\s+|(?<=Lulusan)\s+|(?<=Profil)\s+/);
                      rows.push(headerCells.filter(c => c.length > 0));
                      
                      for (let i = 1; i < parts.length; i += 2) {
                        const num = parts[i];
                        const content = parts[i+1] || '';
                        // Heuristic to split title and description: look for first period or multiple spaces
                        let splitIdx = content.indexOf('  ');
                        if (splitIdx === -1) {
                          const match = content.match(/[a-z]\s+[A-Z]/);
                          if (match) splitIdx = match.index || -1;
                        }
                        
                        if (splitIdx !== -1) {
                          rows.push([num, content.substring(0, splitIdx + 1).trim(), content.substring(splitIdx + 1).trim()]);
                        } else {
                          rows.push([num, content.trim(), '']);
                        }
                      }
                    }
                  }

                  if (rows.length === 0) {
                    const lines = text.split(/\r?\n/);
                    let separator = '\t';
                    if (!text.includes('\t')) {
                      if (text.includes(';')) separator = ';';
                      else if (text.includes(',')) separator = ',';
                      else separator = '  '; // Try double space
                    }
                    rows = lines.map(line => line.split(separator).map(cell => cell.trim().replace(/\|/g, '\\|')));
                  }

                  const colCount = Math.max(...rows.map(r => r.length));
                  let mdTable = '\n\n';
                  mdTable += '| ' + rows[0].join(' | ') + ' |\n';
                  mdTable += '| ' + Array(colCount).fill('---').join(' | ') + ' |\n';
                  for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    const paddedRow = [...row, ...Array(Math.max(0, colCount - row.length)).fill('')];
                    mdTable += '| ' + paddedRow.join(' | ') + ' |\n';
                  }
                  mdTable += '\n';
                  
                  const start = e.currentTarget.selectionStart;
                  const end = e.currentTarget.selectionEnd;
                  const newValue = formData.content.substring(0, start) + mdTable + formData.content.substring(end);
                  setFormData({ ...formData, content: newValue });
                }
              }
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none h-60 font-mono text-sm"
            placeholder={type === 'profil_lulusan' 
              ? "| No | Profil | Deskripsi |\n|---|---|---|\n| 1 | Guru Kelas | Deskripsi... |"
              : "Gunakan format Markdown (contoh: * miring, **tebal**, - list)"
            }
          />
          <p className="text-[10px] text-slate-400 italic">
            * Tips: Anda bisa langsung Paste (Ctrl+V) data dari Excel ke dalam kotak di atas.
          </p>
        </div>
      )}

      {type === 'kaprodi' && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Nama Kaprodi</label>
            <input 
              required 
              value={formData.metadata.nama || ''} 
              onChange={(e) => handleMetaChange('nama', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Jabatan</label>
            <input 
              required 
              value={formData.metadata.jabatan || ''} 
              onChange={(e) => handleMetaChange('jabatan', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Sambutan</label>
            <textarea 
              required 
              value={formData.metadata.sambutan || ''} 
              onChange={(e) => handleMetaChange('sambutan', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none h-40"
              placeholder="Gunakan Enter untuk membuat paragraf baru..."
            />
            <p className="text-[10px] text-slate-400 mt-1 italic">* Gunakan Enter untuk memisahkan Assalamu'alaikum, isi sambutan, dan penutup.</p>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">URL Foto</label>
            <input 
              required 
              value={formData.metadata.fotoUrl || ''} 
              onChange={(e) => handleMetaChange('fotoUrl', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </>
      )}

      <button 
        disabled={loading}
        type="submit"
        className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-light transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
      </button>
    </form>
  );
}
