// Appels API du module d'authentification.
import api from './api.js';

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data;
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data.data;
}

// --- Profil de l'administrateur connecte ---
export async function getProfil() {
  const { data } = await api.get('/admin/profil');
  return data.data;
}

/** Met a jour le profil. `formData` peut contenir nom, email et la photo. */
export async function updateProfil(formData) {
  const { data } = await api.put('/admin/profil', formData);
  return data.data;
}

export async function changeMotDePasse(ancienMotDePasse, nouveauMotDePasse) {
  const { data } = await api.patch('/admin/profil/mot-de-passe', {
    ancienMotDePasse,
    nouveauMotDePasse,
  });
  return data;
}
