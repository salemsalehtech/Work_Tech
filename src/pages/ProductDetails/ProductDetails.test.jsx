import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { cartReducer } from '@features/cart';
import {
  catalogApi,
  useGetProductQuery,
  useGetProductsQuery,
  useGetReviewsQuery,
} from '@features/catalog';
import { compareReducer } from '@features/compare';
import { wishlistReducer } from '@features/wishlist';

import ProductDetails from '.';

vi.mock('../../features/catalog/api/catalogApi', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useGetProductQuery: vi.fn(),
    useGetReviewsQuery: vi.fn(),
    useGetProductsQuery: vi.fn(),
  };
});

const sampleLaptop = {
  id: 'asus-zenbook-14',
  brand: 'ASUS',
  name: 'Zenbook 14 OLED',
  price: 76999,
  oldPrice: null,
  currency: 'EGP',
  images: [],
  rating: 4.4,
  reviewsCount: 5,
  stock: 10,
  valueScore: 86,
  tags: ['ultrabook', 'oled'],
  specs: {
    cpu: 'Intel Core Ultra 7 255H',
    ram: 16,
    storage: 512,
    gpu: 'Intel Arc',
    gpuVram: null,
    weight: 1.2,
  },
  inTheBox: ['Zenbook 14 OLED', '65 W power adapter'],
  options: {
    memory: [
      { label: '16 GB', delta: 0 },
      { label: '32 GB', delta: 5500 },
    ],
    storage: [
      { label: '512 GB', delta: 0 },
      { label: '1 TB', delta: 4000 },
    ],
    warranty: [
      { label: '1 year', delta: 0 },
      { label: '2 years', delta: 3100 },
    ],
  },
};

const similarLaptop = {
  id: 'msi-prestige-13',
  brand: 'MSI',
  name: 'MSI Prestige 13 AI Evo',
  price: 75000,
  oldPrice: null,
  images: [],
  rating: 4.5,
  reviewsCount: 4,
  stock: 8,
  valueScore: 84,
  tags: ['ultrabook'],
  specs: { cpu: 'Intel Core Ultra 7 155H', ram: 16, storage: 512, gpu: 'Intel Arc' },
};

function renderProductRoute(initialEntry = '/products/asus-zenbook-14') {
  const store = configureStore({
    reducer: {
      [catalogApi.reducerPath]: catalogApi.reducer,
      cart: cartReducer,
      compare: compareReducer,
      wishlist: wishlistReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(catalogApi.middleware),
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetails />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  return { store };
}

describe('ProductDetails page (WS-09)', () => {
  beforeEach(() => {
    vi.mocked(useGetProductQuery).mockReset();
    vi.mocked(useGetReviewsQuery).mockReturnValue({
      data: [
        {
          id: 'r-001',
          userName: 'Ahmed M.',
          city: 'Nasr City',
          config: '16GB · 512GB',
          rating: 5,
          title: 'Great screen',
          body: 'The OLED screen is amazing.',
          date: '2026-09-14',
          helpful: 12,
          verified: true,
        },
      ],
      isLoading: false,
      isError: false,
    });
    vi.mocked(useGetProductsQuery).mockReturnValue({
      data: { items: [sampleLaptop, similarLaptop], total: 2 },
      isLoading: false,
      isError: false,
    });
  });

  it('shows EmptyState when the product is not found (404)', () => {
    vi.mocked(useGetProductQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: { status: 404 },
    });

    renderProductRoute('/products/missing-laptop');

    expect(screen.getByRole('heading', { name: 'Product not found' })).toBeInTheDocument();
  });

  it('renders customer reviews, increments Helpful once per visitor, and shows similar laptops', async () => {
    vi.mocked(useGetProductQuery).mockReturnValue({
      data: sampleLaptop,
      isLoading: false,
      isError: false,
    });

    renderProductRoute('/products/asus-zenbook-14');

    expect(screen.getByRole('heading', { name: 'Customer reviews' })).toBeInTheDocument();
    expect(screen.getByText('Great screen')).toBeInTheDocument();
    expect(screen.getByText('Verified purchase')).toBeInTheDocument();

    const helpfulBtn = screen.getByRole('button', { name: 'Helpful (12)' });
    await userEvent.click(helpfulBtn);
    expect(screen.getByRole('button', { name: 'Helpful (13)' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Helpful (13)' }));
    expect(screen.getByRole('button', { name: 'Helpful (13)' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Similar laptops' })).toBeInTheDocument();
    expect(screen.getByText('MSI Prestige 13 AI Evo')).toBeInTheDocument();
  });
});
