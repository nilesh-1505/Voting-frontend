import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaPlus, FaPlay, FaStop, FaUnlock, FaKey, FaChartBar,
    FaPoll, FaCog, FaTrash
} from 'react-icons/fa';
import api from '../services/api';

export default function AdminDashboard() {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showCreate, setShowCreate] = useState(false);
    const [showResults, setShowResults] = useState(null);
    const [showKeyShare, setShowKeyShare] = useState(null);

    // Create form
    const [createForm, setCreateForm] = useState({
        title: '',
        description: '',
        candidates: [{ name: '', party: '' }],
    });

    // Key share form
    const [keyShareForm, setKeyShareForm] = useState({ shareIndex: 1, shareValue: '' });

    useEffect(() => {
        loadElections();
    }, []);

    const loadElections = async () => {
        try {
            setLoading(true);
            const data = await api.getAllElections();
            setElections(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.createElection(createForm);
            setSuccess('Election created successfully with RSA key pair and Shamir key shares!');
            setShowCreate(false);
            setCreateForm({ title: '', description: '', candidates: [{ name: '', party: '' }] });
            loadElections();
        } catch (err) {
            setError(err.message);
        }
    };

    const addCandidate = () => {
        setCreateForm({
            ...createForm,
            candidates: [...createForm.candidates, { name: '', party: '' }],
        });
    };

    const updateCandidate = (index, field, value) => {
        const updated = [...createForm.candidates];
        updated[index][field] = value;
        setCreateForm({ ...createForm, candidates: updated });
    };

    const removeCandidate = (index) => {
        if (createForm.candidates.length <= 1) return;
        setCreateForm({
            ...createForm,
            candidates: createForm.candidates.filter((_, i) => i !== index),
        });
    };

    const handleAction = async (action, id) => {
        try {
            setError(null);
            if (action === 'start') {
                await api.startElection(id);
                setSuccess('Election started successfully!');
            } else if (action === 'close') {
                await api.closeElection(id);
                setSuccess('Election closed. 24-hour time-lock activated.');
            } else if (action === 'decrypt') {
                const results = await api.triggerDecryption(id);
                setShowResults(results);
                setSuccess('Decryption complete! Results are now available.');
            }
            loadElections();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleKeyShare = async (e) => {
        e.preventDefault();
        try {
            const result = await api.submitKeyShare({
                electionId: showKeyShare,
                shareIndex: parseInt(keyShareForm.shareIndex),
                shareValue: keyShareForm.shareValue,
            });
            setSuccess(result.message);
            setKeyShareForm({ shareIndex: 1, shareValue: '' });
        } catch (err) {
            setError(err.message);
        }
    };

    const viewResults = async (id) => {
        try {
            const results = await api.getResults(id);
            setShowResults(results);
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div className="page-container"><div className="loader"><div className="spinner" /></div></div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">🛡️ Admin Dashboard</h1>
                <p className="page-subtitle">Election Commission — Manage elections, keys, and decryption</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {/* Stats */}
            <div className="stats-grid">
                <div className="glass-card stat-card">
                    <div className="stat-value">{elections.length}</div>
                    <div className="stat-label">Total Elections</div>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-value">{elections.filter(e => e.status === 'ACTIVE').length}</div>
                    <div className="stat-label">Active</div>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-value">{elections.filter(e => e.status === 'CLOSED').length}</div>
                    <div className="stat-label">Awaiting Decrypt</div>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-value">{elections.filter(e => e.status === 'DECRYPTED').length}</div>
                    <div className="stat-label">Completed</div>
                </div>
            </div>

            {/* Create Button */}
            <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}
                style={{ marginBottom: '24px' }}>
                <FaPlus /> Create New Election
            </button>

            {/* Create Form */}
            {showCreate && (
                <motion.div
                    className="glass-card form-section"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                >
                    <h3 className="form-section-title"><FaCog /> New Election Setup</h3>
                    <form onSubmit={handleCreate}>
                        <div className="login-form">
                            <div className="input-group">
                                <label>Election Title</label>
                                <input className="input-field" value={createForm.title}
                                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                                    placeholder="e.g., Presidential Election 2026" required />
                            </div>
                            <div className="input-group">
                                <label>Description</label>
                                <input className="input-field" value={createForm.description}
                                    onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                                    placeholder="Brief description of the election" />
                            </div>

                            <h4 style={{ color: 'var(--accent-blue)', fontSize: '0.9rem', margin: '8px 0' }}>Candidates</h4>
                            {createForm.candidates.map((c, i) => (
                                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'end' }}>
                                    <div className="input-group" style={{ flex: 1 }}>
                                        <label>Name</label>
                                        <input className="input-field" value={c.name}
                                            onChange={(e) => updateCandidate(i, 'name', e.target.value)}
                                            placeholder="Candidate name" required />
                                    </div>
                                    <div className="input-group" style={{ flex: 1 }}>
                                        <label>Party</label>
                                        <input className="input-field" value={c.party}
                                            onChange={(e) => updateCandidate(i, 'party', e.target.value)}
                                            placeholder="Party name" />
                                    </div>
                                    <button type="button" className="btn btn-danger btn-sm"
                                        onClick={() => removeCandidate(i)} disabled={createForm.candidates.length <= 1}>
                                        <FaTrash />
                                    </button>
                                </div>
                            ))}
                            <button type="button" className="btn btn-outline btn-sm" onClick={addCandidate}>
                                <FaPlus /> Add Candidate
                            </button>

                            <button className="btn btn-success btn-lg" type="submit" style={{ width: '100%' }}>
                                🔐 Create Election (Generates RSA Keys + Shamir Shares)
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            {/* Key Share Modal */}
            {showKeyShare && (
                <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={() => setShowKeyShare(null)}>
                    <motion.div className="modal-content glass-card" initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                        onClick={(e) => e.stopPropagation()} style={{ textAlign: 'left' }}>
                        <h3 className="form-section-title"><FaKey /> Submit Key Share</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '0.9rem' }}>
                            Submit your Shamir key share for Election #{showKeyShare}. Minimum 3 of 5 shares required.
                        </p>
                        <form onSubmit={handleKeyShare}>
                            <div className="login-form">
                                <div className="input-group">
                                    <label>Share Index (1-5)</label>
                                    <input className="input-field" type="number" min={1} max={5}
                                        value={keyShareForm.shareIndex}
                                        onChange={(e) => setKeyShareForm({ ...keyShareForm, shareIndex: e.target.value })} required />
                                </div>
                                <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>
                                    Submit Key Share
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </motion.div>
            )}

            {/* Results Modal */}
            {showResults && (
                <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={() => setShowResults(null)}>
                    <motion.div className="modal-content glass-card" initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                        onClick={(e) => e.stopPropagation()} style={{ textAlign: 'left', maxWidth: '600px' }}>
                        <h3 className="form-section-title"><FaChartBar /> Election Results</h3>
                        <h4 style={{ marginBottom: '20px' }}>{showResults.title}</h4>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                            Total Votes: <strong>{showResults.totalVotes}</strong>
                        </p>
                        {showResults.results?.map((r, i) => (
                            <div key={i} className="result-bar-container">
                                <div className="result-candidate">
                                    <span>{r.candidateName} ({r.party})</span>
                                    <span>{r.voteCount} votes ({r.percentage}%)</span>
                                </div>
                                <div className="result-bar-track">
                                    <motion.div
                                        className="result-bar-fill"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.max(r.percentage, 5)}%` }}
                                        transition={{ duration: 1.5, ease: 'easeOut' }}
                                    >
                                        {r.percentage}%
                                    </motion.div>
                                </div>
                            </div>
                        ))}
                        <button className="btn btn-outline" onClick={() => setShowResults(null)} style={{ marginTop: '16px' }}>
                            Close
                        </button>
                    </motion.div>
                </motion.div>
            )}

            {/* Elections List */}
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>
                <FaPoll style={{ marginRight: '8px' }} /> All Elections
            </h2>
            <div className="card-grid">
                {elections.map((election) => (
                    <motion.div
                        key={election.id}
                        className="glass-card election-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="election-card-header">
                            <span className="election-title">{election.title}</span>
                            <span className={`status-badge status-${election.status.toLowerCase()}`}>
                                {election.status}
                            </span>
                        </div>
                        <p className="election-info">
                            {election.description || 'No description'}
                        </p>
                        <p className="election-info">
                            Votes: {election.votesCast} • Candidates: {election.candidates?.length || 0}
                        </p>
                        <div className="election-actions">
                            {election.status === 'CREATED' && (
                                <button className="btn btn-success btn-sm" onClick={() => handleAction('start', election.id)}>
                                    <FaPlay /> Start
                                </button>
                            )}
                            {election.status === 'ACTIVE' && (
                                <button className="btn btn-danger btn-sm" onClick={() => handleAction('close', election.id)}>
                                    <FaStop /> Close
                                </button>
                            )}
                            {election.status === 'CLOSED' && (
                                <>
                                    <button className="btn btn-outline btn-sm" onClick={() => setShowKeyShare(election.id)}>
                                        <FaKey /> Key Share
                                    </button>
                                    <button className="btn btn-primary btn-sm" onClick={() => handleAction('decrypt', election.id)}>
                                        <FaUnlock /> Decrypt
                                    </button>
                                </>
                            )}
                            {election.status === 'DECRYPTED' && (
                                <button className="btn btn-primary btn-sm" onClick={() => viewResults(election.id)}>
                                    <FaChartBar /> View Results
                                </button>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
