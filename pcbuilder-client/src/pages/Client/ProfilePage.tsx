import React, { useEffect, useState } from 'react';
import { Tabs, Descriptions, Card, Typography, Button, message, List, Image, Empty, Avatar, Spin } from 'antd';
import { UserOutlined, ShoppingCartOutlined, DeleteOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/client';
import type { ComponentItem } from '../../types';

const { Title, Text } = Typography;

export const ProfilePage: React.FC = () => {
    const { user, role } = useAuth();
    const [favorites, setFavorites] = useState<ComponentItem[]>([]);
    const [loadingFavs, setLoadingFavs] = useState(false);

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        setLoadingFavs(true);
        try {
            const res = await apiClient.get<ComponentItem[]>('/favorites');
            setFavorites(res.data);
        } catch (e) {
            message.error("Ошибка загрузки избранного");
        } finally {
            setLoadingFavs(false);
        }
    };

    /**
     * Добавление товара из избранного в корзину
     */
    const handleAddToCart = (item: ComponentItem) => {
        if (item.stock === 0) {
            message.warning("Товара нет в наличии");
            return;
        }
        const cartStr = localStorage.getItem('cart');
        const cart = cartStr ? JSON.parse(cartStr) : [];
        cart.push(item);
        localStorage.setItem('cart', JSON.stringify(cart));
        message.success(`${item.name} добавлен в корзину`);
    };

    /**
     * Удаление товара из избранного
     */
    const handleRemoveFavorite = async (id: number) => {
        try {
            await apiClient.delete(`/favorites/${id}`);
            message.success("Удалено из избранного");
            setFavorites(prev => prev.filter(f => f.id !== id));
        } catch (e) {
            message.error("Ошибка удаления из избранного");
        }
    };

    const userDataContent = (
        <Card style={{ maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 16 }}>
                <Avatar size={64} icon={<UserOutlined />} />
                <div>
                    <Title level={3} style={{ margin: 0 }}>{user?.displayName}</Title>
                    <Text type="secondary">{role}</Text>
                </div>
            </div>
            
            <Descriptions bordered column={1}>
                <Descriptions.Item label="Полное имя">{user?.displayName}</Descriptions.Item>
                <Descriptions.Item label="Email (Логин)">{user?.email}</Descriptions.Item>
                <Descriptions.Item label="ID аккаунта">{user?.id}</Descriptions.Item>
                <Descriptions.Item label="Роль в системе">{role || 'Неизвестно'}</Descriptions.Item>
            </Descriptions>
        </Card>
    );

    const favoritesContent = (
        <Card style={{ minHeight: 400 }}>
            {loadingFavs ? (
                <div style={{ textAlign: 'center', marginTop: 100 }}><Spin size="large" /></div>
            ) : favorites.length > 0 ? (
                <List
                    grid={{ gutter: 16, column: 3, xs: 1, sm: 2, md: 2, lg: 3, xl: 4 }}
                    dataSource={favorites}
                    renderItem={item => (
                        <List.Item>
                            <Card
                                hoverable
                                cover={
                                    <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                                        <Image 
                                            src={item.mainImageUrl} 
                                            fallback="/placeholder.png" 
                                            style={{ maxHeight: 160, objectFit: 'contain' }}
                                            preview={false}
                                        />
                                    </div>
                                }
                                actions={[
                                    <Button type="text" icon={<ShoppingCartOutlined />} onClick={() => handleAddToCart(item)} disabled={item.stock === 0}>
                                        В корзину
                                    </Button>,
                                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleRemoveFavorite(item.id)}>
                                        Удалить
                                    </Button>
                                ]}
                            >
                                <Card.Meta 
                                    title={<Text ellipsis>{item.name}</Text>}
                                    description={
                                        <div>
                                            <div style={{ color: '#1890ff', fontSize: 18, fontWeight: 'bold', marginBottom: 4 }}>
                                                {item.price} ₽
                                            </div>
                                            <div>
                                                {item.stock > 0 ? <Text type="success">В наличии ({item.stock})</Text> : <Text type="danger">Нет в наличии</Text>}
                                            </div>
                                        </div>
                                    }
                                />
                            </Card>
                        </List.Item>
                    )}
                />
            ) : (
                <Empty description="В избранном пока ничего нет" />
            )}
        </Card>
    );

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
            <Title level={2}>Личный кабинет</Title>
            
            <Tabs defaultActiveKey="1">
                <Tabs.TabPane tab="Мои данные" key="1">
                    {userDataContent}
                </Tabs.TabPane>
                <Tabs.TabPane tab="Избранное" key="2">
                    {favoritesContent}
                </Tabs.TabPane>
            </Tabs>
        </div>
    );
};
