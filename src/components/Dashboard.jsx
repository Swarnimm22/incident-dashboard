import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  Filter, 
  Search,
  Download,
  Plus,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { getAllData, filterIncidentsByRole } from '../utils/sheetsAPI';
import StatsCard from './StatsCard';
import IncidentTable from './IncidentTable';
import '../styles/Dashboard.css';

const Dashboard = ({ userData, onLogout }) => {
  const [allData, setAllData] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [filteredIncidents, setFilteredIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await getAllData();
    setAllData(data);
    
    const userIncidents = filterIncidentsByRole(data.incidents, userData);
    setIncidents(userIncidents);
    setFilteredIncidents(userIncidents);
    setLoading(false);
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...incidents];

    if (statusFilter) {
      filtered = filtered.filter(inc => inc.Status === statusFilter);
    }

    if (regionFilter) {
      filtered = filtered.filter(inc => inc.Region === regionFilter);
    }

    if (typeFilter) {
      filtered = filtered.filter(inc => inc.Type === typeFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(inc => 
        inc.Description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.ID?.toString().includes(searchQuery)
      );
    }

    setFilteredIncidents(filtered);
  }, [statusFilter, regionFilter, typeFilter, searchQuery, incidents]);

  // Calculate stats
  const stats = {
    total: incidents.length,
    pending: incidents.filter(inc => inc.Status === 'Pending').length,
    reviewed: incidents.filter(inc => inc.Status === 'Reviewed').length,
    resolved: incidents.filter(inc => inc.Status === 'Resolved').length,
    critical: incidents.filter(inc => inc.Priority === 'Critical').length,
  };

  // Export CSV
  const exportCSV = () => {
    const headers = ['ID', 'Date', 'Reporter', 'Region', 'Type', 'Description', 'Status', 'Priority'];
    const csvContent = [
      headers.join(','),
      ...filteredIncidents.map(inc => 
        [inc.ID, inc.Date, inc.Reporter, inc.Region, inc.Type, 
         `"${inc.Description}"`, inc.Status, inc.Priority].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incidents_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <RefreshCw className="spin" size={48} />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <LayoutDashboard size={28} />
          <div>
            <h1>Incident Management</h1>
            <p>Security Operations Dashboard</p>
          </div>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{userData.username}</span>
            <span className="user-role">{userData.role} • {userData.region}</span>
          </div>
          <button className="btn-icon" onClick={onLogout} title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatsCard 
          title="Total Incidents" 
          value={stats.total} 
          icon={<LayoutDashboard size={24} />}
          color="blue"
        />
        <StatsCard 
          title="Pending Review" 
          value={stats.pending} 
          icon={<Clock size={24} />}
          color="orange"
        />
        <StatsCard 
          title="Under Review" 
          value={stats.reviewed} 
          icon={<AlertTriangle size={24} />}
          color="yellow"
        />
        <StatsCard 
          title="Resolved" 
          value={stats.resolved} 
          icon={<CheckCircle size={24} />}
          color="green"
        />
      </div>

      {/* Action Bar */}
      <div className="action-bar">
        <div className="action-left">
          <button className="btn-primary" onClick={loadData}>
            <RefreshCw size={18} />
            Refresh
          </button>
          {userData.role === 'Field' && (
            <button className="btn-primary">
              <Plus size={18} />
              Report Incident
            </button>
          )}
        </div>
        <div className="action-right">
          <button className="btn-secondary" onClick={exportCSV}>
            <Download size={18} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <label>
            <Filter size={16} />
            Status
          </label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {userData.role === 'Admin' && (
          <div className="filter-group">
            <label>
              <Filter size={16} />
              Region
            </label>
            <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)}>
              <option value="">All</option>
              {allData?.config
                ?.find(c => c.Setting === 'Regions')
                ?.Value?.split(',')
                .map(r => <option key={r} value={r.trim()}>{r.trim()}</option>)}
            </select>
          </div>
        )}

        <div className="filter-group">
          <label>
            <Filter size={16} />
            Type
          </label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All</option>
            {allData?.config
              ?.find(c => c.Setting === 'IncidentTypes')
              ?.Value?.split(',')
              .map(t => <option key={t} value={t.trim()}>{t.trim()}</option>)}
          </select>
        </div>

        <div className="search-group">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search incidents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Incidents Table */}
      <IncidentTable 
        incidents={filteredIncidents} 
        userData={userData}
      />
    </div>
  );
};

export default Dashboard;