import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Bell,
  Brain,
  Dumbbell,
  Home,
  LogOut,
  Target,
  Trophy,
  User,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

const navigation = [
  { name: 'Home', path: '/home', icon: Home },
  { name: 'Train', path: '/train', icon: Dumbbell },
  { name: 'My Plan', path: '/plan', icon: Target },
  { name: 'Analyze', path: '/analyze', icon: Brain },
  { name: 'Progress', path: '/progress', icon: BarChart3 },
  { name: 'Leaderboards', path: '/leaderboards', icon: Trophy },
  { name: 'Challenges', path: '/challenges', icon: Activity },
]

export default function AppLayout() {
  const navigate = useNavigate()

  async function handleLogout() {
    console.log('Logout button clicked')

    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout failed:', error)
      return
    }

    console.log('Logout successful')

    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>

          <div>
            <strong>SHOTDNA</strong>
            <span>PERFORMANCE</span>
          </div>
        </div>

        <nav className="desktop-nav">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <User size={19} />
            <span>Profile</span>
          </NavLink>

          <button
            type="button"
            className="nav-item logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-label">
              SHOTDNA PERFORMANCE
            </span>

            <p>Good afternoon, Mukh</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              aria-label="Notifications"
              className="icon-button"
            >
              <Bell size={20} />
            </button>

            <div className="avatar">MG</div>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="mobile-nav">
        <MobileLink to="/home" icon={Home} label="Home" />
        <MobileLink to="/train" icon={Dumbbell} label="Train" />
        <MobileLink to="/plan" icon={Target} label="Plan" />
        <MobileLink to="/progress" icon={BarChart3} label="Progress" />
        <MobileLink to="/profile" icon={User} label="Profile" />
      </nav>
    </div>
  )
}

function MobileLink({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `mobile-nav-item ${isActive ? 'active' : ''}`
      }
    >
      <Icon size={20} />
      <span>{label}</span>
    </NavLink>
  )
}