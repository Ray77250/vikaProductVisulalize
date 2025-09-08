import React from 'react';
import { useSettingsButton } from '@apitable/widget-sdk';

export const Setting: React.FC = () => {
  const [isSettingOpened] = useSettingsButton();
  return null
};
