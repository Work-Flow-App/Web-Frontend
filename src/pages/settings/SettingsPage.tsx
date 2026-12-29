import React, { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import { ThemeSettings } from './ThemeSettings';
import { TeamPage } from './TeamPage';
import { NotificationSettings } from './NotificationSettings';

/** All three fit a phone without the icons */
const TAB = { minWidth: 0, px: { xs: 1.5, sm: 2 }, '& .MuiTab-icon': { display: { xs: 'none', sm: 'block' } } };

export const SettingsPage: React.FC = () => {
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 4 }, pt: { xs: 0, sm: 2 } }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons={false}>
          <Tab icon={<GroupOutlinedIcon fontSize="small" />} iconPosition="start" sx={TAB} label="Team" />
          <Tab icon={<PaletteOutlinedIcon fontSize="small" />} iconPosition="start" sx={TAB} label="Appearance" />
          <Tab icon={<NotificationsNoneOutlinedIcon fontSize="small" />} iconPosition="start" sx={TAB} label="Notifications" />
        </Tabs>
      </Box>
      {/* On a phone the whole page scrolls, so the header inside can stay under the top bar */}
      <Box sx={{ flex: 1, overflow: { xs: 'visible', sm: 'auto' } }}>
        {tab === 0 && <TeamPage />}
        {tab === 1 && <ThemeSettings />}
        {tab === 2 && (
          <Box sx={{ p: { xs: 2, sm: 4 }, maxWidth: 860 }}>
            <NotificationSettings />
          </Box>
        )}
      </Box>
    </Box>
  );
};
