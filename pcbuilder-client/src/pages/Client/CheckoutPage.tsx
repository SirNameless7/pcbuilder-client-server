import React, { useState } from 'react';
import { Card, Form, Input, Select, Button, message, Result, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../api/client';

const { Title } = Typography;

export const CheckoutPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const onFinish = async (values: any) => {
        const cartStr = localStorage.getItem('cart');
        if (!cartStr) {
            message.error("Корзина пуста");
            navigate('/cart');
            return;
        }

        const cart = JSON.parse(cartStr);
        setLoading(true);

        try {
            await apiClient.post('/orders/checkout', {
                componentIds: cart.map((c: any) => c.id),
                isCustomBuild: true,
                deliveryAddress: values.deliveryAddress,
                paymentMethod: values.paymentMethod
            });
            
            localStorage.removeItem('cart');
            setSuccess(true);
        } catch (e) {
            message.error("Ошибка при оформлении заказа");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <Result
                status="success"
                title="Заказ успешно оформлен!"
                subTitle="Мы уже начали его сборку. Отслеживать статус заказа можно в личном кабинете."
                extra={[
                    <Button type="primary" key="orders" onClick={() => navigate('/orders')}>
                        Мои заказы
                    </Button>,
                    <Button key="catalog" onClick={() => navigate('/catalog')}>
                        Вернуться в каталог
                    </Button>
                ]}
            />
        );
    }

    return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 40, width: '100%' }}>
            <Card style={{ width: 500, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <Title level={3} style={{ marginTop: 0, marginBottom: 24, textAlign: 'center' }}>Оформление заказа</Title>
                <Form layout="vertical" onFinish={onFinish}>
                    <Form.Item 
                        label="Адрес доставки" 
                        name="deliveryAddress" 
                        rules={[{ required: true, message: 'Укажите адрес доставки' }]}
                    >
                        <Input.TextArea rows={3} placeholder="г. Москва, ул. Пушкина..." />
                    </Form.Item>
                    
                    <Form.Item 
                        label="Способ оплаты" 
                        name="paymentMethod" 
                        rules={[{ required: true, message: 'Выберите способ оплаты' }]}
                    >
                        <Select placeholder="Выберите способ">
                            <Select.Option value="Card_Online">Картой онлайн</Select.Option>
                            <Select.Option value="Card_Courier">Картой курьеру</Select.Option>
                            <Select.Option value="Cash">Наличными при получении</Select.Option>
                        </Select>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" loading={loading} block size="large">
                        Подтвердить заказ
                    </Button>
                </Form>
            </Card>
        </div>
    );
};
