// Graphiques du tableau de bord, construits en SVG/CSS sans librairie.
// Toutes les valeurs proviennent des statistiques deja chargees par le
// tableau de bord : aucun appel reseau supplementaire.
import { ACTION_LABELS } from '../../utils/dashboard.js';

const COLOR_ACTIVE = '#1d6f42';
const COLOR_GOLD = 'var(--mhdp-gold)';
const COLOR_RED = '#c0504d';
const COLOR_BLUE = 'var(--mhdp-blue)';

/**
 * Anneau de repartition.
 * `segments` : [{ label, value, color }]. Le total sert de libelle central.
 */
function DonutChart({ title, segments, centerLabel }) {
  const total = segments.reduce((sum, item) => sum + item.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let consumed = 0;

  return (
    <section className="card-mhdp p-4 h-100 admin-chart-card">
      <h2 className="h6 text-uppercase text-mhdp-muted mb-3">{title}</h2>
      <div className="admin-chart-donut-wrap">
        <svg
          viewBox="0 0 140 140"
          className="admin-chart-donut"
          role="img"
          aria-label={`${title} : ${segments
            .map((item) => `${item.label} ${item.value}`)
            .join(', ')}`}
        >
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="var(--mhdp-border)"
            strokeWidth="14"
          />
          {total > 0 &&
            segments.map((item) => {
              if (item.value <= 0) return null;
              const length = (item.value / total) * circumference;
              const dash = `${length} ${circumference - length}`;
              const offset = -consumed;
              consumed += length;
              return (
                <circle
                  key={item.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="14"
                  strokeDasharray={dash}
                  strokeDashoffset={offset}
                  transform="rotate(-90 70 70)"
                />
              );
            })}
          <text x="70" y="68" textAnchor="middle" className="admin-chart-donut-value">
            {total}
          </text>
          <text x="70" y="87" textAnchor="middle" className="admin-chart-donut-caption">
            {centerLabel}
          </text>
        </svg>

        <ul className="admin-chart-legend">
          {segments.map((item) => (
            <li key={item.label}>
              <span className="admin-chart-dot" style={{ background: item.color }} />
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Barres empilees : une ligne par groupe, comparant trois statuts. */
function StatusBars({ title, rows }) {
  const statuses = [
    { key: 'actives', label: 'Actives', color: COLOR_ACTIVE },
    { key: 'expirees', label: 'Expirées', color: COLOR_GOLD },
    { key: 'revoquees', label: 'Révoquées', color: COLOR_RED },
  ];

  return (
    <section className="card-mhdp p-4 h-100 admin-chart-card">
      <h2 className="h6 text-uppercase text-mhdp-muted mb-3">{title}</h2>
      <div className="admin-chart-bars">
        {rows.map((row) => {
          const total = statuses.reduce((sum, s) => sum + (row[s.key] || 0), 0);
          return (
            <div className="admin-chart-bar-row" key={row.label}>
              <div className="admin-chart-bar-head">
                <span>{row.label}</span>
                <strong>{total}</strong>
              </div>
              <div
                className="admin-chart-bar-track"
                role="img"
                aria-label={statuses
                  .map((s) => `${s.label} ${row[s.key] || 0}`)
                  .join(', ')}
              >
                {statuses.map((status) => {
                  const value = row[status.key] || 0;
                  if (!value || !total) return null;
                  return (
                    <span
                      key={status.key}
                      className="admin-chart-bar-segment"
                      style={{
                        width: `${(value / total) * 100}%`,
                        background: status.color,
                      }}
                      title={`${status.label} : ${value}`}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}

        <ul className="admin-chart-legend admin-chart-legend--inline">
          {statuses.map((status) => (
            <li key={status.key}>
              <span className="admin-chart-dot" style={{ background: status.color }} />
              <span>{status.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Petit graphique en barres verticales : operations recentes par type. */
function ActivityChart({ activities }) {
  const counts = activities.reduce((acc, entry) => {
    const key = ACTION_LABELS[entry.action] || entry.action;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const items = Object.entries(counts).slice(0, 6);
  const max = Math.max(1, ...items.map(([, value]) => value));

  return (
    <section className="card-mhdp p-4 h-100 admin-chart-card">
      <h2 className="h6 text-uppercase text-mhdp-muted mb-3">
        Activité récente par type
      </h2>
      {items.length === 0 ? (
        <p className="small text-mhdp-muted mb-0">Aucune opération enregistrée.</p>
      ) : (
        <div className="admin-chart-columns" role="img" aria-label={items
          .map(([label, value]) => `${label} ${value}`)
          .join(', ')}>
          {items.map(([label, value]) => (
            <div className="admin-chart-column" key={label}>
              <span className="admin-chart-column-value">{value}</span>
              <span
                className="admin-chart-column-bar"
                style={{ height: `${(value / max) * 100}%`, background: COLOR_BLUE }}
              />
              <span className="admin-chart-column-label" title={label}>
                {label}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function DashboardCharts({ stats }) {
  if (!stats) return null;

  const publications = stats.publications || {};
  const cartesService = stats.cartesService || {};
  const cartesMembres = stats.cartesMembres || {};

  return (
    <>
      <div className="row g-3 g-lg-4 mb-4">
        <div className="col-12 col-lg-6">
          <DonutChart
            title="Publications"
            centerLabel="au total"
            segments={[
              { label: 'Publiées', value: publications.publiees || 0, color: COLOR_ACTIVE },
              { label: 'Brouillons', value: publications.brouillons || 0, color: COLOR_GOLD },
            ]}
          />
        </div>
        <div className="col-12 col-lg-6">
          <StatusBars
            title="État des cartes"
            rows={[
              { label: 'Cartes de service', ...cartesService },
              { label: 'Cartes des membres', ...cartesMembres },
            ]}
          />
        </div>
      </div>

      <div className="row g-3 g-lg-4 mb-4">
        <div className="col-12">
          <ActivityChart activities={stats.activites || []} />
        </div>
      </div>
    </>
  );
}
