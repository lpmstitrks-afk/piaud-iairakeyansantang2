import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
  getDoc
} from 'firebase/firestore';

// Import the Firebase configuration
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

// --- Firestore Operations ---

/**
 * Simpan data pendaftaran mahasiswa baru ke koleksi 'pendaftar'
 */
export const savePendaftaran = async (data: any) => {
  try {
    const docRef = await addDoc(collection(db, 'pendaftar'), {
      ...data,
      timestamp: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving pendaftaran:", error);
    throw error;
  }
};

/**
 * Ambil konten website berdasarkan tipe (profile, visimisi, dll)
 */
export const loadContent = async (type: string) => {
  try {
    const q = query(collection(db, 'web_content'), where('type', '==', type));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
    }
    return null;
  } catch (error) {
    console.error(`Error loading content for ${type}:`, error);
    throw error;
  }
};

/**
 * Tambah konten baru
 */
export const addWebContent = async (data: any) => {
  try {
    const docRef = await addDoc(collection(db, 'web_content'), {
      ...data,
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding content:", error);
    throw error;
  }
};

/**
 * Update konten website
 */
export const updateWebContent = async (id: string, data: any) => {
  try {
    const docRef = doc(db, 'web_content', id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error updating content:", error);
    throw error;
  }
};

/**
 * Hapus konten website
 */
export const deleteWebContent = async (id: string) => {
  try {
    const docRef = doc(db, 'web_content', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting content:", error);
    throw error;
  }
};

export const deletePendaftaran = async (id: string) => {
  try {
    const docRef = doc(db, 'pendaftar', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting pendaftaran:", error);
    throw error;
  }
};

// --- Auth Operations ---

export const loginAdmin = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
};

export const loginWithEmail = async (email: string, password: string) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    console.error("Error during email login:", error);
    throw error;
  }
};

export const logoutAdmin = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error during logout:", error);
    throw error;
  }
};
