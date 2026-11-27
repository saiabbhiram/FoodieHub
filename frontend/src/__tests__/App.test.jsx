import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import OrderStatusTracker from '../components/OrderStatusTracker';
import FoodCard from '../components/FoodCard';
import { CartProvider } from '../contexts/CartContext';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    post: jest.fn(() => Promise.resolve({ data: { data: {} } })),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() }
    }
  }
}));

describe('FoodieHub Frontend Components', () => {
  test('renders HeroSection call to action', () => {
    render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>
    );
    expect(screen.getByText(/Craving something/i)).toBeInTheDocument();
    expect(screen.getByText(/Browse Food Menu/i)).toBeInTheDocument();
  });

  test('renders OrderStatusTracker with current stage highlighted', () => {
    render(<OrderStatusTracker status="Preparing" />);
    expect(screen.getByText('Preparing')).toBeInTheDocument();
    expect(screen.getByText('Current Stage')).toBeInTheDocument();
  });

  test('renders cancelled state in OrderStatusTracker', () => {
    render(<OrderStatusTracker status="Cancelled" />);
    expect(screen.getByText('Order Cancelled')).toBeInTheDocument();
  });

  test('renders FoodCard with price and Add button', () => {
    const food = {
      id: 1,
      name: 'Margherita DOP Pizza',
      restaurantName: 'Bella Napoli',
      categoryName: 'Pizza',
      description: 'Wood-fired pizza',
      price: 16.5,
      isAvailable: true,
      isVegetarian: true,
      rating: 4.8
    };

    render(
      <MemoryRouter>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <FoodCard food={food} />
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Margherita DOP Pizza')).toBeInTheDocument();
    expect(screen.getByText('$16.50')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add/i })).toBeInTheDocument();
  });
});
