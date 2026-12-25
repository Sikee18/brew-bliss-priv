import { AuthProvider } from '../context/AuthContext';
import { CartProvider, useCart } from '../context/CartContext';
import { RestaurantProvider } from '../context/RestaurantContext';
import { useCafeNavigation } from '../hooks/useCafeNavigation';
import { MainLayout } from '../layouts/MainLayout';
import { AdminDashboard } from '../pages/AdminDashboard';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { MenuPage } from '../pages/MenuPage';
import { OrderTrackingPage } from '../pages/OrderTrackingPage';
import { ReceptionDashboard } from '../pages/ReceptionDashboard';

function AppContent() {
  const {
    route,
    tableToken,
    activeTable,
    tableError,
    orderId,
    trackingToken,
    navigate,
  } = useCafeNavigation();
  const { cartCount } = useCart();

  // Standalone staff portals (no customer navbar/footer)
  if (route === 'reception') {
    return <ReceptionDashboard onNavigate={navigate} />;
  }

  if (route === 'admin') {
    return <AdminDashboard onNavigate={navigate} />;
  }

  return (
    <MainLayout
      activeRoute={route}
      tableToken={tableToken}
      activeTable={activeTable}
      onNavigate={navigate}
      cartCount={cartCount}
    >
      {route === 'menu' ? (
        <MenuPage activeTable={activeTable} tableError={tableError} />
      ) : route === 'cart' ? (
        <CartPage
          tableToken={tableToken}
          activeTable={activeTable}
          tableError={tableError}
          onContinueShopping={() => navigate('menu')}
          onOrderPlaced={(nextRoute, params) => navigate(nextRoute, params)}
        />
      ) : route === 'order' ? (
        <OrderTrackingPage
          orderId={orderId}
          trackingToken={trackingToken}
          onOrderMore={() => navigate('menu')}
        />
      ) : (
        <HomePage activeTable={activeTable} onNavigate={navigate} />
      )}
    </MainLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <RestaurantProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </RestaurantProvider>
    </AuthProvider>
  );
}

export default App;
