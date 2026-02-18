import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaVoteYea, FaCheckCircle, FaList } from 'react-icons/fa';
import api from '../services/api';

export default function VoterDashboard() {
    const [elections, setElections] = useState([]);
    const [selectedElection, setSelectedElection] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [confirmation, setConfirmation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [voting, setVoting] = useState(false);

    useEffect(() => {
        loadElections();
    }, []);

    const loadElections = async () => {
        try {
            setLoading(true);
            const data = await api.getActiveElections();
            setElections(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectElection = async (election) => {
        setSelectedElection(election);
        setSelectedCandidate(null);
        try {
            const detail = await api.getVoterElection(election.id);
            setCandidates(detail.candidates || []);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleVote = async () => {
        if (!selectedCandidate || !selectedElection) return;
        setVoting(true);
        try {
            const result = await api.castVote({
                electionId: selectedElection.id,
                candidateId: selectedCandidate,
            });
            setConfirmation(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setVoting(false);
        }
    };

    if (loading) {
        return <div className="page-container"><div className="loader"><div className="spinner" /></div></div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">🗳️ Voter Dashboard</h1>
                <p className="page-subtitle">Cast your vote in active elections securely and anonymously</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Vote Confirmation Modal */}
            {confirmation && (
                <motion.div
                    className="modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => setConfirmation(null)}
                >
                    <motion.div
                        className="modal-content glass-card"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-icon">
                            <FaCheckCircle color="white" />
                        </div>
                        <h2 className="modal-title">Vote Cast Successfully!</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>
                            Your vote has been encrypted with multi-layer encryption and recorded on the blockchain.
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Confirmation Hash:</p>
                        <div className="modal-hash">{confirmation.confirmationHash}</div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Save this hash to verify your vote later.
                        </p>
                        <button className="btn btn-primary" onClick={() => { setConfirmation(null); loadElections(); }} style={{ marginTop: '20px' }}>
                            Close
                        </button>
                    </motion.div>
                </motion.div>
            )}

            {/* Active Elections */}
            {!selectedElection ? (
                <>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>
                        <FaList style={{ marginRight: '8px' }} /> Active Elections
                    </h2>
                    {elections.length === 0 ? (
                        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                            <p style={{ color: 'var(--text-secondary)' }}>No active elections at the moment.</p>
                        </div>
                    ) : (
                        <div className="card-grid">
                            {elections.map((election) => (
                                <motion.div
                                    key={election.id}
                                    className="glass-card election-card"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div className="election-card-header">
                                        <span className="election-title">{election.title}</span>
                                        <span className="status-badge status-active">ACTIVE</span>
                                    </div>
                                    <p className="election-info">{election.description || 'No description available.'}</p>
                                    <p className="election-info">
                                        Candidates: {election.candidates?.length || 0} • Votes Cast: {election.votesCast}
                                    </p>
                                    <div className="election-actions">
                                        <button className="btn btn-primary" onClick={() => handleSelectElection(election)}>
                                            <FaVoteYea /> Vote Now
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                /* Voting Interface */
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setSelectedElection(null)}
                        style={{ marginBottom: '20px' }}>
                        ← Back to Elections
                    </button>

                    <div className="glass-card form-section">
                        <h2 className="form-section-title">
                            <FaVoteYea /> {selectedElection.title}
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                            Select your candidate and cast your encrypted vote.
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {candidates.map((candidate, index) => (
                                <motion.div
                                    key={index}
                                    className="glass-card"
                                    style={{
                                        padding: '20px',
                                        cursor: 'pointer',
                                        border: selectedCandidate === index + 1
                                            ? '2px solid var(--accent-blue)'
                                            : '1px solid var(--border-color)',
                                        background: selectedCandidate === index + 1
                                            ? 'rgba(0, 212, 255, 0.05)'
                                            : 'var(--bg-glass)',
                                    }}
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => setSelectedCandidate(index + 1)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>{candidate.name}</h3>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{candidate.party}</p>
                                        </div>
                                        {selectedCandidate === index + 1 && (
                                            <FaCheckCircle color="var(--accent-blue)" size={24} />
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <button
                            className="btn btn-primary btn-lg"
                            style={{ width: '100%', marginTop: '24px' }}
                            onClick={handleVote}
                            disabled={!selectedCandidate || voting}
                        >
                            {voting ? 'Encrypting & Casting Vote...' : '🔐 Cast Encrypted Vote'}
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
