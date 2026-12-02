import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Row, Col, Typography, Button, message, Image, Spin, Descriptions, Rate, List, Form, Input, Tag, Space, Modal } from 'antd';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { ComponentItem } from '../../types';

const { Title, Text, Paragraph } = Typography;

/**
 * Отзыв о компоненте
 */
interface ReviewDto {
    id: number;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
    isHidden: boolean;
}

/**
 * Детальная информация о компоненте, включая галерею и отзывы
 */
interface ComponentDetailsDto extends ComponentItem {
    description?: string;
    mainImageUrl: string;
    galleryImages: string[];
    reviews: ReviewDto[];
    isFavorite: boolean;
}

/**
 * Страница карточки товара: галерея, характеристики, отзывы, добавление в корзину/избранное
 */
export const ProductDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { token, user, role } = useAuth();
    const [details, setDetails] = useState<ComponentDetailsDto | null>(null);
    const [loading, setLoading] = useState(true);
    const [form] = Form.useForm();
    const [editForm] = Form.useForm();
    const [submittingReview, setSubmittingReview] = useState(false);
    const [editingReview, setEditingReview] = useState<ReviewDto | null>(null);

    const fetchDetails = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get(`/catalog/${id}`);
            setDetails(res.data);
        } catch (e) {
            message.error('Ошибка загрузки товара');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, [id]);

    /**
     * Добавление текущего товара в корзину
     */
    const handleAddToCart = () => {
        if (!details) return;
        const cartStr = localStorage.getItem('cart');
        const cart = cartStr ? JSON.parse(cartStr) : [];
        cart.push({ ...details, mainImageUrl: details.mainImageUrl }); // Save generic version to cart
        localStorage.setItem('cart', JSON.stringify(cart));
        message.success(`${details.name} добавлен в корзину`);
    };

    /**
     * Добавление или удаление товара из избранного
     */
    const toggleFavorite = async () => {
        if (!token) {
            message.warning("Только авторизованные пользователи могут добавлять в избранное");
            return;
        }
        try {
            const res = await apiClient.post(`/catalog/${id}/favorite`);
            setDetails(prev => prev ? { ...prev, isFavorite: res.data.isFavorite } : null);
            message.success(res.data.isFavorite ? 'Добавлено в избранное' : 'Удалено из избранного');
        } catch (e) {
            message.error("Ошибка при работе с избранным");
        }
    };

    const onReviewSubmit = async (values: any) => {
        if (!token) {
            message.warning("Только авторизованные пользователи могут оставлять отзывы");
            return;
        }
        setSubmittingReview(true);
        try {
            await apiClient.post(`/catalog/${id}/reviews`, values);
            message.success('Отзыв успешно добавлен');
            form.resetFields();
            fetchDetails(); // Reload to get new review
        } catch (e) {
            message.error("Ошибка при отправке отзыва");
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleEditReview = async (values: any) => {
        if (!editingReview) return;
        try {
            await apiClient.put(`/catalog/reviews/${editingReview.id}`, values);
            message.success('Отзыв обновлен');
            setEditingReview(null);
            fetchDetails();
        } catch (e) {
            message.error('Ошибка редактирования отзыва');
        }
    };

    const toggleReviewVisibility = async (reviewId: number) => {
        try {
            await apiClient.put(`/catalog/reviews/${reviewId}/toggle-visibility`);
            message.success('Статус отзыва изменен');
            fetchDetails();
        } catch (e) {
            message.error('Ошибка изменения статуса');
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', marginTop: 100 }}><Spin size="large" /></div>;
    }

    if (!details) {
        return <div style={{ textAlign: 'center', marginTop: 100 }}><Title level={3}>Товар не найден</Title></div>;
    }

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
            {/* Хлебные крошки / Назад */}
            <div style={{ marginBottom: 16 }}>
                <Link to="/catalog">← Вернуться в каталог</Link>
            </div>

            <Row gutter={[32, 32]}>
                {/* Левая колонка - Галерея */}
                <Col xs={24} md={10}>
                    <Card bodyStyle={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        {details.mainImageUrl ? (
                            <Image 
                                src={details.mainImageUrl} 
                                alt={details.name} 
                                style={{ maxHeight: 400, objectFit: 'contain' }}
                                fallback="/placeholder.png"
                            />
                        ) : (
                            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', width: '100%' }}>
                                <Text type="secondary">Нет изображения</Text>
                            </div>
                        )}
                        
                        {details.galleryImages?.length > 0 && (
                            <div style={{ marginTop: 16, display: 'flex', gap: 8, overflowX: 'auto', width: '100%' }}>
                                <Image.PreviewGroup>
                                    {details.galleryImages.map((imgPath, idx) => (
                                        <Image 
                                            key={idx} 
                                            width={80} 
                                            height={80} 
                                            src={imgPath} 
                                            style={{ objectFit: 'cover', borderRadius: 4, cursor: 'pointer' }} 
                                            fallback="/placeholder.png"
                                        />
                                    ))}
                                </Image.PreviewGroup>
                            </div>
                        )}
                    </Card>
                </Col>

                {/* Правая колонка - Информация */}
                <Col xs={24} md={14}>
                    <Title level={2} style={{ marginTop: 0 }}>{details.name}</Title>
                    <Tag color="blue">{details.categoryName}</Tag>
                    {details.stock > 0 ? <Tag color="green">В наличии ({details.stock} шт.)</Tag> : <Tag color="red">Нет в наличии</Tag>}

                    <div style={{ margin: '24px 0' }}>
                        <Title level={1} style={{ color: '#1890ff', margin: 0 }}>{details.price} ₽</Title>
                    </div>

                    <div style={{ display: 'flex', gap: 16, marginBottom: 32 }}>
                        <Button type="primary" size="large" onClick={handleAddToCart} disabled={details.stock === 0} style={{ width: 200 }}>
                            В корзину
                        </Button>
                        <Button 
                            size="large" 
                            onClick={toggleFavorite} 
                            danger={details.isFavorite} // Red border if favorited
                        >
                            {details.isFavorite ? 'Удалить из избранного ♥' : 'В избранное ♡'}
                        </Button>
                    </div>

                    <Title level={4}>Характеристики</Title>
                    <Descriptions bordered size="small" column={1}>
                        {details.socket && <Descriptions.Item label="Сокет">{details.socket}</Descriptions.Item>}
                        {details.memoryType && <Descriptions.Item label="Тип памяти">{details.memoryType}</Descriptions.Item>}
                        {details.ramSlots && <Descriptions.Item label="Слоты RAM">{details.ramSlots}</Descriptions.Item>}
                        {details.wattage && <Descriptions.Item label="Мощность (Вт)">{details.wattage}</Descriptions.Item>}
                        {details.powerDrawW && <Descriptions.Item label="Энергопотребление (Вт)">{details.powerDrawW}</Descriptions.Item>}
                        {details.gpuLengthMm && <Descriptions.Item label="Длина GPU (мм)">{details.gpuLengthMm}</Descriptions.Item>}
                        {details.maxGpuLengthMm && <Descriptions.Item label="Макс. длина GPU (мм)">{details.maxGpuLengthMm}</Descriptions.Item>}
                    </Descriptions>

                    {details.description && (
                        <div style={{ marginTop: 24 }}>
                            <Title level={4}>Описание товара</Title>
                            <Paragraph style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                                {details.description}
                            </Paragraph>
                        </div>
                    )}
                </Col>
            </Row>

            {/* Блок отзывов */}
            <div style={{ marginTop: 48 }}>
                <Title level={3}>Отзывы ({details.reviews?.length || 0})</Title>
                <Row gutter={[32, 32]}>
                    <Col xs={24} md={12}>
                        <List
                            itemLayout="horizontal"
                            dataSource={details.reviews}
                            renderItem={item => (
                                    <List.Item
                                        actions={[]}
                                        style={{ opacity: item.isHidden ? 0.6 : 1 }}
                                    >
                                        <List.Item.Meta
                                            title={<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Space>
                                                    <span>{item.userName}</span>
                                                    {item.isHidden && <Tag color="red">Скрыт</Tag>}
                                                </Space>
                                                <Space>
                                                    {user?.id === item.userId && (
                                                        <Button type="link" size="small" onClick={() => {
                                                            setEditingReview(item);
                                                            editForm.setFieldsValue({ rating: item.rating, comment: item.comment });
                                                        }}>Редактировать</Button>
                                                    )}
                                                    {role === 'Admin' && (
                                                        <Button type="link" size="small" danger={!item.isHidden} onClick={() => toggleReviewVisibility(item.id)}>
                                                            {item.isHidden ? "Восстановить" : "Скрыть"}
                                                        </Button>
                                                    )}
                                                    <span style={{ color: '#999', fontSize: 12 }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                                                </Space>
                                            </div>}
                                            description={
                                                <div>
                                                    <Rate disabled value={item.rating} size="small" style={{ fontSize: 14 }} />
                                                    <Paragraph style={{ marginTop: 8 }}>{item.comment}</Paragraph>
                                                </div>
                                            }
                                        />
                                </List.Item>
                            )}
                            locale={{ emptyText: 'Нет отзывов. Будьте первыми!' }}
                        />
                    </Col>
                    
                    <Col xs={24} md={12}>
                        <Card title="Оставить отзыв" style={{ background: '#141414' }}>
                            <Form form={form} layout="vertical" onFinish={onReviewSubmit}>
                                <Form.Item name="rating" label="Оценка" rules={[{ required: true, message: 'Выберите оценку' }]}>
                                    <Rate />
                                </Form.Item>
                                <Form.Item name="comment" label="Комментарий" rules={[{ required: true, message: 'Напишите комментарий' }]}>
                                    <Input.TextArea rows={4} placeholder="Поделитесь впечатлениями о товаре..." />
                                </Form.Item>
                                <Button type="primary" htmlType="submit" loading={submittingReview}>Отправить отзыв</Button>
                            </Form>
                        </Card>
                    </Col>
                </Row>
            </div>

            <Modal 
                title="Редактировать отзыв" 
                open={!!editingReview} 
                onCancel={() => setEditingReview(null)} 
                onOk={() => editForm.submit()}
                destroyOnClose
            >
                <Form form={editForm} layout="vertical" onFinish={handleEditReview}>
                    <Form.Item name="rating" label="Оценка" rules={[{ required: true, message: 'Выберите оценку' }]}>
                        <Rate />
                    </Form.Item>
                    <Form.Item name="comment" label="Комментарий" rules={[{ required: true, message: 'Напишите комментарий' }]}>
                        <Input.TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
