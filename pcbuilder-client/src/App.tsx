import { Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { RequireAuth, RequireRole } from './components/guards/RequireAuth';
import { PageNotFound } from './components/ui/States';

import { Login } from './pages/Auth/Login';
import { HomePage } from './pages/Public/HomePage';
import { Catalog } from './pages/Client/Catalog';

import { PcBuilder } from './pages/Client/PcBuilder';
import { ProductDetailsPage } from './pages/Client/ProductDetailsPage';
import { Cart } from './pages/Client/Cart';
import { CheckoutPage } from './pages/Client/CheckoutPage';
import { ClientOrders } from './pages/Client/Orders';
import { ProfilePage } from './pages/Client/ProfilePage';
import { ModeratorOrders } from './pages/Moderator/Orders';
import { AdminUsers } from './pages/Admin/Users';
import { AdminComponents } from './pages/Admin/Components';
import { ClientSupport } from './pages/Client/Support';
import { ModeratorSupport } from './pages/Moderator/Support';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/catalog/:id" element={<ProductDetailsPage />} />
        <Route path="/builder" element={<PcBuilder />} />

        {/* Client Routes */}
        <Route element={<RequireAuth />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<ClientOrders />} />
            <Route path="/support" element={<ClientSupport />} />
        </Route>

        {/* Moderator Routes (Admin can view too) */}
        <Route element={<RequireRole roles={['Moderator', 'Admin']} />}>
            <Route path="/moderator/orders" element={<ModeratorOrders />} />
            <Route path="/moderator/support" element={<ModeratorSupport />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<RequireRole roles={['Admin']} />}>
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/components" element={<AdminComponents />} />
        </Route>

        <Route path="*" element={<PageNotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
