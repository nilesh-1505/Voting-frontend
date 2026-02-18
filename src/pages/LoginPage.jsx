import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShieldAlt, FaKey, FaIdCard, FaUserPlus, FaSignInAlt, FaFingerprint } from 'react-icons/fa';
import BiometricScanner from '../components/BiometricScanner';

export default function LoginPage() {
    const [isRegister, setIsRegister] = useState(false);
    const [step, setStep] = useState(1);
    const { login, register, loading, error, setError } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        voterId: '',
        name: '',
        email: '',
        pin: '',
        fingerprintTemplate: '',
        irisTemplate: '',
        role: 'VOTER',
    });

    const [successMsg, setSuccessMsg] = useState('');

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError(null);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        const result = await register(form);
        if (result.success) {
            setSuccessMsg(result.message);
            setIsRegister(false);
            setStep(1);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        const result = await login({
            voterId: form.voterId,
            pin: form.pin,
            fingerprintTemplate: form.fingerprintTemplate,
            irisTemplate: form.irisTemplate,
        });
        if (result.success) {
            // Navigate based on role from auth context
            const roleRoutes = { VOTER: '/voter', ADMIN: '/admin', OBSERVER: '/observer' };
            // We need to get the role from the response
            const token = localStorage.getItem('token'); // won't be used
            navigate(roleRoutes[form.role] || '/voter');
            // The role will be available after a re-render, navigate after
        }
    };

    // After successful login, the AuthContext user will have the role
    const { user } = useAuth();
    if (user) {
        const roleRoutes = { VOTER: '/voter', ADMIN: '/admin', OBSERVER: '/observer' };
        navigate(roleRoutes[user.role] || '/voter');
    }

    const stepConfig = [
        { num: 1, label: 'Voter ID Scan', icon: <FaIdCard /> },
        { num: 2, label: 'Secure PIN', icon: <FaKey /> },
        { num: 3, label: 'Biometric Verify', icon: <FaFingerprint /> },
    ];

    return (
        <div className="login-container">
            <div className="login-bg-orb" />
            <div className="login-bg-orb" />
            <div className="login-bg-orb" />

            <motion.div
                className="login-card glass-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                style={{ maxHeight: '90vh', overflowY: 'auto' }}
            >
                <div className="login-header">
                    <div className="login-icon">
                        <FaShieldAlt color="white" />
                    </div>
                    <h1 className="login-title">
                        {isRegister ? 'Voter Registration' : 'Secure Authentication'}
                    </h1>
                    <p className="login-subtitle">
                        {isRegister
                            ? 'Register to participate in secure elections'
                            : 'Multi-factor authentication required'}
                    </p>
                </div>

                {successMsg && <div className="alert alert-success">{successMsg}</div>}
                {error && <div className="alert alert-error">{error}</div>}

                {!isRegister && (
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                        {stepConfig.map((s) => (
                            <div
                                key={s.num}
                                className={`mfa-step ${step === s.num ? 'step-active' : ''} ${step > s.num ? 'step-done' : ''}`}
                                style={{ flex: 1 }}
                            >
                                <span className="step-number">{s.num}</span>
                                <div className="step-label">{s.label}</div>
                            </div>
                        ))}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {isRegister ? (
                        <motion.form
                            key="register"
                            className="login-form"
                            onSubmit={handleRegister}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="input-group">
                                <label>Voter ID</label>
                                <input className="input-field" name="voterId" value={form.voterId}
                                    onChange={handleChange} placeholder="Enter unique voter ID" required />
                            </div>
                            <div className="input-group">
                                <label>Full Name</label>
                                <input className="input-field" name="name" value={form.name}
                                    onChange={handleChange} placeholder="Enter full name" required />
                            </div>
                            <div className="input-group">
                                <label>Email</label>
                                <input className="input-field" name="email" type="email" value={form.email}
                                    onChange={handleChange} placeholder="email@example.com" />
                            </div>
                            <div className="input-group">
                                <label>4-Digit Secure PIN</label>
                                <input className="input-field" name="pin" type="password" maxLength={4}
                                    value={form.pin} onChange={handleChange} placeholder="••••" required />
                            </div>
                            <BiometricScanner
                                type="fingerprint"
                                label="Fingerprint Scan"
                                voterId={form.voterId}
                                onScanComplete={(hash) => setForm({ ...form, fingerprintTemplate: hash })}
                            />
                            <BiometricScanner
                                type="iris"
                                label="Iris Scan"
                                voterId={form.voterId}
                                onScanComplete={(hash) => setForm({ ...form, irisTemplate: hash })}
                            />
                            <div className="input-group">
                                <label>Role</label>
                                <select className="input-field" name="role" value={form.role} onChange={handleChange}>
                                    <option value="VOTER">Voter</option>
                                    <option value="ADMIN">Admin (Election Commission)</option>
                                    <option value="OBSERVER">Observer</option>
                                </select>
                            </div>
                            <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
                                <FaUserPlus /> {loading ? 'Registering...' : 'Register'}
                            </button>
                        </motion.form>
                    ) : (
                        <motion.form
                            key="login"
                            className="login-form"
                            onSubmit={handleLogin}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                        >
                            {step >= 1 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="input-group">
                                    <label><FaIdCard style={{ marginRight: 4 }} /> Voter ID</label>
                                    <input className="input-field" name="voterId" value={form.voterId}
                                        onChange={handleChange} placeholder="Enter your voter ID" required />
                                </motion.div>
                            )}
                            {step >= 1 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="input-group">
                                    <label><FaKey style={{ marginRight: 4 }} /> 4-Digit PIN</label>
                                    <input className="input-field" name="pin" type="password" maxLength={4}
                                        value={form.pin} onChange={handleChange} placeholder="••••" required />
                                </motion.div>
                            )}
                            {step >= 1 && (
                                <BiometricScanner
                                    type="fingerprint"
                                    label="Fingerprint Verification"
                                    voterId={form.voterId}
                                    onScanComplete={(hash) => setForm({ ...form, fingerprintTemplate: hash || 'VERIFIED_HASH' })}
                                />
                            )}
                            {step >= 1 && (
                                <BiometricScanner
                                    type="iris"
                                    label="Iris Verification"
                                    voterId={form.voterId}
                                    onScanComplete={(hash) => setForm({ ...form, irisTemplate: hash || 'VERIFIED_HASH' })}
                                />
                            )}
                            <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
                                <FaSignInAlt /> {loading ? 'Authenticating...' : 'Authenticate'}
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>

                <div className="login-toggle">
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        {isRegister ? 'Already registered? ' : "Don't have an account? "}
                        <a onClick={() => { setIsRegister(!isRegister); setError(null); setSuccessMsg(''); }}>
                            {isRegister ? 'Login here' : 'Register now'}
                        </a>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
