import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  DollarSign,
  Building2,
  X,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  Briefcase,
  Award,
  Wallet
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/employees';

const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product Management',
  'Marketing',
  'HR',
  'Finance',
  'Sales'
];

const STATUS_OPTIONS = ['Active', 'On Leave', 'Suspended'];

export default function App() {
  // State variables
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    salary: '',
    status: 'Active'
  });
  const [formErrors, setFormErrors] = useState({});

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  // Fetch all employees on load
  useEffect(() => {
    fetchEmployees();
  }, []);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Failed to retrieve employee list.');
      }
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      addToast(error.message || 'Error fetching employees', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Calculations for Bento Stats (Database-wide) ---
  const dbTotalCount = employees.length;
  const dbTotalPayroll = employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
  const dbAvgSalary = dbTotalCount > 0 ? Math.round(dbTotalPayroll / dbTotalCount) : 0;
  const dbActiveCount = employees.filter((e) => e.status === 'Active').length;
  const dbActiveRate = dbTotalCount > 0 ? Math.round((dbActiveCount / dbTotalCount) * 100) : 0;

  // Department counts database-wide
  const dbDeptDistribution = DEPARTMENTS.reduce((acc, dept) => {
    acc[dept] = employees.filter((e) => e.department === dept).length;
    return acc;
  }, {});

  // Find max count for progress bars percentage
  const maxDeptCount = Math.max(...Object.values(dbDeptDistribution), 1);

  // Insights calculations
  const highestPaidEmployee = employees.length > 0
    ? [...employees].sort((a, b) => b.salary - a.salary)[0]
    : null;

  const topDepartment = DEPARTMENTS.reduce((top, dept) => {
    if (!top || dbDeptDistribution[dept] > dbDeptDistribution[top]) {
      return dept;
    }
    return top;
  }, '');

  // --- Client-side Search, Filter & Sort logic ---
  const filteredEmployees = employees.filter((emp) => {
    // Search filter
    const matchesSearch = searchQuery.trim() === '' ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchQuery.toLowerCase());

    // Department filter
    const matchesDept = deptFilter === '' || emp.department === deptFilter;

    // Status filter
    const matchesStatus = statusFilter === '' || emp.status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'firstName') {
      const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
      const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
      comparison = nameA.localeCompare(nameB);
    } else if (sortBy === 'department') {
      comparison = a.department.localeCompare(b.department);
    } else if (sortBy === 'salary') {
      comparison = a.salary - b.salary;
    } else if (sortBy === 'createdAt') {
      comparison = new Date(a.createdAt) - new Date(b.createdAt);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'salary' ? (value === '' ? '' : Number(value)) : value
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    else if (formData.firstName.trim().length < 2) errors.firstName = 'Minimum 2 chars';

    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
    else if (formData.lastName.trim().length < 2) errors.lastName = 'Minimum 2 chars';

    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.email = 'Invalid email format';
      }
    }

    if (formData.phone && formData.phone.trim()) {
      const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        errors.phone = 'Invalid phone number';
      }
    }

    if (!formData.role.trim()) errors.role = 'Role title is required';
    if (!formData.department) errors.department = 'Department is required';

    if (formData.salary === '' || formData.salary === undefined) {
      errors.salary = 'Salary amount is required';
    } else if (Number(formData.salary) < 0) {
      errors.salary = 'Salary must be positive';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: '',
      department: '',
      salary: '',
      status: 'Active'
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone || '',
      role: employee.role,
      department: employee.department,
      salary: employee.salary,
      status: employee.status
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const isEdit = !!editingEmployee;
      const url = isEdit ? `${API_URL}/${editingEmployee._id || editingEmployee.id}` : API_URL;
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error || 'Operation failed');
      }

      addToast(
        isEdit ? 'Employee updated successfully' : 'Employee added successfully',
        'success'
      );
      setIsModalOpen(false);
      fetchEmployees();
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error || 'Deletion failed');
      }

      addToast('Employee removed successfully', 'success');
      fetchEmployees();
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setDeptFilter('');
    setStatusFilter('');
  };

  // Toggle department filter by clicking on the distribution list
  const handleDeptRowClick = (dept) => {
    if (deptFilter === dept) {
      setDeptFilter(''); // Clear if clicked again
    } else {
      setDeptFilter(dept);
    }
  };

  return (
    <div className="app-container">
      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <div className="toast-icon">
              {toast.type === 'success' ? (
                <CheckCircle size={14} />
              ) : (
                <AlertCircle size={14} />
              )}
            </div>
            <div className="toast-message">{toast.message}</div>
            <button onClick={() => removeToast(toast.id)} className="toast-close">
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Bento Grid */}
      <div className="bento-grid">
        {/* Header Block (12 Columns) */}
        <header className="bento-card bento-header col-span-12">
          <div className="brand-section">
            <h1>Employee Hub</h1>
            <p>Minimalist orchestration dashboard for team directory</p>
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={14} /> Add Employee
          </button>
        </header>

        {/* Stats 1: Total Employees (3 Columns) - Blue Tint */}
        <div className="bento-card bento-stat col-span-3 stat-blue">
          <div className="stat-header">
            <span>Total Headcount</span>
            <Users size={14} className="stat-icon" />
          </div>
          <div className="stat-main">
            <div className="stat-number">{isLoading ? '...' : dbTotalCount}</div>
            <div className="stat-footer">
              Active records database
            </div>
          </div>
        </div>

        {/* Stats 2: Average Salary (3 Columns) - Green Tint */}
        <div className="bento-card bento-stat col-span-3 stat-green">
          <div className="stat-header">
            <span>Average Salary</span>
            <DollarSign size={14} className="stat-icon" />
          </div>
          <div className="stat-main">
            <div className="stat-number">
              {isLoading ? '...' : `$${dbAvgSalary.toLocaleString()}`}
            </div>
            <div className="stat-footer">
              Per annum rate
            </div>
          </div>
        </div>

        {/* Stats 3: Active Rate (3 Columns) - Yellow Tint */}
        <div className="bento-card bento-stat col-span-3 stat-yellow">
          <div className="stat-header">
            <span>Active Rate</span>
            <Award size={14} className="stat-icon" />
          </div>
          <div className="stat-main">
            <div className="stat-number">{isLoading ? '...' : `${dbActiveRate}%`}</div>
            <div className="stat-footer">
              {dbActiveCount} active of {dbTotalCount}
            </div>
          </div>
        </div>

        {/* Stats 4: Total Payroll (3 Columns) - Purple Tint */}
        <div className="bento-card bento-stat col-span-3 stat-purple">
          <div className="stat-header">
            <span>Annual Payroll</span>
            <Wallet size={14} className="stat-icon" />
          </div>
          <div className="stat-main">
            <div className="stat-number">
              {isLoading ? '...' : `$${dbTotalPayroll.toLocaleString()}`}
            </div>
            <div className="stat-footer">
              Total annual payroll expense
            </div>
          </div>
        </div>

        {/* Left Column Stack - Department and Insights (4 Columns) */}
        <div className="col-span-4" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Block 5: Department Breakdown */}
          <div className="bento-card" style={{ flex: 1 }}>
            <div className="bento-card-title">
              <span>Departments</span>
              <span className="title-muted">Click row to filter</span>
            </div>
            <div className="dept-list">
              {DEPARTMENTS.map((dept) => {
                const count = dbDeptDistribution[dept] || 0;
                const percent = dbTotalCount > 0 ? (count / maxDeptCount) * 100 : 0;
                const isActive = deptFilter === dept;
                const deptClass = dept.toLowerCase().replace(/\s+/g, '-');
                return (
                  <div
                    key={dept}
                    className={`dept-row ${isActive ? 'active' : ''}`}
                    onClick={() => handleDeptRowClick(dept)}
                  >
                    <div className="dept-info">
                      <span className="dept-name">{dept}</span>
                      <span className="dept-count">{count}</span>
                    </div>
                    <div className="dept-bar-track">
                      <div
                        className={`dept-bar-fill ${deptClass}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Block 6: Payroll Insights */}
          <div className="bento-card">
            <div className="bento-card-title">Payroll Insights</div>
            <div className="insights-list">
              <div className="insight-item">
                <span className="insight-label">Monthly Burn</span>
                <span className="insight-value">
                  {isLoading ? '...' : `$${Math.round(dbTotalPayroll / 12).toLocaleString()}`}
                </span>
              </div>
              <div className="insight-item">
                <span className="insight-label">Top Department</span>
                <span className="insight-value">
                  {isLoading ? '...' : topDepartment ? `${topDepartment} (${dbDeptDistribution[topDepartment]})` : 'N/A'}
                </span>
              </div>
              <div className="insight-item">
                <span className="insight-label">Highest earner</span>
                <span className="insight-value" title={highestPaidEmployee ? `${highestPaidEmployee.firstName} ${highestPaidEmployee.lastName}` : ''}>
                  {isLoading ? '...' : highestPaidEmployee ? `${highestPaidEmployee.firstName} ($${highestPaidEmployee.salary.toLocaleString()})` : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column Block - Employee Directory Table (8 Columns) */}
        <main className="bento-card bento-table-card col-span-8">
          <div className="bento-table-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div className="bento-card-title" style={{ margin: 0 }}>
                Employee Directory
              </div>
              {deptFilter && (
                <span className="badge badge-dept">
                  {deptFilter}
                </span>
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                ({filteredEmployees.length} of {dbTotalCount})
              </span>
            </div>

            {/* Embedded Compact Toolbar */}
            <div className="table-toolbar">
              <div className="search-input-wrapper compact">
                <Search size={12} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search directory..."
                  className="search-input compact"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className="filter-select compact"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
              >
                <option value="">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <select
                className="filter-select compact"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {(searchQuery || deptFilter || statusFilter) && (
                <button
                  className="btn-reset compact"
                  onClick={handleResetFilters}
                  title="Clear Filters"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <RefreshCw size={24} className="animate-spin" />
              <h3 style={{ marginTop: '0.75rem' }}>Synchronizing...</h3>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <Users size={32} />
              <h3>No records match</h3>
              <p>Refine your search/filters or create a new entry.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('firstName')}>
                      Name {sortBy === 'firstName' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('department')}>
                      Department {sortBy === 'department' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th>Role</th>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('salary')}>
                      Salary {sortBy === 'salary' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee._id || employee.id}>
                      <td>
                        <div className="employee-identity">
                          <span className="employee-name">
                            {employee.firstName} {employee.lastName}
                          </span>
                          <span className="employee-email">{employee.email}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-dept">{employee.department}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: '500' }}>{employee.role}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: '600' }}>
                          ${employee.salary.toLocaleString()}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge badge-${employee.status
                            .toLowerCase()
                            .replace(' ', '-')}`}
                        >
                          {employee.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            className="btn-icon edit"
                            onClick={() => openEditModal(employee)}
                            title="Edit"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            className="btn-icon delete"
                            onClick={() => setEmployeeToDelete(employee)}
                            title="Remove"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Drawer Modal Overlay */}
      <div className={`modal-overlay ${isModalOpen ? 'open' : ''}`} onClick={() => setIsModalOpen(false)}>
        <div className="modal-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{editingEmployee ? 'Edit Employee Details' : 'Add New Employee'}</h2>
            <button className="btn-icon" onClick={() => setIsModalOpen(false)}>
              <X size={14} />
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: 'calc(100% - 61px)' }}>
            <div className="modal-body">
              <div className="form-group row">
                <div>
                  <label htmlFor="firstName">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`form-control ${formErrors.firstName ? 'error' : ''}`}
                    placeholder="Jane"
                  />
                  {formErrors.firstName && (
                    <div className="error-message">{formErrors.firstName}</div>
                  )}
                </div>
                <div>
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`form-control ${formErrors.lastName ? 'error' : ''}`}
                    placeholder="Doe"
                  />
                  {formErrors.lastName && (
                    <div className="error-message">{formErrors.lastName}</div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`form-control ${formErrors.email ? 'error' : ''}`}
                  placeholder="jane.doe@company.com"
                />
                {formErrors.email && <div className="error-message">{formErrors.email}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`form-control ${formErrors.phone ? 'error' : ''}`}
                  placeholder="+1 (555) 000-0000"
                />
                {formErrors.phone && <div className="error-message">{formErrors.phone}</div>}
              </div>

              <div className="form-group row">
                <div>
                  <label htmlFor="department">Department</label>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className={`form-control ${formErrors.department ? 'error' : ''}`}
                  >
                    <option value="">Select Dept</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {formErrors.department && (
                    <div className="error-message">{formErrors.department}</div>
                  )}
                </div>
                <div>
                  <label htmlFor="role">Role / Job Title</label>
                  <input
                    type="text"
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className={`form-control ${formErrors.role ? 'error' : ''}`}
                    placeholder="Software Engineer"
                  />
                  {formErrors.role && <div className="error-message">{formErrors.role}</div>}
                </div>
              </div>

              <div className="form-group row">
                <div>
                  <label htmlFor="salary">Annual Salary ($)</label>
                  <input
                    type="number"
                    id="salary"
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    className={`form-control ${formErrors.salary ? 'error' : ''}`}
                    placeholder="95000"
                  />
                  {formErrors.salary && (
                    <div className="error-message">{formErrors.salary}</div>
                  )}
                </div>
                <div>
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="form-control"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingEmployee ? 'Save Changes' : 'Create Record'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {employeeToDelete && (
        <div className="modal-overlay confirm-overlay open" onClick={() => setEmployeeToDelete(null)}>
          <div className="modal-drawer confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Remove Employee</h2>
              <button className="btn-icon" onClick={() => setEmployeeToDelete(null)}>
                <X size={14} />
              </button>
            </div>
            <div className="confirm-body">
              <p style={{ margin: 0, fontSize: '0.875rem' }}>
                Are you sure you want to remove <strong>{employeeToDelete.firstName} {employeeToDelete.lastName}</strong> from the directory?
              </p>
              <p className="confirm-warning">
                This action is permanent and cannot be undone.
              </p>
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', padding: '1rem 1.25rem 1.25rem 1.25rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEmployeeToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-delete-confirm"
                onClick={() => {
                  handleDelete(employeeToDelete._id || employeeToDelete.id);
                  setEmployeeToDelete(null);
                }}
                style={{ backgroundColor: 'var(--color-suspended)', borderColor: 'var(--color-suspended)' }}
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
