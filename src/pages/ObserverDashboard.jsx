import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaSearch, FaCheckCircle, FaTimesCircle, FaLink,
    FaCubes, FaFileAlt, FaShieldAlt
} from 'react-icons/fa';
import api from '../services/api';

export default function ObserverDashboard() {
    const [tab, setTab] = useState('audit');
    const [auditLogs, setAuditLogs] = useState([]);
    const [blockchain, setBlockchain] = useState([]);
    const [auditVerify, setAuditVerify] = useState(null);
    const [blockchainVerify, setBlockchainVerify] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (tab === 'audit') loadAuditLogs();
        if (tab === 'blockchain') loadBlockchain();
    }, [tab]);

    const loadAuditLogs = async () => {
        try {
            setLoading(true);
            const data = await api.getAuditLogs();
            setAuditLogs(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const loadBlockchain = async () => {
        try {
            setLoading(true);
            const data = await api.getBlockchain();
            setBlockchain(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const verifyAudit = async () => {
        try {
            const result = await api.verifyAuditChain();
            setAuditVerify(result);
        } catch (err) {
            setError(err.message);
        }
    };

    const verifyBlockchainIntegrity = async () => {
        try {
            const result = await api.verifyBlockchain();
            setBlockchainVerify(result);
        } catch (err) {
            setError(err.message);
        }
    };

    const truncateHash = (hash) => {
        if (!hash) return '—';
        return hash.length > 16 ? `${hash.slice(0, 8)}...${hash.slice(-8)}` : hash;
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">👁️ Observer Dashboard</h1>
                <p className="page-subtitle">Verify election integrity through audit logs and blockchain ledger</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                <button
                    className={`btn ${tab === 'audit' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setTab('audit')}
                >
                    <FaFileAlt /> Audit Logs
                </button>
                <button
                    className={`btn ${tab === 'blockchain' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setTab('blockchain')}
                >
                    <FaCubes /> Blockchain
                </button>
            </div>

            {/* Audit Logs Tab */}
            {tab === 'audit' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
                        <button className="btn btn-success btn-sm" onClick={verifyAudit}>
                            <FaShieldAlt /> Verify Chain Integrity
                        </button>
                        {auditVerify && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`alert ${auditVerify.chainValid ? 'alert-success' : 'alert-error'}`}
                                style={{ marginBottom: 0, flex: 1 }}
                            >
                                {auditVerify.chainValid ? <FaCheckCircle /> : <FaTimesCircle />}
                                {auditVerify.message}
                            </motion.div>
                        )}
                    </div>

                    <div className="glass-card" style={{ overflow: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Timestamp</th>
                                    <th>Action</th>
                                    <th>Voter Hash</th>
                                    <th>Vote Hash</th>
                                    <th>Log Hash</th>
                                    <th>Chain Link</th>
                                </tr>
                            </thead>
                            <tbody>
                                {auditLogs.map((log, i) => (
                                    <tr key={log.id}>
                                        <td>{i + 1}</td>
                                        <td style={{ whiteSpace: 'nowrap' }}>{new Date(log.timestamp).toLocaleString()}</td>
                                        <td>
                                            <span className={`status-badge ${log.action === 'VOTE_CAST' ? 'status-active' :
                                                    log.action === 'LOGIN' ? 'status-closed' : 'status-created'
                                                }`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="hash-cell" title={log.voterHash}>{truncateHash(log.voterHash)}</td>
                                        <td className="hash-cell" title={log.voteHash}>{truncateHash(log.voteHash)}</td>
                                        <td className="hash-cell" title={log.logHash}>{truncateHash(log.logHash)}</td>
                                        <td>
                                            <FaLink size={12} color="var(--accent-blue)" title={log.previousLogHash} />
                                        </td>
                                    </tr>
                                ))}
                                {auditLogs.length === 0 && (
                                    <tr>
                                        <td colSpan={7} style={{ textAlign: 'center', padding: '30px' }}>
                                            No audit logs yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* Blockchain Tab */}
            {tab === 'blockchain' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
                        <button className="btn btn-success btn-sm" onClick={verifyBlockchainIntegrity}>
                            <FaShieldAlt /> Verify Blockchain
                        </button>
                        <div className="alert alert-info" style={{ marginBottom: 0, flex: 1 }}>
                            <FaCubes /> {blockchain.length} blocks in chain
                        </div>
                        {blockchainVerify && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`alert ${blockchainVerify.chainValid ? 'alert-success' : 'alert-error'}`}
                                style={{ marginBottom: 0, flex: 1 }}
                            >
                                {blockchainVerify.chainValid ? <FaCheckCircle /> : <FaTimesCircle />}
                                {blockchainVerify.message}
                            </motion.div>
                        )}
                    </div>

                    <div className="chain-container">
                        {blockchain.map((block, i) => (
                            <div key={block.id}>
                                <motion.div
                                    className="chain-block"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <div className="chain-index">#{block.blockIndex}</div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                                            Block Hash
                                        </div>
                                        <div className="chain-hash">{block.blockHash}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                            Vote Hash
                                        </div>
                                        <div className="chain-hash" style={{ color: 'var(--accent-emerald)' }}>
                                            {truncateHash(block.voteHash)}
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                                            Previous Hash
                                        </div>
                                        <div className="chain-hash">{truncateHash(block.previousBlockHash)}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                            Merkle Root
                                        </div>
                                        <div className="chain-hash" style={{ color: 'var(--accent-violet)' }}>
                                            {truncateHash(block.merkleRoot)}
                                        </div>
                                    </div>
                                </motion.div>
                                {i < blockchain.length - 1 && (
                                    <div className="chain-connector">⬇ 🔗 ⬇</div>
                                )}
                            </div>
                        ))}
                        {blockchain.length === 0 && (
                            <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                                <p style={{ color: 'var(--text-secondary)' }}>No blocks in the blockchain yet.</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

            {loading && <div className="loader"><div className="spinner" /></div>}
        </div>
    );
}
