import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, message, Upload, Space } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { ComponentItem } from '../../types';
import { apiClient } from '../../api/client';

export const AdminComponents: React.FC = () => {
    const [items, setItems] = useState<ComponentItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const [fileList, setFileList] = useState<any[]>([]);
    const [form] = Form.useForm();

    const fetchItems = (page = 1, limit = 10) => {
        setLoading(true);
        apiClient.get(`/catalog/components?page=${page}&limit=${limit}`)
            .then(res => {
                setItems(res.data.items);
                setPagination({ current: res.data.page, pageSize: res.data.limit, total: res.data.total });
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchItems(); }, []);

    const handleTableChange = (pag: any) => {
        fetchItems(pag.current, pag.pageSize);
    };

    const handleDelete = async (id: number) => {
        try {
            await apiClient.delete(`/catalog/${id}`);
            message.success("Удалено");
            fetchItems(pagination.current, pagination.pageSize);
        } catch {
            message.error("Не удалось удалить");
        }
    };

    const handleEdit = (record: ComponentItem) => {
        setEditingId(record.id);
        form.setFieldsValue({ ...record });
        setFileList([]);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setFileList([]);
        setIsModalOpen(true);
    };

    const handleSave = async (values: any) => {
        const formData = new FormData();
        Object.keys(values).forEach(key => {
            if (values[key] !== undefined && values[key] !== null) {
                formData.append(key, values[key]);
            }
        });

        if (fileList.length > 0 && fileList[0].originFileObj) {
            formData.append('image', fileList[0].originFileObj);
        }

        try {
            if (editingId) {
                await apiClient.put(`/catalog/${editingId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                message.success("Обновлено");
            } else {
                await apiClient.post('/catalog', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                message.success("Создано");
            }
            setIsModalOpen(false);
            fetchItems(pagination.current, pagination.pageSize);
        } catch (e) {
            message.error("Ошибка сохранения");
        }
    };

    const columns = [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: 'Название', dataIndex: 'name', key: 'name' },
        { title: 'Тип (Код)', dataIndex: 'categoryCode', key: 'catCode' },
        { title: 'Склад', dataIndex: 'stock', key: 'stock' },
        { title: 'Цена', dataIndex: 'price', key: 'price' },
        { 
            title: 'Действия', 
            key: 'actions', 
            render: (_: any, record: ComponentItem) => (
                <Space>
                    <Button onClick={() => handleEdit(record)}>Редактировать</Button>
                    <Button danger onClick={() => handleDelete(record.id)}>Удалить</Button>
                </Space>
            ) 
        }
    ];

    return (
        <div>
            <h2>Управление каталогом</h2>
            <Button type="primary" onClick={handleAdd} style={{ marginBottom: 16 }}>Добавить деталь</Button>
            <Table 
                dataSource={items} 
                columns={columns} 
                rowKey="id" 
                loading={loading} 
                pagination={pagination}
                onChange={handleTableChange}
            />
            
            <Modal title={editingId ? "Редактировать деталь" : "Новая деталь"} open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={() => form.submit()}>
                <Form form={form} layout="vertical" onFinish={handleSave}>
                    <Form.Item name="name" label="Название" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="categoryCode" label="Код (CPU, GPU, MB...)" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="price" label="Цена ₽" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="stock" label="Количество на складе" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="description" label="Описание"><Input.TextArea rows={4} /></Form.Item>
                    
                    <Form.Item label="Изображение (Загрузка)">
                        <Upload 
                            listType="picture" 
                            maxCount={1}
                            beforeUpload={() => false}
                            onChange={(info) => setFileList(info.fileList)}
                            fileList={fileList}
                        >
                            <Button icon={<UploadOutlined />}>Выбрать фото из ФС</Button>
                        </Upload>
                    </Form.Item>

                    <Form.Item name="socket" label="Сокет (если CPU/MB)"><Input /></Form.Item>
                    <Form.Item name="powerDrawW" label="Энергопотребление W (TDP)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="wattage" label="Мощность W (для БП)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="gpuLengthMm" label="Длина GPU (мм)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="maxGpuLengthMm" label="Макс. длина GPU (Корпус)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
