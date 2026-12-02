import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Select, message, Button, Modal, Spin, Descriptions, Avatar } from 'antd';
import type { Order } from '../../types';
import { apiClient } from '../../api/client';

const statusMap = ["Новый", "Ожидает оплаты", "Оплачен", "В обработке", "Завершен", "Отменен"];

/**
 * Подробная информация о заказе, возвращаемая с сервера
 */
interface OrderDetailDto {
    id: number;
    orderDate: string;
    status: number;
    totalAmount: number;
    deliveryAddress?: string;
    paymentMethod?: string;
    items: OrderItemDto[];
}

/**
 * Отдельный товар (компонент) внутри заказа
 */
interface OrderItemDto {
    componentId: number;
    componentName: string;
    mainImageUrl: string;
    price: number;
    quantity: number;
}

/**
 * Компонент списка всех заказов для Модератора/Админа с возможностью просмотра деталей.
 */
export const ModeratorOrders: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [orderDetails, setOrderDetails] = useState<OrderDetailDto | null>(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    const fetchOrders = () => {
        setLoading(true);
        apiClient.get('/orders/all?limit=100').then(res => setOrders(res.data.items)).finally(() => setLoading(false));
    };

    useEffect(() => { fetchOrders(); }, []);

    const updateStatus = async (id: number, status: number) => {
        try {
            await apiClient.put(`/orders/${id}/status`, { status });
            message.success('Статус обновлен');
            fetchOrders();
        } catch (e) {
            message.error('Ошибка обновления статуса');
        }
    };

    /**
     * Загружает детали конкретного заказа и открывает модальное окно.
     * @param {number} id - Идентификатор заказа
     */
    const showDetails = async (id: number) => {
        setIsModalVisible(true);
        setLoadingDetails(true);
        try {
            const res = await apiClient.get(`/orders/${id}`);
            setOrderDetails(res.data);
        } catch (e) {
            message.error('Ошибка загрузки деталей');
        } finally {
            setLoadingDetails(false);
        }
    };

    const columns = [
        { title: '№ Заказа', dataIndex: 'id', key: 'id' },
        { title: 'Клиент', dataIndex: 'customerName', key: 'user' },
        { title: 'Сумма', dataIndex: 'totalAmount', key: 'amount', render: (v: number) => `${v} ₽` },
        { 
            title: 'Управление Статусом', 
            dataIndex: 'status', 
            key: 'status', 
            render: (s: number, record: Order) => (
                <Select value={s} onChange={v => updateStatus(record.id, v)} style={{ width: 140 }}>
                    {statusMap.map((name, i) => <Select.Option key={i} value={i}>{name}</Select.Option>)}
                </Select>
            ) 
        },
        { 
            title: 'Действия', 
            key: 'actions', 
            render: (_: any, record: Order) => (
                <Button type="link" onClick={() => showDetails(record.id)}>Подробнее</Button>
            ) 
        }
    ];

    const detailColumns = [
        { 
            title: 'Фото', 
            dataIndex: 'mainImageUrl', 
            key: 'photo',
            render: (url: string) => <Avatar shape="square" size={48} src={url || '/placeholder.png'} />
        },
        { 
            title: 'Компонент', 
            dataIndex: 'componentName', 
            key: 'name',
            render: (text: string, record: OrderItemDto) => <Link to={`/catalog/${record.componentId}`}>{text}</Link>
        },
        { title: 'Количество', dataIndex: 'quantity', key: 'qty' },
        { title: 'Цена', dataIndex: 'price', key: 'price', render: (v: number) => `${v} ₽` }
    ];

    return (
        <div>
            <h2>Все заказы (Модерация)</h2>
            <Table dataSource={orders} columns={columns} rowKey="id" loading={loading} />

            <Modal
                title={`Детали заказа #${orderDetails?.id || ''}`}
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={[<Button key="close" onClick={() => setIsModalVisible(false)}>Закрыть</Button>]}
                width={700}
            >
                {loadingDetails || !orderDetails ? (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}><Spin size="large" /></div>
                ) : (
                    <>
                        <Descriptions bordered column={1} size="small" style={{ marginBottom: 16 }}>
                            <Descriptions.Item label="Адрес доставки">{orderDetails.deliveryAddress || 'Не указан'}</Descriptions.Item>
                            <Descriptions.Item label="Способ оплаты">{orderDetails.paymentMethod || 'Не указан'}</Descriptions.Item>
                        </Descriptions>
                        <h4 style={{ marginTop: 0 }}>Состав заказа:</h4>
                        <Table 
                            dataSource={orderDetails.items} 
                            columns={detailColumns} 
                            rowKey="componentName" 
                            pagination={false} 
                            size="small" 
                        />
                    </>
                )}
            </Modal>
        </div>
    );
};
