// Liste des cartes (de service ou de membres) avec filtre par statut et recherche par titulaire.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useAdminList from '../../hooks/useAdminList.js';
import {
  deleteCard,
  listAgents,
  listCards,
  listMembres,
  regenerateCardQr,
  revokeCard,
} from '../../services/adminService.js';
import { resolveAssetUrl } from '../../services/api.js';
import { CARD_STATUS_OPTIONS } from '../../utils/constants.js';
import { formatDate, initials } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminToolbar from '../../components/admin/AdminToolbar.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';

const CARD_META = {
  service: {
    eyebrow: 'Cartes',
    title: 'Cartes de service',
    description: 'Cartes professionnelles des agents, numérotées CS-AAAA-NNNN et vérifiables par QR Code.',
    newLabel: 'Émettre une carte',
    newPath: '/admin/cartes-service/nouvelle',
    detailPath: (id) => `/admin/cartes-service/${id}`,
    ownerKey: 'agentId',
    ownerLabel: 'Agent',
    loadOwners: listAgents,
    personPath: '/admin/agents',
  },
  membre: {
    eyebrow: 'Cartes',
    title: 'Cartes des membres',
    description: 'Cartes des membres, numérotées CM-AAAA-NNNN et vérifiables par QR Code.',
    newLabel: 'Émettre une carte',
    newPath: '/admin/cartes-membres/nouvelle',
    detailPath: (id) => `/admin/cartes-membres/${id}`,
    ownerKey: 'membreId',
    ownerLabel: 'Membre',
    loadOwners: listMembres,
    personPath: '/admin/membres',
  },
};

/** Construit le chargeur mémoïsé d'un type de carte. */
function useCardList(type) {
  return useMemo(() => (params) => listCards(type, params), [type]);
}

export default function CartesListPage({ type }) {
  const meta = CARD_META[type];
  const [searchParams] = useSearchParams();
  const loader = useCardList(type);

  // Le propriétaire peut être filtré via l'URL (?agent=12 / ?membre=12) depuis les fiches.
  const ownerFilterId = searchParams.get(type === 'membre' ? 'membre' : 'agent') || '';
  const [owners, setOwners] = useState([]);

  // Le filtre par titulaire est appliqué côté serveur : pagination et total restent exacts.
  const list = useAdminList(loader, {
    recherche: '',
    statut: '',
    titulaireId: ownerFilterId,
  });
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toRevoke, setToRevoke] = useState(null);
  const [motif, setMotif] = useState('');
  const [revoking, setRevoking] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    meta
      .loadOwners({ limit: 100 })
      .then(({ data }) => {
        if (active) setOwners(data || []);
      })
      .catch(() => {
        if (active) setOwners([]);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const ownerLabel = ownerFilterId
    ? owners.find((owner) => String(owner.id) === String(ownerFilterId))
    : null;

  const handleRegenerateQr = async (card) => {
    setBusyId(card.id);
    setFeedback(null);

    try {
      await regenerateCardQr(type, card.id);
      setFeedback({ tone: 'success', message: `QR Code de ${card.numeroCarte} régénéré.` });
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async () => {
    if (!toRevoke) return;
    setRevoking(true);

    try {
      await revokeCard(type, toRevoke.id, motif.trim());
      setFeedback({ tone: 'success', message: `La carte ${toRevoke.numeroCarte} a été révoquée.` });
      setToRevoke(null);
      setMotif('');
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setRevoking(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);

    try {
      await deleteCard(type, toDelete.id);
      setFeedback({ tone: 'success', message: `La carte ${toDelete.numeroCarte} a été supprimée.` });
      setToDelete(null);
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'numeroCarte',
      header: 'Carte',
      render: (row) => (
        <span className="min-w-0">
          <span className="admin-table-title">{row.numeroCarte}</span>
          <span className="admin-table-meta">
            Émise le {formatDate(row.dateEmission) || '—'}
          </span>
        </span>
      ),
    },
    {
      key: 'titulaire',
      header: 'Titulaire',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <span className="admin-avatar-sm" aria-hidden="true">
            {row.titulaire?.photo ? (
              <img src={resolveAssetUrl(row.titulaire.photo)} alt="" />
            ) : (
              initials(row.titulaire?.nom, row.titulaire?.prenom)
            )}
          </span>
          <span className="min-w-0">
            <span className="admin-table-title">
              {row.titulaire ? `${row.titulaire.prenom} ${row.titulaire.nom}` : '—'}
            </span>
            <span className="admin-table-meta">
              {row.titulaire?.matricule || '—'}
              {row.titulaire?.fonction ? ` · ${row.titulaire.fonction}` : ''}
            </span>
          </span>
        </div>
      ),
    },
    {
      key: 'statut',
      header: 'Statut',
      width: '120px',
      render: (row) => <StatusBadge status={row.statutEffectif} />,
    },
    {
      key: 'dateExpiration',
      header: 'Expiration',
      width: '150px',
      render: (row) => (
        <span className="small">
          {row.dateExpiration ? formatDate(row.dateExpiration) : <span className="text-mhdp-muted">—</span>}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '200px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <Link
            to={meta.detailPath(row.id)}
            className="admin-icon-btn"
            title="Ouvrir la carte"
            aria-label="Ouvrir la carte"
          >
            <i className="bi bi-qr-code" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="admin-icon-btn"
            title="Régénérer le QR Code"
            aria-label="Régénérer le QR Code"
            disabled={busyId === row.id}
            onClick={() => handleRegenerateQr(row)}
          >
            <i className="bi bi-arrow-repeat" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn is-danger"
            title="Révoquer"
            aria-label="Révoquer la carte"
            disabled={row.statut === 'revoquee'}
            onClick={() => {
              setToRevoke(row);
              setMotif('');
            }}
          >
            <i className="bi bi-slash-circle" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="admin-icon-btn is-danger"
            title="Supprimer"
            aria-label="Supprimer la carte"
            onClick={() => setToDelete(row)}
          >
            <i className="bi bi-trash" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow={meta.eyebrow}
        title={meta.title}
        description={meta.description}
        actions={
          <Link to={meta.newPath} className="btn btn-mhdp-primary">
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            {meta.newLabel}
          </Link>
        }
      />

      {feedback && (
        <AdminAlert tone={feedback.tone} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AdminAlert>
      )}

      {ownerFilterId && (
        <AdminAlert tone="info">
          Filtre actif sur {meta.ownerLabel.toLowerCase()} :{' '}
          <strong>
            {ownerLabel ? `${ownerLabel.prenom} ${ownerLabel.nom}` : `#${ownerFilterId}`}
          </strong>
          . <Link to={type === 'membre' ? '/admin/cartes-membres' : '/admin/cartes-service'}>Afficher toutes les cartes</Link>
        </AdminAlert>
      )}

      <AdminToolbar
        onSearch={(value) => list.setFilters({ recherche: value })}
        searchValue={list.params.recherche}
        searchPlaceholder="Rechercher un numéro de carte ou un titulaire…"
        searchLabel="Rechercher une carte"
      >
        <select
          className="form-select"
          aria-label="Filtrer par statut"
          value={list.params.statut}
          onChange={(event) => list.setFilters({ statut: event.target.value })}
        >
          <option value="">Tous les statuts</option>
          {CARD_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </AdminToolbar>

      {list.error ? (
        <AdminAlert tone="danger" title="Chargement impossible">
          {list.error}
        </AdminAlert>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={list.rows}
            loading={list.loading}
            caption={`Liste des ${meta.title.toLowerCase()}`}
            emptyMessage={
              ownerFilterId
                ? `Aucune carte pour ce ${meta.ownerLabel.toLowerCase()}.`
                : 'Aucune carte ne correspond à votre recherche.'
            }
          />
          <AdminPagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onChange={list.setPage}
            itemLabel="carte"
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toRevoke)}
        title="Révoquer cette carte ?"
        message={
          toRevoke
            ? `La carte ${toRevoke.numeroCarte} ne sera plus valide lors des vérifications. L’opération est journalisée dans l’historique.`
            : ''
        }
        confirmLabel="Révoquer"
        tone="warning"
        busy={revoking}
        onConfirm={handleRevoke}
        onCancel={() => {
          setToRevoke(null);
          setMotif('');
        }}
      >
        <div className="mt-3">
          <label className="form-label small" htmlFor="motif-revocation">
            Motif de révocation (facultatif)
          </label>
          <textarea
            id="motif-revocation"
            className="form-control"
            rows={3}
            maxLength={1000}
            value={motif}
            onChange={(event) => setMotif(event.target.value)}
            placeholder="Ex. départ de l’agent, perte de la carte…"
          />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cette carte ?"
        message={
          toDelete
            ? `La carte ${toDelete.numeroCarte} et son historique seront définitivement supprimés. Préférez la révocation pour conserver la traçabilité.`
            : ''
        }
        confirmLabel="Supprimer"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
