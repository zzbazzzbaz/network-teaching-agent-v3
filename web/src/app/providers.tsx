import { StyleProvider } from '@ant-design/cssinjs';
import { XProvider } from '@ant-design/x';
import xZhCN from '@ant-design/x/locale/zh_CN';
import { QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp } from 'antd';
import type { ThemeConfig } from 'antd';
import antdZhCN from 'antd/locale/zh_CN';
import type { ReactNode } from 'react';

import { queryClient } from '@/lib/query-client';

const locale = { ...antdZhCN, ...xZhCN };

const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: '#155E54',
    colorPrimaryHover: '#0F4A42',
    colorPrimaryActive: '#0B3B34',
    colorPrimaryBg: '#E6F0EB',
    colorPrimaryBgHover: '#D8E9E2',
    colorPrimaryBorder: '#BFD6CC',
    colorPrimaryBorderHover: '#9BC4B8',
    colorPrimaryText: '#155E54',
    colorPrimaryTextHover: '#0F4A42',
    colorInfo: '#155E54',
    colorInfoBg: '#E6F0EB',
    colorInfoBorder: '#BFD6CC',
    colorInfoText: '#155E54',
    colorSuccess: '#2F6B4F',
    colorSuccessBg: '#E9F2EA',
    colorSuccessBorder: '#BFD8C7',
    colorSuccessText: '#2F6B4F',
    colorWarning: '#9A6A1E',
    colorWarningBg: '#FBF1DC',
    colorWarningBorder: '#E6CD9B',
    colorWarningText: '#805614',
    colorError: '#A93A2C',
    colorErrorBg: '#FBE9E5',
    colorErrorBorder: '#EFC3B9',
    colorErrorText: '#A93A2C',
    colorTextBase: '#1C1A16',
    colorText: '#1C1A16',
    colorTextSecondary: '#5C5548',
    colorTextTertiary: '#7A7264',
    colorTextQuaternary: '#9A9182',
    colorBgLayout: '#F6F2E8',
    colorBgContainer: '#FFFCF5',
    colorBgElevated: '#FFFCF5',
    colorBgSpotlight: '#1C1A16',
    colorBorder: '#DED6C6',
    colorBorderSecondary: '#EAE3D5',
    colorSplit: '#EAE3D5',
    colorFillAlter: '#F1ECE1',
    colorFillSecondary: '#F3EEE4',
    colorFillTertiary: '#F7F3EA',
    colorFillQuaternary: '#FAF7F0',
    colorLink: '#155E54',
    colorLinkHover: '#0F4A42',
    colorLinkActive: '#0B3B34',
    controlOutline: 'rgba(21, 94, 84, 0.18)',
    borderRadius: 6,
    borderRadiusSM: 4,
    borderRadiusLG: 10,
    borderRadiusXS: 3,
    fontFamily:
      '"IBM Plex Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", ui-sans-serif, system-ui, sans-serif',
    fontFamilyCode: '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
    fontSize: 14,
    fontSizeSM: 12,
    fontSizeLG: 16,
    fontSizeHeading1: 30,
    fontSizeHeading2: 24,
    fontSizeHeading3: 20,
    fontSizeHeading4: 17,
    fontSizeHeading5: 15,
    lineHeight: 1.6,
    lineHeightSM: 1.55,
    lineHeightLG: 1.5,
    controlHeight: 32,
    controlHeightSM: 24,
    controlHeightLG: 40,
    boxShadow: '0 1px 2px rgba(28, 26, 22, 0.04)',
    boxShadowSecondary:
      '0 12px 32px -12px rgba(28, 26, 22, 0.22), 0 2px 8px rgba(28, 26, 22, 0.06)',
    wireframe: false,
  },
  components: {
    Layout: {
      bodyBg: '#F6F2E8',
      headerBg: '#FFFCF5',
      siderBg: '#F6F2E8',
      headerHeight: 60,
      headerPadding: '0 24px',
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: '#E6F0EB',
      itemSelectedColor: '#0F4A42',
      itemHoverBg: '#F1ECE1',
      itemHoverColor: '#1C1A16',
      itemHeight: 36,
      itemBorderRadius: 6,
      itemMarginInline: 0,
    },
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
      fontWeight: 500,
      defaultBg: '#FFFCF5',
      defaultColor: '#3A352C',
      defaultBorderColor: '#DED6C6',
      defaultHoverBg: '#F7F3EA',
      defaultHoverColor: '#0F4A42',
      defaultHoverBorderColor: '#BFD6CC',
      defaultActiveBg: '#E6F0EB',
      defaultActiveColor: '#0F4A42',
      defaultActiveBorderColor: '#9BC4B8',
      textHoverBg: '#EFE9DC',
    },
    Card: {
      headerBg: 'transparent',
      bodyPadding: 20,
      bodyPaddingSM: 16,
      headerHeight: 52,
      headerHeightSM: 44,
    },
    Segmented: {
      trackBg: '#EFE9DC',
      trackPadding: 2,
      itemColor: '#5C5548',
      itemHoverBg: '#E9E2D3',
      itemHoverColor: '#1C1A16',
      itemActiveBg: '#E9E2D3',
      itemSelectedBg: '#FFFCF5',
      itemSelectedColor: '#1C1A16',
    },
    Table: {
      headerBg: '#F1ECE1',
      headerColor: '#3A352C',
      headerSplitColor: 'transparent',
      headerSortActiveBg: '#EAE3D5',
      headerSortHoverBg: '#EAE3D5',
      borderColor: '#EAE3D5',
      rowHoverBg: '#FAF7F0',
      cellPaddingBlock: 9,
      cellPaddingInline: 14,
      cellPaddingBlockMD: 9,
      cellPaddingInlineMD: 12,
      cellPaddingBlockSM: 7,
      cellPaddingInlineSM: 10,
      cellFontSize: 13,
      cellFontSizeMD: 13,
      cellFontSizeSM: 12,
      headerBorderRadius: 0,
      footerBg: 'transparent',
      footerColor: '#7A7264',
    },
    Tag: {
      defaultBg: '#EFE9DC',
      defaultColor: '#5C5548',
      solidTextColor: '#FFFCF5',
    },
    Tabs: {
      itemColor: '#5C5548',
      itemHoverColor: '#1C1A16',
      itemSelectedColor: '#0F4A42',
      inkBarColor: '#155E54',
      titleFontSize: 13,
      titleFontSizeSM: 12,
      cardBg: '#F1ECE1',
    },
    Alert: {
      withDescriptionPadding: '14px 16px',
      defaultPadding: '10px 14px',
    },
    Collapse: {
      headerBg: 'transparent',
      contentBg: 'transparent',
    },
    Tooltip: {
      colorBgSpotlight: '#1C1A16',
    },
  },
};

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StyleProvider layer>
      <QueryClientProvider client={queryClient}>
        <XProvider
          theme={themeConfig}
          locale={locale}
          direction="ltr"
          button={{ autoInsertSpace: false }}
          wave={{ disabled: true }}
        >
          <AntdApp>{children}</AntdApp>
        </XProvider>
      </QueryClientProvider>
    </StyleProvider>
  );
}
