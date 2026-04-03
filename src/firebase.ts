import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCam7VD3WShS1CpnEiHXwpABL-GOk_FsDs",
  authDomain: "ai-studio-applet-webapp-b813e.firebaseapp.com",
  projectId: "ai-studio-applet-webapp-b813e",
  storageBucket: "ai-studio-applet-webapp-b813e.firebasestorage.app",
  messagingSenderId: "493426672144",
  appId: "1:493426672144:web:5d9867339270da77d08095"
};

const isConfigValid = true;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { auth, db, googleProvider, isConfigValid };

// Test connection as required by instructions
async function testConnection() {
  if (!isConfigValid) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}
testConnection();
