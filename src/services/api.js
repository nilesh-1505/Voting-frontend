const API_BASE = 'http://localhost:8080/api';

class ApiService {
  constructor() {
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  getToken() {
    return this.token;
  }

  clearToken() {
    this.token = null;
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Request failed');
    }

    return data;
  }

  // ============ Auth ============
  async register(data) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  }

  // ============ Voter ============
  async getActiveElections() {
    return this.request('/voter/elections');
  }

  async getVoterElection(id) {
    return this.request(`/voter/elections/${id}`);
  }

  async castVote(data) {
    return this.request('/voter/cast-vote', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============ Admin ============
  async createElection(data) {
    return this.request('/admin/elections', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAllElections() {
    return this.request('/admin/elections');
  }

  async getAdminElection(id) {
    return this.request(`/admin/elections/${id}`);
  }

  async startElection(id) {
    return this.request(`/admin/elections/${id}/start`, { method: 'POST' });
  }

  async closeElection(id) {
    return this.request(`/admin/elections/${id}/close`, { method: 'POST' });
  }

  async submitKeyShare(data) {
    return this.request('/admin/elections/key-share', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async triggerDecryption(id) {
    return this.request(`/admin/elections/${id}/decrypt`, { method: 'POST' });
  }

  async getResults(id) {
    return this.request(`/admin/elections/${id}/results`);
  }

  // ============ Observer ============
  async getAuditLogs() {
    return this.request('/observer/audit-logs');
  }

  async getAuditLogsByElection(id) {
    return this.request(`/observer/audit-logs/election/${id}`);
  }

  async verifyAuditChain() {
    return this.request('/observer/audit-logs/verify');
  }

  async getBlockchain() {
    return this.request('/observer/blockchain');
  }

  async getBlockchainByElection(id) {
    return this.request(`/observer/blockchain/election/${id}`);
  }

  async verifyBlockchain() {
    return this.request('/observer/blockchain/verify');
  }

  // ============ Public ============
  async getPublicElections() {
    return this.request('/public/elections');
  }

  async getPublicResults(id) {
    return this.request(`/public/elections/${id}/results`);
  }
}

const api = new ApiService();
export default api;
