// Point d'entree de l'application React.
import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
// Polices auto-hebergees : pas de requete vers Google Fonts, donc pas de
// feuille de style distante bloquant le premier rendu.
import './assets/fonts/fonts.css';
import './styles/main.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
