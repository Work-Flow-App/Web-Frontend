import React from 'react';
import { TopNavOuterWrapper, TopNavWrapper, RightSection, LeftSection, CenterSection, SearchSection,LogoWrapper, SidebarToggleButton} from './TopNav.styles';
import type { TopNavProps } from './TopNav.types';
import { FloowLogo } from '../FloowLogo/FloowLogo';

/**
 * TopNav Component
 *
 * A responsive top navigation bar with logo on the left and right-side actions (notifications, user profile).
 * Matches the Floow design system specifications following the HeaderNav pattern.
 *
 * @example
 * ```tsx
 * <TopNav
 *   rightContent={
 *     <>
 *       <NotificationIcon />
 *       <UserProfile />
 *     </>
 *   }
 * />
 * ```
 */
export const TopNav: React.FC<TopNavProps> = ({
  searchContent,
  rightContent,
  onToggleSidebar,
  isCollapsed,
  className,
  sx,
}) => {
  return (
    <TopNavOuterWrapper
      className={className}
      sx={sx}
      role="banner"
      aria-label="Top navigation"
    >
      <TopNavWrapper>
        {/* Left Section - Sidebar Toggle (Mobile & Desktop) */}
        <LeftSection>
          <SidebarToggleButton
            onClick={onToggleSidebar}
            size="large"
            aria-label="Open menu"
            title="Menu"
            aria-expanded={!isCollapsed}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line className="line-long" x1="4" y1="8" x2="20" y2="8" />
              <line className="line-short" x1="4" y1="16" x2="14" y2="16" />
            </svg>
          </SidebarToggleButton>
        </LeftSection>

        {/* Center Section - Mobile Logo (shown only on mobile) */}
        <CenterSection>
          <LogoWrapper>
            <FloowLogo />
          </LogoWrapper>
        </CenterSection>

        {/* Right Content Section - Search Input + Notifications, User Profile, Actions */}
        <RightSection role="region" aria-label="User actions">
          {searchContent && (
            <SearchSection>
              {searchContent}
            </SearchSection>
          )}
          {rightContent}
        </RightSection>
      </TopNavWrapper>
    </TopNavOuterWrapper>
  );
};
