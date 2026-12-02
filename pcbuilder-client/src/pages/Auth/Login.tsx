import React, { useState } from 'react';
import { Card, Form, Input, Button, message, Tabs } from 'antd';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types';
import { apiClient } from '../../api/client';
import { useNavigate } from 'react-router-dom';

export const Login: React.FC = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('1');
    const [form] = Form.useForm();

    const onLoginFinish = async (values: any) => {
        setLoading(true);
        try {
            const res = await apiClient.post<{ token: string, user: User }>('/auth/login', values);
            login(res.data.token, res.data.user);
            message.success('Успешный вход');
            navigate('/');
        } catch (e) {
            message.error('Ошибка входа: Неверный email или пароль');
        } finally {
            setLoading(false);
        }
    };

    const onRegisterFinish = async (values: any) => {
        setLoading(true);
        try {
            await apiClient.post('/auth/register', values);
            message.success('Регистрация успешна! Входим в систему...');
            
            // Auto login after registration
            const res = await apiClient.post<{ token: string, user: User }>('/auth/login', {
                email: values.email,
                password: values.password
            });
            login(res.data.token, res.data.user);
            navigate('/');
        } catch (e: any) {
            message.error('Ошибка регистрации: ' + (e.response?.data?.message || 'Возможно, email уже занят'));
        } finally {
            setLoading(false);
        }
    };

    const items = [
        {
            key: '1',
            label: 'Вход',
            children: (
                <Form layout="vertical" onFinish={onLoginFinish}>
                    <Form.Item label="Email" name="email" rules={[{ required: true }]}>
                        <Input type="email" placeholder="example@mail.com" />
                    </Form.Item>
                    <Form.Item label="Пароль" name="password" rules={[{ required: true }]}>
                        <Input.Password placeholder="Ваш пароль" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>Войти</Button>
                </Form>
            )
        },
        {
            key: '2',
            label: 'Регистрация',
            children: (
                <Form form={form} layout="vertical" onFinish={onRegisterFinish}>
                    <Form.Item label="Имя пользователя" name="displayName" rules={[{ required: true }]}>
                        <Input placeholder="Иван И." />
                    </Form.Item>
                    <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
                        <Input type="email" placeholder="example@mail.com" />
                    </Form.Item>
                    <Form.Item label="Пароль" name="password" rules={[{ required: true, min: 6 }]}>
                        <Input.Password placeholder="Мин. 6 символов, заглавная, цифра и спец.символ" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>Зарегистрироваться</Button>
                </Form>
            )
        }
    ];

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100%' }}>
            <Card style={{ width: 450, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: 24, marginTop: 0 }}>PC Builder Store</h2>
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} centered />
            </Card>
        </div>
    );
};
