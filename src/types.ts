export interface Pendaftar {
  id?: string;
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
  asalSekolah: string;
  programStudi: string;
  timestamp: any;
}

export interface WebContent {
  id?: string;
  type: 'profile' | 'visimisi' | 'dosen' | 'berita' | 'hero' | 'gallery' | 'kurikulum' | 'kaprodi' | 'profil_lulusan' | 'visi_keilmuan' | 'stats' | 'akreditasi_sk' | 'akreditasi_sertifikat';
  title?: string;
  metadata?: any;
  content: string | any[] | any;
  updatedAt: any;
}

export interface HeroContent {
  id?: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  pmbText?: string;
  pmbLink?: string;
  isActive: boolean;
}

export interface GalleryItem {
  id?: string;
  imageUrl: string;
  caption: string;
  timestamp: any;
}

export interface MataKuliah {
  id?: string;
  kode: string;
  nama: string;
  sks: number;
  semester: number;
  rps: string; // Markdown or long text
  rpsLink?: string;
}

export interface KaprodiInfo {
  nama: string;
  jabatan: string;
  sambutan: string;
  fotoUrl: string;
}

export interface Dosen {
  id: string;
  nama: string;
  nidn: string;
  jabatan: string;
  pendidikan: string;
  fotoUrl?: string;
}
