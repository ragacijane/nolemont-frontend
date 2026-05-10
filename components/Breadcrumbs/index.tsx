import React from 'react';
import { Typography, Breadcrumbs, Link, Stack } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';

/**
 * Interface for individual breadcrumb items
 * @category Components
 */
interface BreadcrumbItem {
  /** Display name of the breadcrumb item */
  name: string;
  /** Optional link URL for the breadcrumb item */
  link?: string;
}

/**
 * Props for the BreadcrumbComponent
 * @category Components
 */
interface ProfileProps {
  /** Data object containing page information and breadcrumbs */
  data: {
    /** Page title/name to display */
    name: string;
    /** Optional array of breadcrumb items for navigation */
    breadcrumbs?: BreadcrumbItem[];
  };
}

/**
 * Breadcrumb navigation component that displays the current page location
 * and provides navigation links to parent pages.
 *
 * Features:
 * - Displays page title prominently
 * - Shows navigation breadcrumbs with home icon
 * - Responsive design with Material-UI components
 * - Supports custom breadcrumb items with optional links
 *
 * @param data - Object containing page name and optional breadcrumb items
 * @returns React component for breadcrumb navigation
 *
 * @category Components
 * @example
 * ```tsx
 * <BreadcrumbComponent
 *   data={{
 *     name: "User Management",
 *     breadcrumbs: [
 *       { name: "Dashboard", link: "/dashboard" },
 *       { name: "Users", link: "/users" }
 *     ]
 *   }}
 * />
 * ```
 */
const BreadcrumbComponent: React.FC<ProfileProps> = ({ data }) => {
  const { name, breadcrumbs } = data;

  return (
    <div className="mb-8 bg-primary-50 rounded-lg p-8">
      <div className="mb-4">
        <Typography variant="h5" style={{ fontWeight: 'bold' }}>
          {name}
        </Typography>
      </div>
      <Stack spacing={2}>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link underline="hover" color="inherit" href="/">
            <HomeOutlinedIcon />
          </Link>

          {breadcrumbs
            ? breadcrumbs.map((item, index) => (
                <Link
                  underline="none"
                  color="inherit"
                  href={item.link || '#'}
                  key={index}
                >
                  <Typography color="text.primary">{item.name}</Typography>
                </Link>
              ))
            : ''}
          <Typography color="text.primary">{name}</Typography>
        </Breadcrumbs>
      </Stack>
    </div>
  );
};

export default BreadcrumbComponent;
