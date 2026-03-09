import React from 'react';
import { Edit } from 'lucide-react';
import '../styles/IncidentTable.css';

const IncidentTable = ({ incidents, userData }) => {
  const getPriorityClass = (priority) => {
    const map = {
      'Critical': 'priority-critical',
      'High': 'priority-high',
      'Medium': 'priority-medium',
      'Low': 'priority-low'
    };
    return map[priority] || '';
  };

  const getStatusClass = (status) => {
    const map = {
      'Pending': 'status-pending',
      'Reviewed': 'status-reviewed',
      'Resolved': 'status-resolved'
    };
    return map[status] || '';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (incidents.length === 0) {
    return (
      <div className="empty-state">
        <p>No incidents found</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="incidents-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Date</th>
            <th>Reporter</th>
            <th>Region</th>
            <th>Type</th>
            <th>Description</th>
            <th>Priority</th>
            <th>Status</th>
            {userData.role === 'Admin' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident, index) => (
            <tr key={index}>
              <td className="td-id">#{incident.ID}</td>
              <td>{formatDate(incident.Date)}</td>
              <td>{incident.Reporter}</td>
              <td>{incident.Region}</td>
              <td>{incident.Type}</td>
              <td className="td-description">{incident.Description}</td>
              <td>
                <span className={`priority-badge ${getPriorityClass(incident.Priority)}`}>
                  {incident.Priority}
                </span>
              </td>
              <td>
                <span className={`status-badge ${getStatusClass(incident.Status)}`}>
                  {incident.Status}
                </span>
              </td>
              {userData.role === 'Admin' && (
                <td>
                  <button className="btn-edit" title="Edit incident">
                    <Edit size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default IncidentTable;