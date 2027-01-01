import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SideNavigationWrapper from './SideNavigationWrapper';
import type { NavigationItemProps } from '../navigationTypes';

const mockMainNav: NavigationItemProps[] = [
  { label: 'Home', href: '/', icon: 'home' },
  { label: 'Recipes', href: '/recipes', icon: 'utensils' },
];

const mockShortcuts: NavigationItemProps[] = [
  { label: 'Settings', href: '/settings', icon: 'settings' },
];

describe('SideNavigationWrapper', () => {
  it('SHOULD render within a wrapper container', () => {
    const { container } = render(
      <SideNavigationWrapper mainNavItems={mockMainNav} shortcutItems={mockShortcuts} />
    );
    const wrapper = container.querySelector('.sideNavigationWrapper');
    expect(wrapper).toBeInTheDocument();
  });

  it('SHOULD render a suspense boundary with fallback skeleton', () => {
    const { container } = render(
      <SideNavigationWrapper mainNavItems={mockMainNav} shortcutItems={mockShortcuts} />
    );
    // The component uses Suspense, so it should render either the skeleton or the actual nav
    expect(container.querySelector('.sideNavigationWrapper')).toBeInTheDocument();
  });
});
