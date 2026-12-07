// Apercu de la carte de membre MHDP ASBL : les deux faces, recto et verso.
//
// Ce visuel sert de gabarit : les champs sont vides et seront remplis a
// l'impression pour chaque membre. La page est reservee a l'administration.
import { useState } from 'react';
import MemberCardDesign from '../../components/admin/MemberCardDesign.jsx';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';

export default function MemberCardDesignPage() {
  const [printing, setPrinting] = useState(false);

  return (
    <>
      <AdminPageHeader
        eyebrow="Identité visuelle"
        title="Carte de membre MHDP ASBL"
        description="Les deux faces de la carte de membre : recto (identification) et verso (conditions d'utilisation, QR Code, sceau et coordonnées). Les champs restent vides pour la personnalisation."
        actions={
          <button
            type="button"
            className="btn btn-mhdp-primary"
            onClick={() => {
              setPrinting(true);
              window.print();
              setPrinting(false);
            }}
          >
            <i className="bi bi-printer me-2" aria-hidden="true" />
            Imprimer les deux faces
          </button>
        }
      />

      <div className="p-3 p-lg-4 bg-white rounded-3 border">
        <MemberCardDesign />
      </div>
    </>
  );
}
