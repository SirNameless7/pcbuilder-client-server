import React from 'react';
import { Layout, Menu, Button, theme } from 'antd';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    DesktopOutlined,
    ShoppingCartOutlined,
    UnorderedListOutlined,
    SettingOutlined,
    UserOutlined,
    CustomerServiceOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

export const AppLayout: React.FC = () => {
    const { user, role, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { token } = theme.useToken();

    const menuItems = [];

    if (role === 'Client' || !role) {
        menuItems.push({ key: '/catalog', icon: <DesktopOutlined />, label: 'Каталог' });
        menuItems.push({ key: '/builder', icon: <SettingOutlined />, label: 'Конфигуратор ПК' });
        if (role === 'Client') {
            menuItems.push({ key: '/profile', icon: <UserOutlined />, label: 'Мой профиль' });
            menuItems.push({ key: '/cart', icon: <ShoppingCartOutlined />, label: 'Корзина' });
            menuItems.push({ key: '/orders', icon: <UnorderedListOutlined />, label: 'Заказы' });
            menuItems.push({ key: '/support', icon: <CustomerServiceOutlined />, label: 'Поддержка' });
        }
    }

    if (role === 'Moderator') {
        menuItems.push({ key: '/moderator/orders', icon: <UnorderedListOutlined />, label: 'Модерация заказов' });
        menuItems.push({ key: '/moderator/support', icon: <CustomerServiceOutlined />, label: 'Обращения (Тикеты)' });
    }

    if (role === 'Admin') {
        menuItems.push({ key: '/admin/users', icon: <UserOutlined />, label: 'Пользователи' });
        menuItems.push({ key: '/admin/components', icon: <DesktopOutlined />, label: 'Комплектующие' });
        menuItems.push({ key: '/moderator/orders', icon: <UnorderedListOutlined />, label: 'Все заказы' });
        menuItems.push({ key: '/moderator/support', icon: <CustomerServiceOutlined />, label: 'Обращения (Тикеты)' });
    }

    return (
        <Layout style={{ minHeight: '100vh', width: '100%' }}>
            <Sider breakpoint="lg" collapsedWidth="0" width={240}>
                <div style={{ height: 32, margin: 16, background: 'rgba(255, 255, 255, 0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                    PC Builder Store
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                />
            </Sider>
            <Layout style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                <Header style={{ height: 64, lineHeight: '64px', padding: '0 24px', background: token.colorBgContainer, display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <h2 style={{ margin: 0, cursor: 'pointer', color: token.colorTextHeading, fontSize: 24, lineHeight: '64px' }} onClick={() => navigate('/')}>Home</h2>
                    <div>
                        {user ? (
                            <>
                                <span style={{ marginRight: 24, color: token.colorTextBase, fontSize: 14 }}>Привет, {user.displayName} ({role})</span>
                                <Button onClick={() => { logout(); navigate('/login'); }}>Выйти</Button>
                            </>
                        ) : (
                            <Button type="primary" onClick={() => navigate('/login')}>Войти</Button>
                        )}
                    </div>
                </Header>
                <Content style={{ margin: '24px', overflow: 'initial', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: 24, background: token.colorBgContainer, borderRadius: token.borderRadiusLG, flex: 1, width: '100%', color: token.colorTextBase }}>
                        <Outlet />
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};
