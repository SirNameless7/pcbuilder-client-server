import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Tag, message, Typography } from 'antd';
import { apiClient } from '../../api/client';

const { Title, Paragraph } = Typography;

interface SupportTicket {
    id: number;
    userName: string;
    message: string;
    reply: string | null;
    status: number;
    createdAt: string;
}

export const ClientSupport: React.FC = () => {
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/support/my');
            setTickets(res.data);
        } catch (e) {
            message.error('Ошибка загрузки обращений');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handleCreate = async (values: { message: string }) => {
        try {
            await apiClient.post('/support', values);
            message.success('Обращение отправлено');
            setIsModalOpen(false);
            form.resetFields();
            fetchTickets();
        } catch (e) {
            message.error('Ошибка отправки');
        }
    };

    const columns = [
        { title: 'Дата', dataIndex: 'createdAt', key: 'date', render: (text: string) => new Date(text).toLocaleString() },
        { title: 'Ваш вопрос', dataIndex: 'message', key: 'message', render: (text: string) => <Paragraph ellipsis={{ rows: 2, expandable: true }}>{text}</Paragraph> },
        { title: 'Ответ', dataIndex: 'reply', key: 'reply', render: (text: string) => text ? <Paragraph ellipsis={{ rows: 2, expandable: true }} style={{ color: '#1890ff' }}>{text}</Paragraph> : <Text type="secondary">Ждем ответа</Text> },
        { 
            title: 'Статус', 
            dataIndex: 'status', 
            key: 'status', 
            render: (status: number) => {
                if (status === 0) return <Tag color="blue">Новое</Tag>;
                if (status === 1) return <Tag color="orange">В работе</Tag>;
                return <Tag color="green">Решено</Tag>;
            } 
        }
    ];

    const { Text } = Typography;

    return (
        <div>
            <Title level={2}>Мои обращения</Title>
            <Button type="primary" onClick={() => setIsModalOpen(true)} style={{ marginBottom: 16 }}>
                Написать в поддержку
            </Button>

            <Table 
                dataSource={tickets} 
                columns={columns} 
                rowKey="id" 
                loading={loading} 
                pagination={{ pageSize: 10 }}
            />

            <Modal title="Новое обращение" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={() => form.submit()}>
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="message" label="Опишите вашу проблему" rules={[{ required: true, message: 'Обязательное поле' }]}>
                        <Input.TextArea rows={5} placeholder="Текст обращения..." />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
