import React, { useEffect, useState } from 'react';
import { Table, Select, message } from 'antd';
import { apiClient } from '../../api/client';

export const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchUsers = () => {
        setLoading(true);
        apiClient.get('/admin/users').then(res => setUsers(res.data)).finally(() => setLoading(false));
    };

    useEffect(() => { fetchUsers(); }, []);

    const updateRole = async (userId: string, role: string) => {
        try {
            await apiClient.post(`/admin/users/${userId}/roles`, { role });
            message.success('Роль обновлена');
            fetchUsers();
        } catch (e) {
            message.error('Ошибка изменения роли');
        }
    };

    const columns = [
        { title: 'Имя', dataIndex: 'displayName', key: 'name' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { 
            title: 'Роль', 
            dataIndex: 'roles', 
            key: 'roles', 
            render: (roles: string[], record: any) => (
                <Select value={roles[0] || 'Client'} onChange={v => updateRole(record.id, v)} style={{ width: 150 }}>
                    <Select.Option value="Client">Client</Select.Option>
                    <Select.Option value="Moderator">Moderator</Select.Option>
                    <Select.Option value="Admin">Admin</Select.Option>
                </Select>
            ) 
        }
    ];

    return (
        <div>
            <h2>Управление пользователями</h2>
            <Table dataSource={users} columns={columns} rowKey="id" loading={loading} />
        </div>
    );
};
