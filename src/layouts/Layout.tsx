import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary/ErrorBoundary';
import { Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { Menu, MenuItem, ListItemIcon, ListItemText, Badge, Box, CircularProgress } from '@mui/material';
import { TopNav } from '../components/UI/TopNav';
import { Sidebar, BottomTab } from '../components/UI/Sidebar';
import type { SidebarItem, SidebarTodayCard } from '../components/UI/Sidebar';
import { useQuery } from '@tanstack/react-query';
import { queries } from '../services/queries';
import { useThemeContext } from '../contexts/ThemeContext';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import SettingsIcon from '@mui/icons-material/Settings';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import WorkIcon from '@mui/icons-material/Work';
import DescriptionIcon from '@mui/icons-material/Description';
import BusinessIcon from '@mui/icons-material/Business';
import BuildIcon from '@mui/icons-material/Build';
import CategoryIcon from '@mui/icons-material/Category';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AssignmentIcon from '@mui/icons-material/Assignment';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Loader } from '../components/UI/Loader';
import { loginPathFor } from '../utils/authFlow';
import { SubscriptionBanner } from '../components/UI/SubscriptionBanner';
import { UpgradePrompt } from '../components/UI/UpgradePrompt';
import { UsageWarningBanner } from '../components/UI/UsageWarningBanner';
import { NotificationDropdown, resolveNotificationTargetUrl } from '../components/UI/NotificationList';
import type { INotification } from '../components/UI/NotificationList';
import { mapNotificationToItem } from '../components/UI/NotificationList/mapNotification';
import { companyService } from '../services/api/company';
import { useSessionRestore } from '../hooks/useSessionRestore';
import { useSubscription } from '../contexts/SubscriptionContext';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useSnackbar } from '../contexts/SnackbarContext';
import { isWorkerRole } from '../utils/roles';
import { SubscriptionStatusResponseStatusEnum } from '../../workflow-api';
import * as S from './Layout.styles';
import { Place } from '@mui/icons-material';

/**
 * Right actions component with profile menu
 */
const RightActions = ({
  userInitials = 'U',
  isWorker = false,
  onLogout,
  onViewProfile,
  onViewSettings,
}: {
  userInitials?: string;
  isWorker?: boolean;
  onLogout: () => void;
  onViewProfile: () => void;
  onViewSettings: () => void;
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleViewProfile = () => {
    handleClose();
    onViewProfile();
  };

  const handleLogout = () => {
    handleClose();
    onLogout();
  };

  return (
    <S.RightActionsContainer>
      <S.UserAvatar
        role="button"
        aria-label="User profile"
        aria-controls={open ? 'profile-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        tabIndex={0}
        onClick={handleClick}
      >
        {userInitials}
      </S.UserAvatar>

      <Menu
        id="profile-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        sx={S.menuSx}
      >
        <MenuItem onClick={handleViewProfile}>
          <ListItemIcon>
            <AccountCircleIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{isWorker ? 'My Profile' : 'Company Profile'}</ListItemText>
        </MenuItem>
        {!isWorker && (
          <MenuItem
            onClick={() => {
              handleClose();
              onViewSettings();
            }}
          >
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Settings</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </S.RightActionsContainer>
  );
};

/**
 * Search box in the top bar. Searches jobs by customer, client, address or reference
 * and opens the Jobs page with the results.
 */
const TopBarSearch = () => {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/company/jobs?search=${encodeURIComponent(q)}` : '/company/jobs');
  };
  return (
    <Box
      component="form"
      role="search"
      onSubmit={submit}
      sx={{
        display: { xs: 'none', md: 'flex' },
        alignItems: 'center',
        gap: 1,
        width: { md: 280, lg: 380 },
        height: 40,
        px: 1.5,
        borderRadius: '10px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.default',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        '&:focus-within': { borderColor: 'text.secondary', boxShadow: '0 0 0 3px rgba(119,226,13,0.25)' },
      }}
    >
      <SearchRoundedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
      <Box
        component="input"
        type="search"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
        placeholder="Search jobs by customer, address or number"
        aria-label="Search jobs"
        sx={{
          flex: 1,
          minWidth: 0,
          border: 0,
          outline: 'none',
          bgcolor: 'transparent',
          color: 'text.primary',
          font: 'inherit',
          fontSize: 14,
          '&::placeholder': { color: 'text.secondary', opacity: 1 },
        }}
      />
    </Box>
  );
};

/**
 * Notification bell with unread badge and dropdown, wired to NotificationContext.
 */
const NotificationBell = () => {
  const { unreadCount, recent, markAsRead, markAllAsRead } = useNotifications();
  const { userRole } = useAuth();
  const { showInfo } = useSnackbar();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isWorker = isWorkerRole(userRole);

  const findSource = (id: string) => recent.find((n) => String(n.id) === id);

  const handleItemAction = (item: INotification) => {
    const source = findSource(item.id);
    if (source?.id !== undefined) {
      markAsRead(source.id);
    }
    setOpen(false);

    const { url, unresolved } = resolveNotificationTargetUrl(source ?? {}, isWorker);
    if (url) {
      navigate(url);
    } else if (unresolved) {
      showInfo("Marked as read — a direct link to this isn't available yet.");
    }
  };

  return (
    <NotificationDropdown
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      notifications={recent.map(mapNotificationToItem)}
      showMarkAllRead
      onMarkAllRead={() => markAllAsRead()}
      onViewClick={handleItemAction}
      onMarkAsRead={(id) => {
        const source = findSource(id);
        if (source?.id !== undefined) {
          markAsRead(source.id);
        }
      }}
      footer={
        <Box
          component="button"
          type="button"
          onClick={() => {
            setOpen(false);
            navigate('/notifications');
          }}
          sx={{
            border: 'none',
            background: 'transparent',
            padding: 0,
            fontSize: '0.8125rem',
            fontWeight: 600,
            fontFamily: 'Manrope, sans-serif',
            color: 'primary.main',
            cursor: 'pointer',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          View all notifications
        </Box>
      }
      trigger={
        <S.ActionButton role="button" aria-label="Notifications">
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <NotificationsOutlinedIcon fontSize="small" />
          </Badge>
        </S.ActionButton>
      }
    />
  );
};

/**
 * Layout Component
 *
 * Persistent layout wrapper that contains:
 * - Sidebar navigation (persists across route changes)
 * - TopNav with search and actions (persists across route changes)
 * - Outlet for page content (changes based on route)
 *
 * This component uses React Router's Outlet to render child pages
 * without reloading the sidebar or topnav.
 *
 * @example
 * ```tsx
 * // In App.tsx
 * <Routes>
 *   <Route element={<Layout />}>
 *     <Route path="/company" element={<DashboardPage />} />
 *     <Route path="/company/workers" element={<WorkersPage />} />
 *     <Route path="/company/jobs" element={<JobsPage />} />
 *   </Route>
 * </Routes>
 * ```
 */
export const Layout: React.FC = () => {
  // On phones the sidebar is a slide-in drawer, so it starts closed there
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width:599.95px)').matches
  );
  const navigate = useNavigate();
  const location = useLocation();

  // Wait for session restoration before rendering protected content
  const { isRestoring, hasSession } = useSessionRestore();
  const { status: subscriptionStatus, refresh: refreshSubscription } = useSubscription();
  const { userRole, logout } = useAuth();

  // Re-fetch subscription status once session is confirmed — handles post-login race condition
  useEffect(() => {
    if (!isRestoring && hasSession) {
      refreshSubscription();
    }
  }, [isRestoring, hasSession, refreshSubscription]);

  const trialDaysLeft = useMemo(() => {
    if (subscriptionStatus?.status !== SubscriptionStatusResponseStatusEnum.Trial) return null;
    if (!subscriptionStatus.trialEndsAt) return null;
    return Math.ceil((new Date(subscriptionStatus.trialEndsAt).getTime() - Date.now()) / 86_400_000);
  }, [subscriptionStatus]);

  const roleInitials = useMemo(() => {
    if (!userRole) return 'U';
    return userRole.replace('ROLE_', '').substring(0, 2).toUpperCase();
  }, [userRole]);

  const isWorker = isWorkerRole(userRole);

  const [userInitials, setUserInitials] = useState(roleInitials);

  // Update initials from company name once profile loads (company users only)
  useEffect(() => {
    if (isWorker) return;
    companyService
      .getProfile()
      .then((response) => {
        const name = response.data.name;
        if (name) {
          const words = name.trim().split(/\s+/);
          const initials =
            words.length >= 2 ? (words[0][0] + words[1][0]).toUpperCase() : name.substring(0, 2).toUpperCase();
          setUserInitials(initials);
        }
      })
      .catch(() => {
        // Keep role-based initials if profile fetch fails
      });
  }, [isWorker]);

  // Navigate to profile (company has a profile page; worker goes to dashboard)
  const handleViewProfile = () => {
    if (isWorker) {
      navigate('/worker/profile');
    } else {
      navigate('/company/profile');
    }
  };

  // Navigate to settings
  const handleViewSettings = () => {
    if (isWorker) {
      navigate('/worker');
    } else {
      navigate('/company/settings');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      navigate('/login');
    }
  };

  /**
   * Sidebar items with their icons
   * Links are handled in Sidebar component using React Router Link
   */
  // Switch for the sidebar's live data (Today card + menu counts). It is off for now
  // so the menu adds no extra requests. Set to true to show them again.
  const SHOW_SIDEBAR_LIVE_DATA = false;

  // Menu counts: only company accounts, loaded after the page shows and cached for a minute
  const countsEnabled = SHOW_SIDEBAR_LIVE_DATA && hasSession && !isWorker;
  const jobStatsQuery = useQuery({ ...queries.jobStats(), enabled: countsEnabled });
  const invitationCountQuery = useQuery({ ...queries.pendingInvitationCount(), enabled: countsEnabled });
  const leaveCountQuery = useQuery({ ...queries.pendingLeaveRequestCount(), enabled: countsEnabled });
  const newJobsCount = SHOW_SIDEBAR_LIVE_DATA ? (jobStatsQuery.data?.newJobs ?? 0) : 0;
  const invitationCount = SHOW_SIDEBAR_LIVE_DATA ? (invitationCountQuery.data ?? 0) : 0;
  const leaveCount = SHOW_SIDEBAR_LIVE_DATA ? (leaveCountQuery.data ?? 0) : 0;

  // Plainer menu names for non-technical users (Workers -> Team, and so on).
  // Set USE_PLAIN_MENU_NAMES to false to go back to the original names.
  const USE_PLAIN_MENU_NAMES = true;
  const plain = (plainName: string, original: string) => (USE_PLAIN_MENU_NAMES ? plainName : original);

  const companySidebarItems: SidebarItem[] = [
    { id: 'dashboard', group: 'Work', label: 'Dashboard', icon: <DashboardIcon />, href: '/company' },
    {
      id: 'jobs',
      group: 'Work',
      label: 'Jobs',
      count: newJobsCount,
      icon: <WorkIcon />,
      children: [
        { id: 'jobs-list', label: 'All Jobs', icon: <WorkIcon />, href: '/company/jobs' },
        {
          id: 'templates',
          label: plain('Job templates', 'Templates'),
          altLabel: 'Templates',
          icon: <DescriptionIcon />,
          href: '/company/jobs/templates',
        },
        { id: 'workflows', label: 'Workfloow', icon: <AccountTreeIcon />, href: '/company/workflows' },
      ],
    },
    {
      id: 'maps',
      group: 'Work',
      label: plain('Map', 'Maps'),
      altLabel: 'Maps',
      icon: <Place />,
      href: '/company/maps',
    },
    { id: 'customers', group: 'People', label: 'Customers', icon: <PersonIcon />, href: '/company/customers' },
    { id: 'clients', group: 'People', label: 'Clients', icon: <BusinessIcon />, href: '/company/clients' },
    {
      id: 'workers',
      group: 'People',
      label: plain('Team', 'Workers'),
      altLabel: 'Workers',
      count: invitationCount + leaveCount,
      countTone: 'attention',
      icon: <PeopleIcon />,
      children: [
        {
          id: 'workers-list',
          label: plain('All team members', 'All Workers'),
          altLabel: 'All Workers',
          icon: <PeopleIcon />,
          href: '/company/workers',
        },
        {
          id: 'invitations',
          label: 'Invitations',
          icon: <MailOutlineIcon />,
          href: '/company/invitations',
          count: invitationCount,
          countTone: 'attention',
        },
        {
          id: 'compliance',
          label: plain('Certificates and checks', 'Compliance'),
          altLabel: 'Compliance',
          icon: <VerifiedUserOutlinedIcon />,
          href: '/company/compliance',
        },
        {
          id: 'leave-requests',
          label: plain('Time off', 'Leave Requests'),
          altLabel: 'Leave Requests',
          icon: <EventAvailableOutlinedIcon />,
          href: '/company/leave-requests',
          count: leaveCount,
          countTone: 'attention',
        },
      ],
    },
    {
      id: 'assets',
      group: 'Resources',
      label: plain('Equipment', 'Assets'),
      altLabel: 'Assets',
      icon: <BuildIcon />,
      children: [
        {
          id: 'assets-list',
          label: plain('All equipment', 'All Assets'),
          altLabel: 'All Assets',
          icon: <BuildIcon />,
          href: '/company/assets',
        },
        {
          id: 'asset-groups',
          label: plain('Equipment groups', 'Asset Groups'),
          altLabel: 'Asset Groups',
          icon: <CategoryIcon />,
          href: '/company/assets/groups',
        },
      ],
    },
    {
      id: 'line-items',
      group: 'Resources',
      label: plain('Price list', 'Line Items'),
      altLabel: 'Line Items',
      icon: <ListAltIcon />,
      href: '/company/line-items',
    },
    { id: 'forms', group: 'Resources', label: 'Forms', icon: <DescriptionOutlinedIcon />, href: '/company/forms' },
  ];

  const workerSidebarItems: SidebarItem[] = [
    { id: 'worker-dashboard', label: 'Task Overview', icon: <DashboardIcon />, href: '/worker' },
    { id: 'worker-job-workflows', label: 'My Workflows', icon: <AccountTreeIcon />, href: '/worker/job-workflows' },
    { id: 'worker-steps', label: 'My Tasks', icon: <AssignmentIcon />, href: '/worker/steps' },
    { id: 'worker-assets', label: 'My Assets', icon: <BuildOutlinedIcon />, href: '/worker/assets' },
    { id: 'worker-forms', label: 'My Forms', icon: <DescriptionOutlinedIcon />, href: '/worker/forms' },
    { id: 'worker-profile', label: 'My Profile', icon: <PersonIcon />, href: '/worker/profile' },
  ];

  const sidebarItems: SidebarItem[] = isWorker ? workerSidebarItems : companySidebarItems;

  // "Today" card: jobs created today (uses the job list's created date, no extra backend)
  const todayJobsQuery = useQuery({
    ...queries.newestJobs(50),
    enabled: SHOW_SIDEBAR_LIVE_DATA && hasSession && !isWorker,
  });
  const todayCard = useMemo<SidebarTodayCard | undefined>(() => {
    if (isWorker || !todayJobsQuery.data) return undefined;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const count = todayJobsQuery.data.filter((job) => job.createdAt && new Date(job.createdAt) >= startOfToday).length;
    const summary = count === 0 ? 'No new jobs yet' : `${count} new job${count === 1 ? '' : 's'}`;
    return { summary, count, href: '/company/jobs?created=today' };
  }, [isWorker, todayJobsQuery.data]);

  // The menu's light/dark switch changes the whole app (same setting as Settings > Theme)
  const { mode: colorMode, toggleColorMode } = useThemeContext();
  const handleSidebarToneChange = (tone: 'light' | 'dark') => {
    if (tone !== colorMode) toggleColorMode();
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // Show loader while restoring session
  if (isRestoring) {
    return <Loader />;
  }

  // Redirect to login if no session after restoration
  if (!hasSession) {
    return <Navigate to={loginPathFor(location)} replace />;
  }

  return (
    <S.PageWrapper>
      {/* Persistent Sidebar */}
      <Sidebar
        items={sidebarItems}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        subtitle={isWorker ? 'Worker' : 'Company'}
        todayCard={todayCard}
        tone={colorMode}
        onToneChange={handleSidebarToneChange}
      />

      {/* Mobile Bottom Tab Navigation */}
      <BottomTab items={sidebarItems} />

      {/* Right Section: TopNav + MainContent */}
      <S.PageRightSection>
        {/* Persistent TopNav */}
        <TopNav
          isCollapsed={isSidebarCollapsed}
          searchContent={isWorker ? undefined : <TopBarSearch />}
          rightContent={
            <>
              <NotificationBell />
              {trialDaysLeft !== null && (
                <S.TrialBadge>
                  <S.TrialBadgeIcon aria-hidden="true">
                    <HourglassBottomRoundedIcon />
                  </S.TrialBadgeIcon>
                  <S.TrialBadgeText>
                    {trialDaysLeft > 0
                      ? `${trialDaysLeft} day${trialDaysLeft !== 1 ? 's' : ''} left in your trial`
                      : 'Your trial ends today'}
                  </S.TrialBadgeText>
                  <S.TrialUpgradeButton onClick={() => navigate('/subscribe')}>Choose a plan</S.TrialUpgradeButton>
                </S.TrialBadge>
              )}
              <RightActions
                userInitials={userInitials}
                isWorker={isWorker}
                onLogout={handleLogout}
                onViewProfile={handleViewProfile}
                onViewSettings={handleViewSettings}
              />
            </>
          }
          onToggleSidebar={handleToggleSidebar}
        />

        {/* Subscription status banner — visible for non-active company accounts */}
        <SubscriptionBanner />
        {!isWorker && <UsageWarningBanner />}
        <UpgradePrompt />

        {/* Dynamic Content Area - Changes based on route */}
        <S.MainContent>
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense
              fallback={
                <div role="status" aria-label="Loading" style={{ display: 'grid', placeItems: 'center', minHeight: '40vh' }}>
                  <CircularProgress />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </S.MainContent>
      </S.PageRightSection>
    </S.PageWrapper>
  );
};

export default Layout;
