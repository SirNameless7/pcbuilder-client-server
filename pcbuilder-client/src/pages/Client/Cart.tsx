import React, { useState, useEffect } from 'react';
import { Table, Button, message, Avatar, Typography, Tag } from 'antd';
import type { ComponentItem } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const { Text } = Typography;

export const Cart: React.FC = () => {
    const [cart, setCart] = useState<ComponentItem[]>([]);
    const { token } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const cartStr = localStorage.getItem('cart');
        if (cartStr) setCart(JSON.parse(cartStr));
    }, []);

    const handleRemove = (index: number) => {
        const newCart = [...cart];
        newCart.splice(index, 1);
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
    };

    const handleRemoveBundle = (bundleId: string) => {
        const newCart = cart.filter(c => c.bundleId !== bundleId);
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        message.success('Сборка удалена');
    };

    const handleCheckout = () => {
        if (!token) {
            message.warning("Сначала войдите в систему");
            navigate('/login');
            return;
        }
        navigate('/checkout');
    };

    const columns = [
        { 
            title: 'Фото', 
            dataIndex: 'mainImageUrl', 
            key: 'photo',
            render: (url: string) => <Avatar shape="square" size={64} src={url || '/placeholder.png'} />
        },
        { 
            title: 'Название', 
            dataIndex: 'name', 
            key: 'name',
            render: (text: string, record: ComponentItem) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Link to={`/catalog/${record.id}`}>{text}</Link>
                    {record.bundleName && <Text type="secondary" style={{ fontSize: 12 }}>{record.bundleName}</Text>}
                </div>
            )
        },
        { 
            title: 'Тип', 
            key: 'type',
            render: (_: any, record: ComponentItem) => 
                record.bundleName ? <Tag color="blue">В составе сборки</Tag> : <Tag>Отдельный товар</Tag>
        },
        { title: 'Цена', dataIndex: 'price', key: 'price', render: (v: number) => `${v} ₽` },
        { 
            title: 'Удалить', 
            key: 'action', 
            render: (_: any, record: ComponentItem, index: number) => (
                record.bundleId ? (
                    <Button danger onClick={() => handleRemoveBundle(record.bundleId!)} size="small">
                        Удалить всю сборку
                    </Button>
                ) : (
                    <Button danger onClick={() => handleRemove(index)} size="small">
                        Удалить деталь
                    </Button>
                )
            )
        }
    ];

    const total = cart.reduce((acc, item) => acc + item.price, 0);

    return (
        <div>
            <h2>Корзина</h2>
            <Table
                dataSource={cart.map((c, i) => ({ ...c, key: i }))}
                columns={columns}
                pagination={false}
                footer={() => <strong>Итого: {total} ₽</strong>}
            />
            <div style={{ marginTop: 16, textAlign: 'right' }}>
                <Button type="primary" size="large" disabled={cart.length === 0} onClick={handleCheckout}>
                    Оформить заказ
                </Button>
            </div>
        </div>
    );
};
