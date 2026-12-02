import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, message, Pagination, Select, InputNumber, Space, Typography, Card, Avatar } from 'antd';
import { apiClient } from '../../api/client';
import type { ComponentItem } from '../../types';

const { Title } = Typography;

export const Catalog: React.FC = () => {
    const [items, setItems] = useState<ComponentItem[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    
    // Filters state
    const [category, setCategory] = useState<string | null>(null);
    const [minPrice, setMinPrice] = useState<number | null>(null);
    const [maxPrice, setMaxPrice] = useState<number | null>(null);
    const [sortBy, setSortBy] = useState<string | null>(null);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/catalog/components', {
                params: { 
                    page, 
                    limit: 10, 
                    category, 
                    minPrice: minPrice || undefined, 
                    maxPrice: maxPrice || undefined, 
                    sortBy 
                }
            });
            setItems(res.data.items);
            setTotal(res.data.total);
        } catch (e) {
            message.error("Не удалось загрузить каталог");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, [page, category, minPrice, maxPrice, sortBy]);

    const handleAddToCart = (item: ComponentItem) => {
        const cartStr = localStorage.getItem('cart');
        const cart = cartStr ? JSON.parse(cartStr) : [];
        cart.push(item);
        localStorage.setItem('cart', JSON.stringify(cart));
        message.success(`${item.name} добавлен в корзину`);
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
            render: (text: string, record: ComponentItem) => <Link to={`/catalog/${record.id}`}>{text}</Link>
        },
        { title: 'Категория', dataIndex: 'categoryName', key: 'cat' },
        { title: 'Цена, ₽', dataIndex: 'price', key: 'price' },
        { title: 'Остаток', dataIndex: 'stock', key: 'stock' },
        { 
            title: 'Действие', 
            key: 'action', 
            render: (_: any, record: ComponentItem) => (
                <Button type="primary" onClick={() => handleAddToCart(record)}>В корзину</Button>
            )
        }
    ];

    return (
        <div>
            <Title level={2} style={{ marginTop: 0 }}>Каталог комплектующих</Title>
            
            <Card style={{ marginBottom: 24 }}>
                <Space wrap size="large">
                    <Select
                        placeholder="Все категории"
                        allowClear
                        style={{ width: 200 }}
                        onChange={v => { setCategory(v); setPage(1); }}
                        options={[
                            { value: 'CPU', label: 'Процессоры' },
                            { value: 'MB', label: 'Материнские платы' },
                            { value: 'RAM', label: 'Оперативная память' },
                            { value: 'GPU', label: 'Видеокарты' },
                            { value: 'PSU', label: 'Блоки питания' },
                        ]}
                    />
                    
                    <Select
                        placeholder="Сортировка"
                        allowClear
                        style={{ width: 220 }}
                        onChange={v => { setSortBy(v); setPage(1); }}
                        options={[
                            { value: 'price_asc', label: 'По возрастанию цены' },
                            { value: 'price_desc', label: 'По убыванию цены' },
                            { value: 'name_asc', label: 'По названию (А-Я)' },
                            { value: 'name_desc', label: 'По названию (Я-А)' },
                        ]}
                    />

                    <Space>
                        <span style={{ fontWeight: 'bold' }}>Цена от:</span>
                        <InputNumber 
                            min={0} 
                            placeholder="₽" 
                            style={{ width: 100 }}
                            onChange={v => { setMinPrice(v); setPage(1); }} 
                        />
                        <span style={{ fontWeight: 'bold', marginLeft: 8 }}>До:</span>
                        <InputNumber 
                            min={0} 
                            placeholder="₽" 
                            style={{ width: 100 }}
                            onChange={v => { setMaxPrice(v); setPage(1); }} 
                        />
                    </Space>
                </Space>
            </Card>

            <Table
                dataSource={items}
                columns={columns}
                rowKey="id"
                pagination={false}
                loading={loading}
            />
            
            <Pagination 
                current={page} 
                total={total} 
                onChange={p => setPage(p)} 
                style={{ marginTop: 16 }}
            />
        </div>
    );
};
