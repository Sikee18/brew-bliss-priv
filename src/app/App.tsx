import { useCafeNavigation } from "../hooks/useCafeNavigation";
import { MainLayout } from "../layouts/MainLayout";
import { HomePage } from "../pages/HomePage";
import { MenuPage } from "../pages/MenuPage";
import { CartPage } from "../pages/CartPage";
import { CartProvider, useCart } from "../context/CartContext";

function AppContent() {
  const { route, tableNumber, navigate } = useCafeNavigation();
  const { cartCount } = useCart();

  return (
    <MainLayout
      activeRoute={route}
      tableNumber={tableNumber}
      onNavigate={navigate}
      cartCount={cartCount}
    >
      {route === "menu" ? (
        <MenuPage tableNumber={tableNumber} />
      ) : route === "cart" ? (
        <CartPage
          tableNumber={tableNumber}
          onContinueShopping={() => navigate("menu")}
        />
      ) : (
        <HomePage tableNumber={tableNumber} onNavigate={navigate} />
      )}
    </MainLayout>
  );
}

function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}

export default App;
