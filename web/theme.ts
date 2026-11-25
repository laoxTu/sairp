import { definePreset } from '@primeuix/themes';
import Theme from '@primeuix/themes/aura';

export const theme = definePreset(Theme, {
  semantic: {
    primary: {
      50: '#F4EDF5',
      100: '#E5D6E9',
      200: '#C9ADD3',
      300: '#A77EB8',
      400: '#87569C',
      500: '#6B3D80',
      600: '#552D69',
      700: '#422251',
      800: '#31193D',
      900: '#211128',
      950: '#130A19',

      color: '{primary.600}',
      contrastColor: '#FFFFFF',
      hoverColor: '{primary.700}',
      activeColor: '{primary.800}',
    },

    colorScheme: {
      light: {
        primary: {
          color: '{primary.600}',
          contrastColor: '#FFFFFF',
          hoverColor: '{primary.700}',
          activeColor: '{primary.800}',
        },

        highlight: {
          background: '{primary.50}',
          focusBackground: '{primary.100}',
          color: '{primary.700}',
          focusColor: '{primary.800}',
        },

        surface: {
          0: '#FFFFFF',
          50: '#FAF8FB',
          100: '#F3EEF5',
          200: '#E8DFEB',
          300: '#D3C5D9',
          400: '#B6A3BF',
          500: '#93809C',
          600: '#75627F',
          700: '#57475F',
          800: '#392D40',
          900: '#261D2B',
          950: '#130A19',
        },
      },

      dark: {
        primary: {
          color: '{primary.400}',
          contrastColor: '#130A19',
          hoverColor: '{primary.300}',
          activeColor: '{primary.200}',
        },

        highlight: {
          background: 'rgba(135, 86, 156, 0.18)',
          focusBackground: 'rgba(135, 86, 156, 0.28)',
          color: '{primary.200}',
          focusColor: '{primary.100}',
        },

        surface: {
          0: '#FFFFFF',
          50: '#F4EDF5',
          100: '#E5D6E9',
          200: '#C9ADD3',
          300: '#A77EB8',
          400: '#87569C',
          500: '#6B3D80',
          600: '#422251',
          700: '#31193D',
          800: '#211128',
          900: '#19101F',
          950: '#130A19',
        },
        // surface: {
        //   0: '#FFFFFF',
        //   50: '#F4EDF5',
        //   100: '#E5D6E9',
        //   200: '#C9ADD3',
        //   300: '#A77EB8',
        //   400: '#87569C',
        //   500: '#6B3D80',
        //   600: '#422251',
        //   700: '#31193D',
        //   800: '#211128',
        //   900: '#19101F',
        //   950: '#130A19',
        // },
      },
    },
  },
});
