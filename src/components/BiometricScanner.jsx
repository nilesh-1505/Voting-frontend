import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaFingerprint, FaEye, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

export default function BiometricScanner({ type, onScanComplete, label, voterId }) {
    const [scanning, setScanning] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [error, setError] = useState(null);

    const handleScan = () => {
        if (!voterId) {
            alert("Please enter Voter ID first!");
            return;
        }
        if (scanned) return;
        setScanning(true);
        setError(null);

        // Simulate scanning delay
        setTimeout(() => {
            setScanning(false);
            setScanned(true);
            // Generate a DETERMINISTIC dummy hash based on Voter ID
            // In a real app, this would be actual biometric data
            const mockHash = `${type}_HASH_${voterId}_SECURE`;
            onScanComplete(mockHash);
        }, 2000);
    };

    const resetScan = () => {
        setScanned(false);
        setScanning(false);
        onScanComplete('');
    };

    return (
        <div className="biometric-scanner-container" style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
                {type === 'fingerprint' ? <FaFingerprint style={{ marginRight: 5 }} /> : <FaEye style={{ marginRight: 5 }} />}
                {label}
            </label>

            <div
                className={`scanner-box ${scanning ? 'scanning' : ''} ${scanned ? 'scanned-success' : ''}`}
                onClick={handleScan}
                style={{
                    border: '2px dashed var(--primary-color)',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                    cursor: scanned || scanning ? 'default' : 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    background: 'rgba(255, 255, 255, 0.05)',
                    transition: 'all 0.3s ease'
                }}
            >
                {/* Scanning Light Beam Animation */}
                {scanning && (
                    <motion.div
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: 'var(--accent-color)',
                            boxShadow: '0 0 10px var(--accent-color)',
                            zIndex: 10
                        }}
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    />
                )}

                <div style={{ fontSize: '2rem', color: scanned ? 'var(--success-color)' : 'var(--text-muted)' }}>
                    {scanned ? <FaCheckCircle /> : (type === 'fingerprint' ? <FaFingerprint /> : <FaEye />)}
                </div>

                <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {scanning ? 'Scanning...' : (scanned ? 'Verified Successfully' : 'Click to Scan')}
                </p>

                {scanned && (
                    <button
                        onClick={(e) => { e.stopPropagation(); resetScan(); }}
                        style={{
                            marginTop: '10px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            textDecoration: 'underline'
                        }}
                    >
                        Rescan
                    </button>
                )}
            </div>
        </div>
    );
}
