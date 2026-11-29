import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';
import * as catalog from '@features/catalog';

import compareReducer from '../../compareSlice';

import CompareBar from '.';

describe('CompareBar', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(catalog, 'useGetProductsByIdsQuery').mockReturnValue({
      data: [
        { id: 'asus-zenbook-14', name: 'Zenbook 14 OLED', images: [] },
        { id: 'lenovo-loq-15irx9', name: 'Lenovo LOQ 15IRX9', images: [] },
      ],
    });
  });

  it('does not render when no laptops are selected', () => {
    const { container } = renderWithProviders(<CompareBar />, {
      reducer: { compare: compareReducer },
      preloadedState: { compare: { items: [] } },
    });

    expect(container).toBeEmptyDOMElement();
  });

  it('disables Compare now until 2 laptops are selected and enables link at 2+', () => {
    const { unmount } = renderWithProviders(<CompareBar />, {
      reducer: { compare: compareReducer },
      preloadedState: { compare: { items: ['asus-zenbook-14'] } },
    });

    expect(screen.getByRole('button', { name: 'Compare now →' })).toBeDisabled();
    unmount();

    renderWithProviders(<CompareBar />, {
      reducer: { compare: compareReducer },
      preloadedState: { compare: { items: ['asus-zenbook-14', 'lenovo-loq-15irx9'] } },
    });

    expect(screen.getByRole('link', { name: 'Compare now →' })).toHaveAttribute('href', '/compare');
  });

  it('removes a single laptop or clears all laptops', async () => {
    renderWithProviders(<CompareBar />, {
      reducer: { compare: compareReducer },
      preloadedState: { compare: { items: ['asus-zenbook-14', 'lenovo-loq-15irx9'] } },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Remove Zenbook 14 OLED' }));
    expect(screen.queryByText('Zenbook 14 OLED')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});
