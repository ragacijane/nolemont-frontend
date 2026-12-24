import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import { useTranslation } from 'react-i18next';
import { getRoutePermission } from '@/app/nolemont/utils/access';
import { usePermissions } from '@/components/auth/usePermissions';

/**
 * Props for the Sidebar component
 * @category Components
 */
interface SidebarProps {
  /** Controls whether the sidebar is open or closed */
  sidebarOpen: boolean;
  /** Function to toggle sidebar open/closed state */
  setSidebarOpen: (isOpen: boolean) => void;
}

/**
 * Main navigation sidebar component for the dashboard.
 *
 * Features:
 * - Responsive design with mobile support
 * - Active route highlighting
 * - Internationalized navigation labels
 * - Click outside to close functionality
 * - ESC key to close functionality
 * - Company branding with logo
 * - Unified application navigation
 *
 * @param sidebarOpen - Controls sidebar visibility
 * @param setSidebarOpen - Function to toggle sidebar state
 * @returns React component for main navigation sidebar
 *
 * @category Components
 * @example
 * ```tsx
 * const [sidebarOpen, setSidebarOpen] = useState(false);
 *
 * <Sidebar
 *   sidebarOpen={sidebarOpen}
 *   setSidebarOpen={setSidebarOpen}
 * />
 * ```
 */
const Sidebar = ({ sidebarOpen, setSidebarOpen }: SidebarProps) => {
  const { t } = useTranslation();
  const { can } = usePermissions();
  const pathname = usePathname() || '';
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const sidebar = useRef<HTMLDivElement | null>(null);

  // close on click outside
  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      if (!sidebar.current) return;
      if (sidebarOpen && !sidebar.current.contains(event.target as Node)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('click', clickHandler);
    return () => {
      document.removeEventListener('click', clickHandler);
    };
  }, [setSidebarOpen, sidebarOpen]);

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ key }: KeyboardEvent) => {
      if (!sidebarOpen || key !== 'Escape') return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  }, [setSidebarOpen, sidebarOpen]);

  const navigationItems = [
    {
      href: '/',
      icon: <DashboardOutlinedIcon />,
      label: t('sidebar.dashboard'),
    },
    {
      href: '/tools',
      icon: <Inventory2OutlinedIcon />,
      label: t('sidebar.tools'),
    },
    {
      href: '/transfers',
      icon: <SwapHorizRoundedIcon />,
      label: t('sidebar.transfers'),
    },
    {
      href: '/delivery-notes',
      icon: <DescriptionOutlinedIcon />,
      label: t('sidebar.delivery_notes'),
    },
    {
      href: '/locations',
      icon: <PlaceOutlinedIcon />,
      label: t('sidebar.locations'),
    },
    {
      href: '/categories',
      icon: <CategoryOutlinedIcon />,
      label: t('sidebar.categories'),
    },
    {
      href: '/users',
      icon: <PeopleAltOutlinedIcon />,
      label: t('sidebar.users'),
    },
  ].filter(item => {
    const permission = getRoutePermission(item.href);
    return !permission || can(permission);
  });

  return (
    <aside
      id="sidebar"
      ref={sidebar}
      className={`absolute left-0 top-0 z-9999 flex h-screen w-72.5 flex-col bg-gray-100 overflow-y-hidden duration-300 ease-linear lg:static lg:translate-x-0 border-r border-stroke border ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* <!-- SIDEBAR HEADER --> */}
      <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5">
        <div className="flex items-center">
          <Link href="/">
            <Image
              width={66}
              height={44}
              src={'/images/logo/NoleMont-Logo-133x90.png'}
              alt="Logo"
            />
          </Link>
        </div>

        <button
          ref={triggerButtonRef}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-controls="sidebar"
          aria-expanded={sidebarOpen}
          className="block lg:hidden"
        >
          <svg
            className="fill-current"
            width="20"
            height="18"
            viewBox="0 0 20 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 8.175H2.98748L9.36248 1.6875C9.69998 1.35 9.69998 0.825 9.36248 0.4875C9.02498 0.15 8.49998 0.15 8.16248 0.4875L0.399976 8.3625C0.0624756 8.7 0.0624756 9.225 0.399976 9.5625L8.16248 17.4375C8.31248 17.5875 8.53748 17.7 8.76248 17.7C8.98748 17.7 9.17498 17.625 9.36248 17.475C9.69998 17.1375 9.69998 16.6125 9.36248 16.275L3.02498 9.8625H19C19.45 9.8625 19.825 9.4875 19.825 9.0375C19.825 8.55 19.45 8.175 19 8.175Z"
              fill=""
            />
          </svg>
        </button>
      </div>
      {/* <!-- SIDEBAR HEADER --> */}

      <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
        {/* <!-- Sidebar Menu --> */}
        <nav className="mt-5 py-4 px-4 lg:px-6">
          <ul className="mb-6 flex flex-col gap-1.5">
            {navigationItems.map(item => {
              const isActive =
                item.href === '/'
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group relative flex items-center gap-2.5 rounded-xs py-2 px-4 text-gray-800 duration-300 ease-in-out hover:bg-primary-50 hover:rounded-lg hover:text-primary-600 ${
                      isActive
                        ? 'active bg-primary-50 rounded-lg text-primary-600 font-medium'
                        : ''
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* <!-- Sidebar Menu --> */}
      </div>
    </aside>
  );
};

export default Sidebar;
