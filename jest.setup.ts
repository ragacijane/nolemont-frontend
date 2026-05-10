import '@testing-library/jest-dom';

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { changeLanguage: async () => {} },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: {
    type: '3rdParty',
    init: () => {},
  },
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('next/image', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) => {
      const { src, alt, fill: _fill, priority: _priority, ...rest } = props;
      const resolvedSrc = typeof src === 'string' ? src : src?.src;
      return React.createElement('img', { src: resolvedSrc, alt, ...rest });
    },
  };
});

jest.mock('@bugsnag/js', () => {
  const bugsnag = {
    start: jest.fn(),
    getPlugin: jest.fn(),
    notify: jest.fn(),
  };
  return {
    __esModule: true,
    default: bugsnag,
  };
});

jest.mock('@bugsnag/plugin-react', () => {
  return {
    __esModule: true,
    default: function BugsnagPluginReact() {
      return {};
    },
  };
});
