import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import type { SidebarProps, SidebarItem } from './Sidebar.types';
import {
  BottomTabContainer,
  BottomTabButtonsWrapper,
  TabButton,
  TabButtonLink,
  TabIconWrapper,
  TabLabel,
  Backdrop,
  PopupCard,
  PopupTriangle,
  PopupGrid,
  PopupItemLink,
  PopupItemButton,
  PopupItemIcon,
  PopupItemLabel,
} from './BottomTab.styles';

const MAIN = ['dashboard', 'jobs', 'workers', 'line-items'];

export const BottomTab: React.FC<SidebarProps> = ({
  items,
  activeItemId,
  onItemClick,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activePopup, setActivePopup] = useState<'workers' | 'jobs' | 'arrow' | null>(null);

  /**
   * Determine if a navigation item is active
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
   * Determine if an item or any of its children is active
   */
  const isItemOrChildActive = (item: SidebarItem): boolean => {
    if (isItemActive(item)) return true;
    if (item.children) {
      return item.children.some((child) => isItemOrChildActive(child));
    }
    return false;
  };

  // The four pages used most stay in view, everything else is under More
  const inBar = MAIN.map((id) => items.find((item) => item.id === id)).filter((item): item is SidebarItem => Boolean(item));
  const barItems = inBar.length > 0 ? inBar : items.slice(0, items.length > 5 ? 4 : 5);
  // Parents with children (e.g. Team) have no href of their own, so list their children instead
  const moreItems = items
    .filter((item) => !barItems.includes(item))
    .flatMap((item) => (item.children?.length ? item.children : [item]));
  const isAnyMoreItemActive = moreItems.some((item) => isItemOrChildActive(item));
  const workersItem = barItems.find((item) => item.id === 'workers');
  const jobsItem = barItems.find((item) => item.id === 'jobs');

  // Helper to render popup sub-items
  const renderPopupItem = (item: SidebarItem) => {
    const active = isItemActive(item);
    const itemClassName = active ? 'active' : '';

    const handleItemClick = () => {
      onItemClick?.(item.id);
      item.onClick?.();
      setActivePopup(null);
      if (item.href) {
        navigate(item.href);
      }
    };

    if (item.href) {
      return (
        <PopupItemLink
          key={item.id}
          to={item.href}
          onClick={handleItemClick}
          className={itemClassName}
        >
          {item.icon && <PopupItemIcon>{item.icon}</PopupItemIcon>}
          <PopupItemLabel>{item.label}</PopupItemLabel>
        </PopupItemLink>
      );
    }

    return (
      <PopupItemButton
        key={item.id}
        onClick={handleItemClick}
        className={itemClassName}
      >
        {item.icon && <PopupItemIcon>{item.icon}</PopupItemIcon>}
        <PopupItemLabel>{item.label}</PopupItemLabel>
      </PopupItemButton>
    );
  };

  // Helper to render main tab items
  const renderTabItem = (item: SidebarItem) => {
    const hasChildren = item.children && item.children.length > 0;
    const active = isItemOrChildActive(item);
    const itemClassName = active ? 'active' : '';

    const handleTabClick = (e: React.MouseEvent) => {
      if (hasChildren) {
        e.preventDefault();
        if (item.id === 'workers') {
          setActivePopup((prev) => (prev === 'workers' ? null : 'workers'));
        } else if (item.id === 'jobs') {
          setActivePopup((prev) => (prev === 'jobs' ? null : 'jobs'));
        }
      } else {
        onItemClick?.(item.id);
        item.onClick?.();
        setActivePopup(null);
        if (item.href) {
          navigate(item.href);
        }
      }
    };

    if (item.href && !hasChildren) {
      return (
        <TabButton key={item.id} className={itemClassName}>
          <TabButtonLink to={item.href} onClick={handleTabClick}>
            {item.icon && <TabIconWrapper>{item.icon}</TabIconWrapper>}
            <TabLabel>{item.label.replace(/^(My|Task) /, '')}</TabLabel>
          </TabButtonLink>
        </TabButton>
      );
    }

    return (
      <TabButton key={item.id} onClick={handleTabClick} className={itemClassName}>
        {item.icon && <TabIconWrapper>{item.icon}</TabIconWrapper>}
        <TabLabel>{item.label.replace(/^(My|Task) /, '')}</TabLabel>
      </TabButton>
    );
  };

  return (
    <>
      {/* Click-away backdrop to close popups */}
      {activePopup && <Backdrop onClick={() => setActivePopup(null)} role="presentation" />}

      {/* Workers Popup */}
      <PopupCard isOpen={activePopup === 'workers'} positionType="workers">
        <PopupTriangle positionType="workers" />
        <PopupGrid>
          {workersItem?.children?.map((child) => renderPopupItem(child))}
        </PopupGrid>
      </PopupCard>

      {/* Jobs Popup */}
      <PopupCard isOpen={activePopup === 'jobs'} positionType="jobs">
        <PopupTriangle positionType="jobs" />
        <PopupGrid>
          {jobsItem?.children?.map((child) => renderPopupItem(child))}
        </PopupGrid>
      </PopupCard>

      {/* Arrow Popup */}
      <PopupCard isOpen={activePopup === 'arrow'} positionType="arrow">
        <PopupTriangle positionType="arrow" />
        <PopupGrid>
          {moreItems.map((item) => renderPopupItem(item))}
        </PopupGrid>
      </PopupCard>

      {/* Main Bottom Tab Bar */}
      <BottomTabContainer>
        <BottomTabButtonsWrapper role="navigation" aria-label="Mobile navigation bar">
          {barItems.map((item) => renderTabItem(item))}

          {moreItems.length > 0 && (
            <TabButton
              onClick={() => setActivePopup((prev) => (prev === 'arrow' ? null : 'arrow'))}
              className={isAnyMoreItemActive || activePopup === 'arrow' ? 'active' : ''}
              role="button"
              aria-haspopup="true"
              aria-expanded={activePopup === 'arrow'}
            >
              <TabIconWrapper>
                <MoreHorizIcon />
              </TabIconWrapper>
              <TabLabel>More</TabLabel>
            </TabButton>
          )}
        </BottomTabButtonsWrapper>
      </BottomTabContainer>
    </>
  );
};
