import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IconBarChart,
  IconRefresh,
  IconCheckCircle,
  IconClock,
  IconAlertCircle,
  IconDroplet,
  IconTruck,
  IconTrash,
  IconZap,
  IconSun,
  IconSearch,
  IconMapPin
} from './Icons.jsx';
import { fetchAnalytics, fetchComplaints } from '../services/api.js';
import {
  formatCategory,
  formatField
} from '../utils/formatters.js';

export function Dashboard({ onSelectComplaintForTrack }) {
  const { t } = useLanguage();

  const [analytics, setAnalytics] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        fetchAnalytics(),
        fetchComplaints({
          category: categoryFilter,
          status: statusFilter,
          search: searchTerm,
          limit: 30
        })
      ]);
      setAnalytics(statsRes.stats);
      setComplaints(listRes.complaints || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [categoryFilter, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'water_supply': return <IconDroplet size={18} className="text-teal" />;
      case 'road_damage': return <IconTruck size={18} className="text-amber" />;
      case 'waste_management': return <IconTrash size={18} className="text-emerald" />;
      case 'electricity': return <IconZap size={18} className="text-yellow" />;
      case 'drainage_sanitation': return <IconAlertCircle size={18} className="text-blue" />;
      case 'street_lighting': return <IconSun size={18} className="text-orange" />;
      default: return <IconDroplet size={18} className="text-teal" />;
    }
  };

  const categories = [
    { id: 'water_supply', label: t('categories.water_supply') },
    { id: 'road_damage', label: t('categories.road_damage') },
    { id: 'waste_management', label: t('categories.waste_management') },
    { id: 'electricity', label: t('categories.electricity') },
    { id: 'drainage_sanitation', label: t('categories.drainage_sanitation') },
    { id: 'street_lighting', label: t('categories.street_lighting') }
  ];

  return (
    <div className="dashboard-container" role="region" aria-labelledby="dash-heading">
      <div className="dashboard-header flex-between flex-wrap gap-3">
        <div>
          <h2 id="dash-heading" className="dashboard-title">
            {t('dashboardTitle')}
          </h2>
          <p className="dashboard-subtitle">
            {t('dashSubtitle')}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={loadData}
          disabled={loading}
          aria-label={t('refresh')}
        >
          <IconRefresh size={16} />
          <span>{t('refresh')}</span>
        </button>
      </div>

      {/* High Level Metric Cards */}
      <div className="metric-cards-grid">
        <div className="metric-card card-total">
          <span className="metric-caption">{t('totalComplaints')}</span>
          <h3 className="metric-value">{analytics ? analytics.total : '--'}</h3>
          <span className="metric-sub">{t('dashTotalSub')}</span>
        </div>

        <div className="metric-card card-resolved">
          <span className="metric-caption">{t('resolvedComplaints')}</span>
          <h3 className="metric-value">
            {analytics ? analytics.byStatus['Resolved'] || 0 : '--'}
          </h3>
          <span className="metric-sub">
            {analytics && analytics.total > 0
              ? `${Math.round(((analytics.byStatus['Resolved'] || 0) / analytics.total) * 100)}% ${t('dashResolvedSub')}`
              : '0%'}
          </span>
        </div>

        <div className="metric-card card-inprogress">
          <span className="metric-caption">{t('inProgressComplaints')}</span>
          <h3 className="metric-value">
            {analytics ? analytics.byStatus['In Progress'] || 0 : '--'}
          </h3>
          <span className="metric-sub">{t('dashInProgressSub')}</span>
        </div>

        <div className="metric-card card-pending">
          <span className="metric-caption">{t('pendingComplaints')}</span>
          <h3 className="metric-value">
            {analytics ? (analytics.byStatus['Submitted'] || 0) + (analytics.byStatus['Under Review'] || 0) : '--'}
          </h3>
          <span className="metric-sub">{t('dashPendingSub')}</span>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="analytics-charts-grid">
        {/* Category Breakdown Bar */}
        <div className="chart-box">
          <h3 className="chart-title">{t('categoryBreakdown')}</h3>
          <div className="category-bars-list">
            {categories.map((cat) => {
              const count = analytics && analytics.byCategory[cat.id] ? analytics.byCategory[cat.id] : 0;
              const total = analytics && analytics.total > 0 ? analytics.total : 1;
              const pct = Math.round((count / total) * 100);

              return (
                <div key={cat.id} className="cat-bar-item">
                  <div className="cat-bar-header flex-between">
                    <span className="cat-bar-name flex-align-center gap-1">
                      {getCategoryIcon(cat.id)} {cat.label}
                    </span>
                    <span className="cat-bar-count">{count} ({pct}%)</span>
                  </div>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="chart-box">
          <h3 className="chart-title">{t('statusDistribution')}</h3>
          <div className="status-chips-breakdown">
            {['Submitted', 'Under Review', 'In Progress', 'Resolved'].map((st) => {
              const count = analytics && analytics.byStatus[st] ? analytics.byStatus[st] : 0;
              return (
                <div key={st} className="status-stat-card">
                  <span className={`status-badge status-${st.toLowerCase().replace(/\s+/g, '-')}`}>
                    {t(`statuses.${st}`)}
                  </span>
                  <span className="status-count-number">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="language-stat-box mt-4">
            <span className="lang-stat-title">{t('dashLangStatsTitle')}</span>
            <div className="lang-pills-row">
              <span className="lang-pill">
                {t('telugu')}: <strong>{analytics ? analytics.byLanguage.te || 0 : 0}</strong>
              </span>
              <span className="lang-pill">
                {t('hindi')}: <strong>{analytics ? analytics.byLanguage.hi || 0 : 0}</strong>
              </span>
              <span className="lang-pill">
                {t('english')}: <strong>{analytics ? analytics.byLanguage.en || 0 : 0}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Complaints Table Registry */}
      <div className="complaints-registry-box mt-6">
        <div className="registry-header flex-between flex-wrap gap-3">
          <h3 className="registry-title">{t('recentComplaints')}</h3>

          {/* Filters */}
          <div className="registry-filters flex-wrap gap-2">
            <form onSubmit={handleSearchSubmit} className="table-search-form">
              <input
                type="text"
                className="form-input table-search-input"
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm" aria-label={t('search')}>
                <IconSearch size={16} />
              </button>
            </form>

            <select
              className="form-select form-select-sm"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">{t('all')} {t('extractedCategory')}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">{t('all')} {t('statusDistribution')}</option>
              <option value="Submitted">{t('statuses.Submitted')}</option>
              <option value="Under Review">{t('statuses.Under Review')}</option>
              <option value="In Progress">{t('statuses.In Progress')}</option>
              <option value="Resolved">{t('statuses.Resolved')}</option>
            </select>
          </div>
        </div>

        {/* Complaints Table */}
        <div className="table-responsive">
          <table className="complaints-table">
            <thead>
              <tr>
                <th>{t('tableId')}</th>
                <th>{t('tableCategory')}</th>
                <th>{t('tableLocation')}</th>
                <th>{t('tableDuration')}</th>
                <th>{t('tableStatus')}</th>
                <th>{t('tableDate')}</th>
                <th>{t('tableAction')}</th>
              </tr>
            </thead>
            <tbody>
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-muted">
                    {t('noComplaintsFound')}
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c.id} className="complaint-row">
                    <td>
                      <span className="table-id">{c.id}</span>
                    </td>
                    <td>
                      <span className="flex-align-center gap-1 font-semibold">
                        {getCategoryIcon(c.category)}
                        {formatCategory(c.category, c.categoryLabel, t)}
                      </span>
                    </td>
                    <td>
                      <span className="table-loc">{formatField(c.location, t)}</span>
                    </td>
                    <td>{formatField(c.duration, t)}</td>
                    <td>
                      <span className={`status-badge status-${c.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {t(`statuses.${c.status}`) || c.status}
                      </span>
                    </td>
                    <td className="text-muted text-sm">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-xs"
                        onClick={() => onSelectComplaintForTrack(c.id)}
                      >
                        {t('trackBtn')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
