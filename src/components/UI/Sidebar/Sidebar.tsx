import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Collapse, Popover, List, ListItemText } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import {
  SidebarWrapper,
  SidebarItemButton,
  SidebarParentItemButton,
  SidebarChildItemButton,
  IconWrapper,
  SidebarLogoSectionFlat,
  SidebarBackdrop,
  SidebarDesktopLogoRow,
  SidebarMobileHeader,
  SidebarMobileBrand,
  SidebarCloseButton,
  SidebarCollapsedLogoRow,
  SidebarNavItemWrapper,
  SidebarParentItemContent,
  SidebarChildItemsList,
  SidebarNavLink,
  SidebarPopoverContent,
  SidebarPopoverLabel,
  SidebarPopoverListItem,
  SidebarPopoverListIcon,
  SidebarCollapsedLogoSection,
  sidebarPopoverPaperProps,
  sidebarPopoverTextSlotProps,
  SidebarShell,
  SidebarEdgeHandle,
  SidebarGroupLabel,
  SidebarGroupDivider,
  SidebarTodayLink,
  SidebarCountPill,
  SidebarToolsRow,
  SidebarJumpButton,
  SidebarToneButton,
  sidebarDarkSx,
} from './Sidebar.styles';
import type { SidebarProps, SidebarItem } from './Sidebar.types';
import { FloowLogo } from '../FloowLogo/FloowLogo';
import floowAppIcon from '../../../assets/logo/workflowwLogo/floow-app-icon.png';
import { SidebarJumpPalette } from './SidebarJumpPalette';

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  activeItemId,
  onItemClick,
  isCollapsed = false,
  onToggleCollapse,
  className,
  sx,
  todayCard,
  tone = 'light',
  onToneChange,
}) => {
  const isDark = tone === 'dark';
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Ctrl K (or Cmd K) opens the quick search from anywhere
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [popoverAnchor, setPopoverAnchor] = useState<{ el: HTMLElement; item: SidebarItem } | null>(null);

  // Auto-expand parent items when child is active (but allow manual collapse)
  React.useEffect(() => {
    setExpandedItems((prevExpanded) => {
      const newExpanded = new Set(prevExpanded);
      items.forEach((item) => {
        if (item.children) {
          const hasActiveChild = item.children.some((child) => child.href === location.pathname);
          // Only auto-expand when navigating to a child page, don't force expansion for parent page
          if (hasActiveChild) {
            newExpanded.add(item.id);
          }
        }
      });
      return newExpanded;
    });
  }, [location.pathname, items]);

  /**
   * Determine if a sidebar item is active based on:
   * 1. activeItemId prop (for controlled behavior)
   * 2. Current route pathname (for automatic detection)
   */
  const isItemActive = (item: SidebarItem): boolean => {
    if (activeItemId) {
      return activeItemId === item.id;
    }
    if (item.href) {
      return location.pathname === item.href;
    }
    return false;
  };

  /**
   * Check if item or any of its children is active
   */
  const isItemOrChildActive = (item: SidebarItem): boolean => {
    if (isItemActive(item)) return true;
    if (item.children) {
      return item.children.some((child) => isItemOrChildActive(child));
    }
    return false;
  };

  const handleItemClick = (itemId: string) => {
    onItemClick?.(itemId);
  };

  const toggleExpanded = (itemId: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const handleCollapsedParentClick = (event: React.MouseEvent<HTMLElement>, item: SidebarItem) => {
    setPopoverAnchor({ el: event.currentTarget, item });
  };

  const handlePopoverClose = () => {
    setPopoverAnchor(null);
  };

  const renderCount = (item: SidebarItem) =>
    !isCollapsed && item.count && item.count > 0 ? (
      <SidebarCountPill
        className={`sb-count${item.countTone === 'attention' ? ' attention' : ''}`}
        tone={item.countTone}
        aria-label={`${item.count} waiting`}
      >
        {item.count}
      </SidebarCountPill>
    ) : null;

  return (
    <>
      {/* Mobile backdrop - click to close sidebar */}
      <SidebarBackdrop isVisible={!isCollapsed} onClick={onToggleCollapse} role="presentation" />

      <SidebarShell>
        <SidebarEdgeHandle
          type="button"
          isCollapsed={isCollapsed}
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
          title={isCollapsed ? 'Expand menu' : 'Collapse menu'}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14.6 8.2 10.8 12l3.8 3.8" />
          </svg>
        </SidebarEdgeHandle>
        <SidebarWrapper
          isCollapsed={isCollapsed}
          className={className}
          sx={[isDark ? sidebarDarkSx : {}, ...(Array.isArray(sx) ? sx : [sx])]}
        >
          {/* Logo Section - Desktop */}
          {!isCollapsed && (
            <SidebarDesktopLogoRow>
              <SidebarLogoSectionFlat>
                <FloowLogo variant={isDark ? 'white' : 'light'} />
              </SidebarLogoSectionFlat>
            </SidebarDesktopLogoRow>
          )}

          {/* Mobile Header - Logo + Close Button */}
          {!isCollapsed && (
            <SidebarMobileHeader>
              <SidebarMobileBrand>
                <FloowLogo variant={isDark ? 'white' : 'light'} />
              </SidebarMobileBrand>
              <SidebarCloseButton onClick={onToggleCollapse} title="Close Sidebar" aria-label="Close sidebar">
                <CloseIcon />
              </SidebarCloseButton>
            </SidebarMobileHeader>
          )}

          {/* Collapsed State - Show Icon Only */}
          {isCollapsed && (
            <SidebarCollapsedLogoRow>
              <SidebarCollapsedLogoSection>
                <img
                  src={floowAppIcon}
                  alt="Workfloow"
                  width={40}
                  height={40}
                  style={{ display: 'block', width: 40, height: 40, borderRadius: 10 }}
                />
              </SidebarCollapsedLogoSection>
            </SidebarCollapsedLogoRow>
          )}

          {/* Quick search + light/dark switch */}
          <SidebarToolsRow isCollapsed={isCollapsed}>
            <SidebarJumpButton
              type="button"
              className="sb-jump"
              isCollapsed={isCollapsed}
              onClick={() => setPaletteOpen(true)}
              aria-label="Jump to a page (Ctrl K)"
              title="Jump to… (Ctrl K)"
            >
              <SearchIcon />
              {!isCollapsed && (
                <>
                  <span>Jump to…</span>
                  <kbd>Ctrl K</kbd>
                </>
              )}
            </SidebarJumpButton>
            {onToneChange && !isCollapsed && (
              <SidebarToneButton
                type="button"
                className="sb-tone"
                onClick={() => onToneChange(isDark ? 'light' : 'dark')}
                aria-label={isDark ? 'Switch to light menu' : 'Switch to dark menu'}
                title={isDark ? 'Light menu' : 'Dark menu'}
              >
                {isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
              </SidebarToneButton>
            )}
          </SidebarToolsRow>

          {/* Today shortcut */}
          {todayCard && (
            <SidebarTodayLink
              className="sb-today"
              to={todayCard.href}
              isCollapsed={isCollapsed}
              title={isCollapsed ? `Today: ${todayCard.summary}` : undefined}
              aria-label={`Today: ${todayCard.summary}`}
            >
              <span className={`today-dot${todayCard.count > 0 ? '' : ' is-empty'}`} />
              {!isCollapsed && (
                <span>
                  <span className="today-title">Today</span>
                  <span className="today-sub">{todayCard.summary}</span>
                </span>
              )}
            </SidebarTodayLink>
          )}

          {/* Navigation Items */}
          {items.map((item, index) => {
            const active = isItemActive(item);
            const startsGroup = Boolean(item.group) && item.group !== items[index - 1]?.group;
            const groupHeader = startsGroup ? (
              isCollapsed ? (
                index > 0 ? (
                  <SidebarGroupDivider className="sb-group-divider" key={`${item.id}-group`} />
                ) : null
              ) : (
                <SidebarGroupLabel className="sb-group-label" key={`${item.id}-group`}>
                  {item.group}
                </SidebarGroupLabel>
              )
            ) : null;
            const withGroup = (node: React.ReactNode) => (
              <React.Fragment key={item.id}>
                {groupHeader}
                {node}
              </React.Fragment>
            );
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedItems.has(item.id);
            const isActiveOrChildActive = isItemOrChildActive(item);

            // Item with children (parent menu)
            if (hasChildren) {
              return withGroup(
                <SidebarNavItemWrapper>
                  {/* Parent item - only toggle expansion, no navigation */}
                  <SidebarParentItemButton
                    className={isActiveOrChildActive ? 'active' : ''}
                    onClick={(e: React.MouseEvent<HTMLElement>) => {
                      handleItemClick(item.id);
                      item.onClick?.();
                      if (isCollapsed) {
                        handleCollapsedParentClick(e, item);
                      } else {
                        toggleExpanded(item.id);
                      }
                    }}
                    role="menuitem"
                    aria-label={item.label}
                    title={isCollapsed ? item.label : undefined}
                    tabIndex={0}
                  >
                    <SidebarParentItemContent>
                      {item.icon && <IconWrapper>{item.icon}</IconWrapper>}
                      {!isCollapsed && <span>{item.label}</span>}
                    </SidebarParentItemContent>
                    {renderCount(item)}
                    {!isCollapsed &&
                      (isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />)}
                  </SidebarParentItemButton>

                  {/* Child items */}
                  {!isCollapsed && (
                    <Collapse in={isExpanded}>
                      <SidebarChildItemsList>
                        {item.children?.map((child) => {
                          const childActive = isItemActive(child);
                          if (child.href) {
                            return (
                              <SidebarNavLink
                                key={child.id}
                                to={child.href}
                                onClick={() => {
                                  handleItemClick(child.id);
                                  child.onClick?.();
                                }}
                              >
                                <SidebarChildItemButton
                                  className={childActive ? 'active' : ''}
                                  role="menuitem"
                                  aria-label={child.label}
                                  aria-current={childActive ? 'page' : undefined}
                                  tabIndex={0}
                                >
                                  {child.icon && <IconWrapper>{child.icon}</IconWrapper>}
                                  <span>{child.label}</span>
                                  {renderCount(child)}
                                </SidebarChildItemButton>
                              </SidebarNavLink>
                            );
                          }
                          return (
                            <SidebarChildItemButton
                              key={child.id}
                              className={childActive ? 'active' : ''}
                              onClick={() => {
                                handleItemClick(child.id);
                                child.onClick?.();
                              }}
                              role="menuitem"
                              aria-label={child.label}
                              aria-current={childActive ? 'page' : undefined}
                              tabIndex={0}
                            >
                              {child.icon && <IconWrapper>{child.icon}</IconWrapper>}
                              <span>{child.label}</span>
                              {renderCount(child)}
                            </SidebarChildItemButton>
                          );
                        })}
                      </SidebarChildItemsList>
                    </Collapse>
                  )}
                </SidebarNavItemWrapper>
              );
            }

            // Regular item without children
            if (item.href) {
              return withGroup(
                <SidebarNavLink
                  to={item.href}
                  onClick={() => {
                    handleItemClick(item.id);
                    item.onClick?.();
                  }}
                >
                  <SidebarItemButton
                    className={active ? 'active' : ''}
                    role="menuitem"
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                    title={isCollapsed ? item.label : undefined}
                    tabIndex={0}
                  >
                    {item.icon && <IconWrapper>{item.icon}</IconWrapper>}
                    {!isCollapsed && <span>{item.label}</span>}
                    {renderCount(item)}
                  </SidebarItemButton>
                </SidebarNavLink>
              );
            }

            // Fallback for items without href
            return withGroup(
              <SidebarItemButton
                className={active ? 'active' : ''}
                onClick={() => {
                  handleItemClick(item.id);
                  item.onClick?.();
                }}
                role="menuitem"
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                title={isCollapsed ? item.label : undefined}
                tabIndex={0}
              >
                {item.icon && <IconWrapper>{item.icon}</IconWrapper>}
                {!isCollapsed && <span>{item.label}</span>}
                {renderCount(item)}
              </SidebarItemButton>
            );
          })}
        </SidebarWrapper>
      </SidebarShell>

      <SidebarJumpPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={items}
        actions={
          onToneChange
            ? [
                {
                  id: 'toggle-tone',
                  label: isDark ? 'Switch to the light menu' : 'Switch to the dark menu',
                  onSelect: () => onToneChange(isDark ? 'light' : 'dark'),
                },
              ]
            : []
        }
      />

      {/* Collapsed sub-items popover */}
      <Popover
        open={Boolean(popoverAnchor)}
        anchorEl={popoverAnchor?.el}
        onClose={handlePopoverClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: sidebarPopoverPaperProps }}
      >
        {popoverAnchor?.item && (
          <SidebarPopoverContent>
            <SidebarPopoverLabel>{popoverAnchor.item.label}</SidebarPopoverLabel>
            <List disablePadding>
              {popoverAnchor.item.children?.map((child) => {
                const childActive = isItemActive(child);
                return (
                  <SidebarPopoverListItem
                    key={child.id}
                    component={child.href ? SidebarNavLink : 'div'}
                    {...(child.href ? { to: child.href } : {})}
                    selected={childActive}
                    onClick={() => {
                      handleItemClick(child.id);
                      child.onClick?.();
                      handlePopoverClose();
                    }}
                  >
                    {child.icon && <SidebarPopoverListIcon>{child.icon}</SidebarPopoverListIcon>}
                    <ListItemText primary={child.label} slotProps={sidebarPopoverTextSlotProps(childActive)} />
                  </SidebarPopoverListItem>
                );
              })}
            </List>
          </SidebarPopoverContent>
        )}
      </Popover>
    </>
  );
};
