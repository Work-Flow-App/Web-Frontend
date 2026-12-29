import type { ReactNode } from 'react';
import type { SxProps, Theme } from '@mui/material';

/**
 * Represents a single sidebar navigation item
 */
export interface SidebarItem {
  /**
   * Unique identifier for the sidebar item
   */
  id: string;

  /**
   * Display label for the item
   */
  label: string;

  /**
   * Optional icon component (ReactNode)
   */
  icon?: ReactNode;

  /**
   * Optional URL for React Router Link navigation
   * If provided, clicking the item will navigate to this route
   */
  href?: string;

  /**
   * Callback when item is clicked
   */
  onClick?: () => void;

  /**
   * Optional child items for submenu
   */
  children?: SidebarItem[];

  /**
   * Optional section heading this item belongs to (e.g. "Work", "People").
   * A heading is shown above the first item of each new group.
   */
  group?: string;

  /**
   * The menu's original name when `label` is a plainer one. Only used so quick search still finds it.
   */
  altLabel?: string;

  /**
   * Optional number shown as a small pill (e.g. new jobs, waiting invitations).
   * Hidden when zero or undefined.
   */
  count?: number;

  /**
   * Use the amber "needs attention" tone instead of the default dark pill
   */
  countTone?: 'default' | 'attention';
}

/**
 * Props for the Sidebar component
 */
export interface SidebarProps {
  /**
   * Array of sidebar navigation items
   */
  items: SidebarItem[];

  /**
   * Currently active item id
   */
  activeItemId?: string;

  /**
   * Callback when item is clicked
   */
  onItemClick?: (itemId: string) => void;

  /**
   * Whether the sidebar is collapsed
   */
  isCollapsed?: boolean;

  /**
   * Callback when collapse/expand toggle is clicked
   */
  onToggleCollapse?: () => void;

  /**
   * Custom className
   */
  className?: string;

  /**
   * Custom sx props for Material-UI styling
   */
  sx?: SxProps<Theme>;

  /**
   * Optional subtitle shown next to the brand name on mobile (e.g. "Worker", "Company")
   */
  subtitle?: string;

  /**
   * Optional "Today" shortcut card shown above the menu
   */
  todayCard?: SidebarTodayCard;

  /**
   * Light (default) or dark menu colours
   */
  tone?: 'light' | 'dark';

  /**
   * Called when the person switches between the light and dark menu
   */
  onToneChange?: (tone: 'light' | 'dark') => void;
}

/**
 * Summary shown in the sidebar's "Today" card
 */
export interface SidebarTodayCard {
  /** Short line under "Today", e.g. "3 new jobs" */
  summary: string;
  /** Number of items today (shown as a dot when above zero) */
  count: number;
  /** Where the card links to */
  href: string;
}
