import Link from 'next/link';
import Image from 'next/image';
import DropdownUser from './DropdownUser';

/**
 * Props for the Header component
 * @category Components
 */
interface HeaderProps {
  /** Controls whether the sidebar is open or closed */
  sidebarOpen: string | boolean | undefined;
  /** Function to toggle sidebar open/closed state */
  setSidebarOpen: (isOpen: boolean) => void;
}

/**
 * Main header component for the dashboard application.
 *
 * Features:
 * - Sticky positioning with drop shadow
 * - Responsive design with mobile hamburger menu
 * - Animated hamburger menu toggle
 * - User dropdown menu integration
 * - Company logo display
 * - Mobile-optimized layout
 *
 * @param sidebarOpen - Controls sidebar visibility state
 * @param setSidebarOpen - Function to toggle sidebar state
 * @returns React component for main application header
 *
 * @category Components
 * @example
 * ```tsx
 * const [sidebarOpen, setSidebarOpen] = useState(false);
 *
 * <Header
 *   sidebarOpen={sidebarOpen}
 *   setSidebarOpen={setSidebarOpen}
 * />
 * ```
 */
const Header = (props: HeaderProps) => {
  return (
    <header className="sticky top-0 z-999 flex w-full drop-shadow-1 bg-white">
      <div className="flex grow items-center justify-between px-4 py-4 shadow-2 md:px-6 2xl:px-11 ">
        <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
          {/* <!-- Hamburger Toggle BTN --> */}
          <button
            aria-controls="sidebar"
            onClick={e => {
              e.stopPropagation();
              props.setSidebarOpen(!props.sidebarOpen);
            }}
            className="z-99999 block rounded-xs border border-stroke bg-white p-1.5 shadow-xs dark:border-strokedark dark:bg-boxdark lg:hidden"
          >
            <span className="relative block h-5.5 w-5.5 cursor-pointer">
              <span className="du-block absolute right-0 h-full w-full">
                <span
                  className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-xs bg-black delay-[0] duration-200 ease-in-out dark:bg-white ${
                    !props.sidebarOpen && 'w-full! delay-300'
                  }`}
                ></span>
                <span
                  className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-xs bg-black delay-150 duration-200 ease-in-out dark:bg-white ${
                    !props.sidebarOpen && 'delay-400 w-full!'
                  }`}
                ></span>
                <span
                  className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-xs bg-black delay-200 duration-200 ease-in-out dark:bg-white ${
                    !props.sidebarOpen && 'w-full! delay-500'
                  }`}
                ></span>
              </span>
              <span className="absolute right-0 h-full w-full rotate-45">
                <span
                  className={`absolute left-2.5 top-0 block h-full w-0.5 rounded-xs bg-black delay-300 duration-200 ease-in-out dark:bg-white ${
                    !props.sidebarOpen && 'h-0! delay-[0]!'
                  }`}
                ></span>
                <span
                  className={`delay-400 absolute left-0 top-2.5 block h-0.5 w-full rounded-xs bg-black duration-200 ease-in-out dark:bg-white ${
                    !props.sidebarOpen && 'h-0! delay-200!'
                  }`}
                ></span>
              </span>
            </span>
          </button>
          {/* <!-- Hamburger Toggle BTN --> */}

          <Link className="block shrink-0 lg:hidden" href="/">
            <Image
              width={32}
              height={32}
              src={'/images/logo/NoleMont-Logo-133x90.png'}
              alt="Logo"
            />
          </Link>
        </div>
        <div className="ml-auto flex items-center gap-3 2xsm:gap-7">
          <DropdownUser />
        </div>
      </div>
    </header>
  );
};

export default Header;
