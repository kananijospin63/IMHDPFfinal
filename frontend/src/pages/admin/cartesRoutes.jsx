// Routes du back-office MHDP.
// Les pages « cartes » sont partagées entre les deux types via une prop `type`.

import CartesListPage from './CartesListPage.jsx';
import CarteFormPage from './CarteFormPage.jsx';
import CarteDetailPage from './CarteDetailPage.jsx';

export function CartesServicePage() {
  return <CartesListPage type="service" />;
}

export function CarteServiceFormPage() {
  return <CarteFormPage type="service" />;
}

export function CarteServiceDetailPage() {
  return <CarteDetailPage type="service" />;
}

export function CartesMembresPage() {
  return <CartesListPage type="membre" />;
}

export function CarteMembreFormPage() {
  return <CarteFormPage type="membre" />;
}

export function CarteMembreDetailPage() {
  return <CarteDetailPage type="membre" />;
}
