import { NavLink, Outlet } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Bell,
  Brain,
  Dumbbell,
  Home,
  Target,
  Trophy,
  User,
} from 'lucide-react'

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

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `nav-item profile-link ${isActive ? 'active' : ''}`
          }
        >
          <User size={19} />
          <span>Profile</span>
        </NavLink>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-label">SHOTDNA PERFORMANCE</span>
            <p>Good afternoon, Mukh</p>
          </div>

          <div className="topbar-actions">
            <button aria-label="Notifications" className="icon-button">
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