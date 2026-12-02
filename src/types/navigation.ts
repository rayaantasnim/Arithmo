export type PageId = 'home' | 'capabilities' | 'studio' | 'vision';

export interface NavItem {
  id: PageId;
  label: string;
  path: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'capabilities', label: 'Capabilities', path: '/capabilities' },
  { id: 'studio', label: 'Studio', path: '/studio' },
  { id: 'vision', label: 'Vision', path: '/vision' },
];
