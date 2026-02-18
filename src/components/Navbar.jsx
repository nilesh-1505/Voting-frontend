import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShieldAlt, FaSignOutAlt } from 'react-icons/fa';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const roleLinks = {
        VOTER: [
            { to: '/voter', label: 'Dashboard' },
            { to: '/voter/vote', label: 'Cast Vote' },
        ],
        ADMIN: [
            { to: '/admin', label: 'Dashboard' },
            { to: '/admin/create', label: 'Create Election' },
        ],
        OBSERVER: [
            { to: '/observer', label: 'Dashboard' },
            { to: '/observer/audit', label: 'Audit Logs' },
            { to: '/observer/blockchain', label: 'Blockchain' },
        ],
    };

    const links = user ? roleLinks[user.role] || [] : [];
    const badgeClass = user ? `nav-badge badge-${user.role.toLowerCase()}` : '';

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <FaShieldAlt size={24} />
                SecureVote
            </div>

            {user && (
                <div className="nav-links">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            end
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </div>
            )}

            {user && (
                <div className="nav-user">
                    <span className={badgeClass}>{user.role}</span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {user.name}
                    </span>
                    <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            )}
        </nav>
    );
}
