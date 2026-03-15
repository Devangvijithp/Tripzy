// ============================================================
// NAVBAR COMPONENT
// Edit ONLY this file to update the nav across all pages.
// - Add/remove links in the `navLinks` array
// - Change logo text, colors, or button labels below
// ============================================================
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || { role: '' };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  // ── Edit nav links here ──────────────────────────────────
  const navLinks = [
    { label: 'Explore',   page: 'home'      },
    { label: 'Deals',     page: 'deals'     },
    { label: 'Community', page: 'community' },
    { label: 'Support',   page: 'support'   },
  ];

  // ── Edit logo text here ──────────────────────────────────
 const logoText = 'TRIPZY';
  const logoIcon = logo;

  // ── Edit button labels here ──────────────────────────────
  const loginLabel = 'Log In';
  const joinLabel  = 'Join the Club';

  // ── Styles ───────────────────────────────────────────────
  const s = {
    nav: {
      background: '#fff',
      borderBottom: '1px solid #e8e8e8',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '56px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    },
    logo: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontFamily: "'Space Grotesk', sans-serif",
      fontWeight: 700,
      fontSize: '17px',
      color: '#111',
      cursor: 'pointer',
    },
    logoIcon: {
      width: '28px', height: '28px',
      background: '#111', borderRadius: '6px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontSize: '13px', fontWeight: 800,
    },
    links: {
      display: 'flex', alignItems: 'center',
      gap: '28px', listStyle: 'none', margin: 0, padding: 0,
    },
    actions: { display: 'flex', alignItems: 'center', gap: '12px' },
    loginBtn: {
      background: 'none', border: 'none',
      fontSize: '14px', fontWeight: 500,
      color: '#111', cursor: 'pointer', padding: '6px 12px',
    },
    joinBtn: {
      background: '#111', color: '#fff',
      border: 'none', borderRadius: '20px',
      padding: '8px 18px', fontSize: '13px',
      fontWeight: 600, cursor: 'pointer',
    },
  };

  return (
    <nav style={s.nav}>
      {/* Logo */}
      <div style={s.logo} onClick={() => navigate('/')}>
          <img src={logoIcon} alt="Tripzy" style={{ height: "44px" }} />
          {logoText}
        </div>

     

      {/* Action Buttons */}
      <div style={s.actions}>
        {user.role ? (
          <button style={s.loginBtn} onClick={handleLogout}>
            Log Out
          </button>
        ) : (
          <>
            <button style={s.loginBtn} onClick={() => navigate('/login')}>
              {loginLabel}
            </button>
            <button style={s.joinBtn}>
              {joinLabel}
            </button>
          </>
        )}
      </div>
    </nav>
  );
}


