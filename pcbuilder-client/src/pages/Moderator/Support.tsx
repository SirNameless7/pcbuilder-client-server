import React, { useEffect, useState } from 'react';
import { Table, Drawer, Form, Input, Tag, message, Typography, Button, Card } from 'antd';
import { apiClient } from '../../api/client';

const { Title, Text, Paragraph } = Typography;

interface SupportTicket {
    id: number;
    userId: string;
    userName: string;
    message: string;
    reply: string | null;
    status: number;
    createdAt: string;
}

export const ModeratorSupport: React.FC = () => {
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
    const [form] = Form.useForm();

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/support/all');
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

    const openTicket = (record: SupportTicket) => {
        setSelectedTicket(record);
        form.setFieldsValue({ reply: record.reply || '' });
        setDrawerOpen(true);
    };

    const handleReply = async (values: { reply: string }) => {
        if (!selectedTicket) return;
        try {
            await apiClient.put(`/support/${selectedTicket.id}/reply`, values);
            message.success('Ответ отправлен');
            setDrawerOpen(false);
            fetchTickets();
        } catch (e) {
            message.error('Ошибка при отправке ответа');
        }
    };

    const columns = [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: 'Пользователь', dataIndex: 'userName', key: 'userName' },
        { title: 'Свободен?', dataIndex: 'status', key: 'status', render: (status: number) => {
            if (status === 0) return <Tag color="blue">Новое</Tag>;
            if (status === 1) return <Tag color="orange">В работе</Tag>;
            return <Tag color="green">Решено</Tag>;
        }},
        { title: 'Дата', dataIndex: 'createdAt', key: 'date', render: (text: string) => new Date(text).toLocaleString() },
        { 
            title: 'Действие', 
            key: 'action', 
            render: (_: any, record: SupportTicket) => (
                <Button type={record.status === 2 ? 'default' : 'primary'} onClick={() => openTicket(record)}>
                    {record.status === 2 ? 'Посмотреть' : 'Ответить'}
                </Button>
            ) 
        }
    ];

    return (
        <div>
            <Title level={2}>Обращения пользователей (Service Desk)</Title>

            <Table 
                dataSource={tickets} 
                columns={columns} 
                rowKey="id" 
                loading={loading} 
                pagination={{ pageSize: 15 }}
            />

            <Drawer
                title={`Тикет #${selectedTicket?.id}`}
                placement="right"
                width={500}
                onClose={() => setDrawerOpen(false)}
                open={drawerOpen}
            >
                {selectedTicket && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <Text type="secondary">От: {selectedTicket.userName}</Text><br/>
                            <Text type="secondary">Дата: {new Date(selectedTicket.createdAt).toLocaleString()}</Text>
                        </div>
                        
                        <Card size="small">
                            <Title level={5}>Сообщение клиента:</Title>
                            <Paragraph style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
                                {selectedTicket.message}
                            </Paragraph>
                        </Card>

                        {selectedTicket.status === 2 ? (
                            <Card size="small" style={{ borderColor: '#1890ff' }}>
                                <Title level={5}>Ваш ответ:</Title>
                                <Paragraph style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
                                    {selectedTicket.reply}
                                </Paragraph>
                            </Card>
                        ) : (
                            <Form form={form} layout="vertical" onFinish={handleReply}>
                                <Form.Item 
                                    name="reply" 
                                    label="Ответ модератора:" 
                                    rules={[{ required: true, message: 'Обязательное поле' }]}
                                >
                                    <Input.TextArea rows={6} placeholder="Напишите ответ..." />
                                </Form.Item>
                                <Button type="primary" htmlType="submit" block>
                                    Ответить и закрыть обращение
                                </Button>
                            </Form>
                        )}
                    </div>
                )}
            </Drawer>
        </div>
    );
};
