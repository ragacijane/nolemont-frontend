import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import { useTranslation } from 'react-i18next';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import { Typography } from '@mui/material';
import { useCapabilities } from '@/components/auth/useCapabilities';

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
 * - Collapsible sidebar with smooth animations
 * - Active route highlighting
 * - Internationalized navigation labels
 * - Click outside to close functionality
 * - ESC key to close functionality
 * - Persistent sidebar state in localStorage
 * - Company branding with logo
 * - Navigation to Dashboard, Users, and Roles sections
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
  const pathname = usePathname() || '';
  const capabilities = useCapabilities();

  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const sidebar = useRef<HTMLDivElement | null>(null);

  let storedSidebarExpanded = 'true';
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true'
  );

  // close on click outside
  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      if (!sidebar.current || !triggerAnchorRef.current) return;
      if (
        sidebarOpen &&
        !sidebar.current.contains(event.target as Node) &&
        !triggerAnchorRef.current.contains(event.target as Node)
      ) {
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
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.toString());
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded');
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded');
    }
  }, [sidebarExpanded]);

  const navigationItems = [
    {
      href: '/actors',
      icon: <BusinessOutlinedIcon />,
      isActive: pathname.includes('/actors'),
      label: t('actors.actors'),
      isAllowed: capabilities.canViewActors,
    },
    {
      href: '/users',
      icon: <ManageAccountsOutlinedIcon />,
      isActive: pathname.includes('/users'),
      label: t('users.users'),
      isAllowed: capabilities.canViewUsers,
    },
    {
      href: '/products',
      icon: <Inventory2OutlinedIcon />,
      isActive: pathname.includes('/products'),
      label: t('products.products'),
      isAllowed: capabilities.canViewProducts,
    },
    {
      href: '/passports',
      icon: <BadgeOutlinedIcon />,
      isActive: pathname.includes('/passports'),
      label: t('passports.passports'),
      isAllowed: capabilities.canViewPassports,
    },
    {
      href: '/roles',
      icon: <AdminPanelSettingsOutlinedIcon />,
      isActive: pathname.includes('/roles'),
      label: t('roles.roles'),
      isAllowed: capabilities.canViewRoles,
    },
  ];

  return (
    <aside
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
              src={'/images/logo/zl-lab.png'}
              alt="Logo"
            />
          </Link>
          <Typography>Zentrix Lab</Typography>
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
            {/* <!-- Menu Item Dashboard --> */}
            <li>
              <Link
                href="/"
                className={`group relative flex items-center gap-2.5 rounded-xs py-2 px-4 text-gray-800 duration-300 ease-in-out hover:bg-primary-50 hover:rounded-lg hover:text-primary-600 ${
                  pathname.endsWith('/')
                    ? 'active bg-primary-50 rounded-lg text-primary-600 font-medium'
                    : ''
                }`}
              >
                <DashboardOutlinedIcon />
                {t('sidebar.dashboard')}
              </Link>
            </li>
          </ul>
          {/* <!-- Others Group --> */}
          <div>
            <h3 className="mb-4 ml-4 text-sm font-bold text-gray-900 uppercase">
              {t('general.administration')}
            </h3>

            <ul className="mb-6 flex flex-col gap-1.5">
              {navigationItems
                .filter(item => item.isAllowed)
                .map(item => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`group relative flex items-center gap-2.5 rounded-xs py-2 px-4 text-gray-800 duration-300 ease-in-out hover:bg-primary-50 hover:rounded-lg hover:text-primary-600 ${
                        item.isActive
                          ? 'active bg-primary-50 rounded-lg text-primary-600 font-medium'
                          : ''
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </nav>
        {/* <!-- Sidebar Menu --> */}
      </div>
    </aside>
  );
};

export default Sidebar;
