import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Tag, Button, Modal, Spin, Descriptions, Avatar } from 'antd';
import type { Order } from '../../types';
import { apiClient } from '../../api/client';

const statusMap = ["Новый", "Ожидает оплаты", "Оплачен", "В обработке", "Завершен", "Отменен"];
const colorMap = ["blue", "orange", "green", "cyan", "purple", "red"];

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
 * Компонент списка заказов клиента с возможностью просмотра деталей в модальном окне.
 */
export const ClientOrders: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);
    
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [orderDetails, setOrderDetails] = useState<OrderDetailDto | null>(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    useEffect(() => {
        setLoading(true);
        apiClient.get('/orders/my').then(res => setOrders(res.data)).finally(() => setLoading(false));
    }, []);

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
            console.error(e);
        } finally {
            setLoadingDetails(false);
        }
    };

    const columns = [
        { title: '№ Заказа', dataIndex: 'id', key: 'id' },
        { title: 'Дата', dataIndex: 'orderDate', key: 'date', render: (d: string) => new Date(d).toLocaleString() },
        { title: 'Сумма', dataIndex: 'totalAmount', key: 'amount', render: (v: number) => `${v} ₽` },
        { title: 'Статус', dataIndex: 'status', key: 'status', render: (s: number) => <Tag color={colorMap[s]}>{statusMap[s]}</Tag> },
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
            <h2>Мои заказы</h2>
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
