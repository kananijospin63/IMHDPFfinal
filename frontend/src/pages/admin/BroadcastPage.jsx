// Diffusion de messages : composez un message et envoyez-le en une seule
// fois aux abonnés de la newsletter, aux membres et/ou aux agents.
//
// Le choix des audiences est explicite : chaque destinataire est résolu au
// moment de l'envoi et consigné (traçabilité complète dans l'historique).
import { useCallback, useEffect, useState } from 'react';
import {
  getBroadcast,
  getBroadcastSettings,
  listBroadcasts,
  sendBroadcast,
} from '../../services/adminService.js';
import { formatDate } from '../../utils/format.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';

const AUDIENCES = [
  {
    value: 'abonnes',
    label: 'Abonnés à la newsletter',
    icon: 'bi-envelope-paper',
    hint: 'Les personnes inscrites depuis le site ou ajoutées manuellement.',
  },
  {
    value: 'membres',
    label: 'Membres',
    icon: 'bi-people',
    hint: 'Les membres actifs de MHDP enregistrés dans la base.',
  },
  {
    value: 'agents',
    label: 'Agents',
    icon: 'bi-person-badge',
    hint: 'Les agents actifs de MHDP enregistrés dans la base.',
  },
];

const EMPTY = { objet: '', message: '' };

export default function BroadcastPage() {
  const [settings, setSettings] = useState(null);
  const [audiences, setAudiences] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [feedback, setFeedback] = useState(null);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyMeta, setHistoryMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);

  const loadSettings = useCallback(async () => {
    try {
      const result = await getBroadcastSettings();
      setSettings(result.data || null);
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  }, []);

  const loadHistory = useCallback(async (targetPage = 1) => {
    try {
      const result = await listBroadcasts({ page: targetPage, limit: 10 });
      setHistory(result.data || []);
      setHistoryMeta(result.meta || null);
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  }, []);

  useEffect(() => {
    loadSettings();
    loadHistory(1);
  }, [loadSettings, loadHistory]);

  const toggleAudience = (value) => {
    setAudiences((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    setSending(true);
    try {
      const result = await sendBroadcast({
        objet: form.objet.trim(),
        message: form.message.trim(),
        audiences,
      });
      const data = result.data || {};
      setFeedback({
        tone: data.configure ? 'success' : 'warning',
        message: data.configure
          ? `Message distribué : ${data.envoyes} destinataire(s) sur ${data.destinataires}.`
          : `Message consigné pour ${data.destinataires} destinataire(s). Aucun serveur SMTP n'est configuré : renseignez SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS et SMTP_FROM dans backend/.env pour activer la distribution réelle.`,
      });
      setForm(EMPTY);
      setAudiences([]);
      loadHistory(1);
      loadSettings();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    } finally {
      setSending(false);
    }
  };

  const openDetail = async (id) => {
    try {
      const result = await getBroadcast(id);
      setDetail(result.data || null);
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const counts = settings?.comptes || {};
  const mailStatus = settings?.messagerie;

  const columns = [
    {
      key: 'objet',
      header: 'Message',
      render: (row) => (
        <span className="min-w-0">
          <span className="admin-table-title">{row.objet}</span>
          <span className="admin-table-meta">
            {(row.audiences || []).join(', ')} · {row.destinatairesTotal} destinataire(s)
          </span>
        </span>
      ),
    },
    {
      key: 'statut',
      header: 'Statut',
      width: '140px',
      render: (row) => <StatusBadge status={row.statut} />,
    },
    {
      key: 'envoyes',
      header: 'Distribués',
      width: '110px',
      render: (row) => (
        <span className="small">
          {row.destinatairesEnvoyes} / {row.destinatairesTotal}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Créé le',
      width: '150px',
      render: (row) => <span className="small">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '90px',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <button
            type="button"
            className="admin-icon-btn"
            title="Voir les destinataires"
            aria-label={`Voir les destinataires du message ${row.objet}`}
            onClick={() => openDetail(row.id)}
          >
            <i className="bi bi-people" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Communication"
        title="Diffusion de messages"
        description="Écrivez un message et envoyez-le en une seule fois aux abonnés, aux membres et aux agents de MHDP. Vous choisissez les audiences concernées."
      />

      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}

      {mailStatus && !mailStatus.configure && (
        <AdminAlert tone="warning">
          Aucun serveur SMTP n'est configuré (variables SMTP_HOST, SMTP_PORT, SMTP_USER,
          SMTP_PASS, SMTP_FROM). Les messages sont conservés dans l'historique et la liste
          des destinataires, mais aucun e-mail ne part tant que la messagerie n'est pas branchée.
        </AdminAlert>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="admin-form-card">
            <div className="admin-form-section">
              <h2>Composer un message</h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="broadcast-objet" className="form-label">
                    Objet <span className="text-danger">*</span>
                  </label>
                  <input
                    id="broadcast-objet"
                    type="text"
                    className="form-control"
                    value={form.objet}
                    onChange={(event) => setForm({ ...form, objet: event.target.value })}
                    placeholder="Ex. Appel à dons — urgence cyclone"
                    maxLength={190}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="broadcast-message" className="form-label">
                    Message <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="broadcast-message"
                    className="form-control"
                    rows={7}
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    placeholder="Votre message…"
                    maxLength={5000}
                    required
                  />
                </div>

                <fieldset className="mb-4">
                  <legend className="form-label mb-2">
                    Destinataires <span className="text-danger">*</span>
                  </legend>
                  <div className="row g-2">
                    {AUDIENCES.map((audience) => {
                      const checked = audiences.includes(audience.value);
                      const count = counts[audience.value];
                      return (
                        <div className="col-12 col-md-4" key={audience.value}>
                          <label
                            className={`admin-check-card${checked ? ' is-checked' : ''}`}
                            htmlFor={`broadcast-audience-${audience.value}`}
                          >
                            <input
                              id={`broadcast-audience-${audience.value}`}
                              type="checkbox"
                              className="form-check-input"
                              checked={checked}
                              onChange={() => toggleAudience(audience.value)}
                            />
                            <span className="admin-check-card-body">
                              <i className={`bi ${audience.icon}`} aria-hidden="true" />
                              <strong>{audience.label}</strong>
                              <small>
                                {typeof count === 'number' ? `${count} personne(s)` : audience.hint}
                              </small>
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="d-flex flex-wrap align-items-center gap-3">
                  <button type="submit" className="btn btn-mhdp-primary" disabled={sending}>
                    <i className="bi bi-send me-2" aria-hidden="true" />
                    {sending ? 'Envoi en cours…' : 'Envoyer le message'}
                  </button>
                  <span className="small text-mhdp-muted">
                    {audiences.length === 0
                      ? 'Choisissez au moins une audience.'
                      : `${audiences.length} audience(s) sélectionnée(s).`}
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="admin-form-card">
            <div className="admin-form-section">
              <h2>Destinataires disponibles</h2>
              <ul className="admin-info-list">
                {AUDIENCES.map((audience) => (
                  <li key={audience.value}>
                    <i className={`bi ${audience.icon}`} aria-hidden="true" />
                    <span>
                      <strong>{audience.label}</strong>
                      <small>{audience.hint}</small>
                    </span>
                    <b>{counts[audience.value] ?? '—'}</b>
                  </li>
                ))}
              </ul>

              {mailStatus && (
                <p className="small text-mhdp-muted mb-0 mt-3">
                  Messagerie : <strong>{mailStatus.mode}</strong>
                  {mailStatus.hote ? ` (${mailStatus.hote}:${mailStatus.port})` : ''}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="admin-form-card mt-4">
        <div className="admin-form-section">
          <h2>Historique des diffusions</h2>
          <DataTable
            columns={columns}
            rows={history}
            loading={false}
            emptyMessage="Aucune diffusion envoyée pour le moment."
            caption="Historique des messages de diffusion"
          />
          <AdminPagination
            page={page}
            totalPages={historyMeta?.totalPages || 1}
            total={historyMeta?.total || history.length}
            itemLabel="diffusion"
            onChange={(next) => {
              setPage(next);
              loadHistory(next);
            }}
          />
        </div>
      </div>

      {detail && (
        <div
          className="admin-dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Détail de la diffusion"
          onClick={() => setDetail(null)}
        >
          <div className="admin-dialog is-wide" onClick={(event) => event.stopPropagation()}>
            <div className="admin-dialog-header">
              <h3 className="mb-0">{detail.broadcast.objet}</h3>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setDetail(null)}
                aria-label="Fermer"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
            <div className="admin-dialog-body is-stacked">
              <p className="small text-mhdp-muted">
                {detail.broadcast.destinatairesEnvoyes} envoyé(s) sur{' '}
                {detail.broadcast.destinatairesTotal} destinataire(s) ·{' '}
                {detail.broadcast.destinatairesEchoues} échec(s)
              </p>
              <div className="table-responsive">
                <table className="table admin-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Destinataire</th>
                      <th>Email</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(detail.recipients || []).map((recipient) => (
                      <tr key={recipient.id}>
                        <td>{recipient.type}</td>
                        <td>{recipient.nom || '—'}</td>
                        <td>{recipient.email || '—'}</td>
                        <td>
                          <StatusBadge status={recipient.statut} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
