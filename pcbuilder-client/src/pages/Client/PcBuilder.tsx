import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Row, Col, Modal, List, Avatar, message, Tag, Space, Drawer } from 'antd';
import { PlusOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { apiClient } from '../../api/client';
import type { ComponentItem } from '../../types';

const { Title, Text } = Typography;

const categories = [
    { code: 'CPU', label: 'Процессор' },
    { code: 'MB', label: 'Материнская плата' },
    { code: 'RAM', label: 'Оперативная память' },
    { code: 'GPU', label: 'Видеокарта' },
    { code: 'STORAGE', label: 'Накопитель' },
    { code: 'PSU', label: 'Блок питания' },
    { code: 'CASE', label: 'Корпус' }
];

export const PcBuilder: React.FC = () => {
    const [slots, setSlots] = useState<Record<string, ComponentItem | null>>({
        CPU: null, MB: null, RAM: null, GPU: null, STORAGE: null, PSU: null, CASE: null
    });

    const [isDrawerVisible, setIsDrawerVisible] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [catalogItems, setCatalogItems] = useState<ComponentItem[]>([]);
    const [loadingCatalog, setLoadingCatalog] = useState(false);

    const [validating, setValidating] = useState(false);
    const [validationResult, setValidationResult] = useState<any>(null);
    const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);

    // Подгрузка каталога при открытии drawer'а нужной категории
    useEffect(() => {
        if (activeCategory && isDrawerVisible) {
            setLoadingCatalog(true);
            apiClient.get('/catalog/components', { params: { category: activeCategory, limit: 100 } })
                .then(res => setCatalogItems(res.data.items))
                .catch(() => message.error("Ошибка загрузки деталей"))
                .finally(() => setLoadingCatalog(false));
        }
    }, [activeCategory, isDrawerVisible]);

    const openDrawer = (catCode: string) => {
        setActiveCategory(catCode);
        setIsDrawerVisible(true);
    };

    const handleSelectComponent = (item: ComponentItem) => {
        if (activeCategory) {
            setSlots(prev => ({ ...prev, [activeCategory]: item }));
        }
        setIsDrawerVisible(false);
    };

    const handleRemoveFromSlot = (catCode: string) => {
        setSlots(prev => ({ ...prev, [catCode]: null }));
    };

    const handleValidate = async () => {
        const selectedIds = Object.values(slots).filter(c => c !== null).map(c => c!.id);
        if (selectedIds.length === 0) {
            message.warning("Сначала добавьте хотя бы одну деталь");
            return;
        }

        setValidating(true);
        try {
            const res = await apiClient.post('/pcbuilder/validate', selectedIds);
            setValidationResult(res.data);
            setIsValidationModalOpen(true);
        } catch (e) {
            message.error("Не удалось проверить сборку");
        } finally {
            setValidating(false);
        }
    };

    const handleAddToCart = () => {
        const selectedComponents = Object.values(slots).filter(c => c !== null) as ComponentItem[];
        if (selectedComponents.length === 0) {
            message.warning("Сборка пуста!");
            return;
        }

        const bundleId = Date.now().toString();
        const bundleName = 'Кастомная сборка от ' + new Date().toLocaleDateString();
        
        const itemsToAdd = selectedComponents.map(c => ({
            ...c,
            bundleId,
            bundleName
        }));

        const cartStr = localStorage.getItem('cart');
        const cart = cartStr ? JSON.parse(cartStr) : [];
        cart.push(...itemsToAdd);
        localStorage.setItem('cart', JSON.stringify(cart));
        message.success("Сборка добавлена в корзину!");
    };

    const totalPrice = Object.values(slots).reduce((sum, c) => sum + (c?.price || 0), 0);
    const totalPower = Object.values(slots).reduce((sum, c) => sum + (c?.powerDrawW || 0), 0);

    return (
        <div style={{ padding: '0 20px', maxWidth: 1000, margin: '0 auto' }}>
            <Title level={2}>Конфигуратор ПК</Title>
            
            <Row gutter={[24, 24]}>
                <Col xs={24} md={16}>
                    {categories.map((cat) => {
                        const item = slots[cat.code];
                        return (
                            <Card key={cat.code} size="small" style={{ marginBottom: 16 }}>
                                <Row align="middle" justify="space-between">
                                    <Col span={6}>
                                        <Text strong>{cat.label}</Text>
                                    </Col>
                                    <Col span={14}>
                                        {item ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <Avatar src={item.mainImageUrl || "/placeholder.png"} shape="square" />
                                                <Text>{item.name}</Text>
                                            </div>
                                        ) : (
                                            <Text type="secondary">Не выбрано</Text>
                                        )}
                                    </Col>
                                    <Col span={4} style={{ textAlign: 'right' }}>
                                        {item ? (
                                            <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleRemoveFromSlot(cat.code)}>Удалить</Button>
                                        ) : (
                                            <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer(cat.code)}>Выбрать</Button>
                                        )}
                                    </Col>
                                </Row>
                            </Card>
                        );
                    })}
                </Col>

                <Col xs={24} md={8}>
                    <Card title="Итого к сборке" style={{ position: 'sticky', top: 20 }}>
                        <div style={{ marginBottom: 16 }}>
                            <Text>Суммарное энергопотребление:</Text>
                            <Title level={4} style={{ marginTop: 0 }}>{totalPower} Вт</Title>
                        </div>
                        <div style={{ marginBottom: 24 }}>
                            <Text>Итоговая стоимость:</Text>
                            <Title level={2} style={{ color: '#1890ff', marginTop: 0 }}>{totalPrice} ₽</Title>
                        </div>
                        
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Button size="large" block onClick={handleValidate} loading={validating}>
                                Проверить совместимость
                            </Button>
                            <Button type="primary" size="large" block onClick={handleAddToCart}>
                                Добавить в корзину
                            </Button>
                        </Space>
                    </Card>
                </Col>
            </Row>

            {/* Выбор комплектующих Drawer */}
            <Drawer
                title={`Выбор: ${categories.find(c => c.code === activeCategory)?.label}`}
                placement="right"
                width={500}
                onClose={() => setIsDrawerVisible(false)}
                open={isDrawerVisible}
            >
                <List
                    loading={loadingCatalog}
                    itemLayout="horizontal"
                    dataSource={catalogItems}
                    renderItem={item => (
                        <List.Item
                            actions={[<Button type="primary" onClick={() => handleSelectComponent(item)}>Выбрать</Button>]}
                        >
                            <List.Item.Meta
                                avatar={<Avatar src={item.mainImageUrl || "/placeholder.png"} shape="square" size={64} />}
                                title={item.name}
                                description={
                                    <div>
                                        <Text strong>{item.price} ₽</Text><br/>
                                        <Text type="secondary" style={{ fontSize: 12 }}>Остаток: {item.stock}</Text>
                                    </div>
                                }
                            />
                        </List.Item>
                    )}
                    locale={{ emptyText: 'Нет в наличии' }}
                />
            </Drawer>

            {/* Модалка результатов проверки */}
            <Modal
                title="Анализ совместимости"
                open={isValidationModalOpen}
                onCancel={() => setIsValidationModalOpen(false)}
                footer={[<Button key="ok" type="primary" onClick={() => setIsValidationModalOpen(false)}>ОК</Button>]}
            >
                {validationResult && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {validationResult.isValid ? (
                            <Tag color="success" icon={<CheckCircleOutlined />} style={{ padding: '8px', fontSize: 16, textAlign: 'center' }}>
                                Система совместима!
                            </Tag>
                        ) : (
                            <Tag color="error" icon={<CloseCircleOutlined />} style={{ padding: '8px', fontSize: 16, textAlign: 'center' }}>
                                Найдены критические ошибки!
                            </Tag>
                        )}

                        {validationResult.errors?.length > 0 && (
                            <div>
                                <Text strong style={{ color: '#ff4d4f' }}>Ошибки:</Text>
                                <ul>
                                    {validationResult.errors.map((e: string, i: number) => <li key={i}><Text type="danger">{e}</Text></li>)}
                                </ul>
                            </div>
                        )}

                        {validationResult.warnings?.length > 0 && (
                            <div>
                                <Text strong style={{ color: '#faad14' }}>Предупреждения:</Text>
                                <ul>
                                    {validationResult.warnings.map((w: string, i: number) => <li key={i}><Text type="warning">{w}</Text></li>)}
                                </ul>
                            </div>
                        )}

                        <Card size="small">
                            <div>Текущее потребление: <b>{validationResult.totalPowerDraw} Вт</b></div>
                            <div>Рекомендуемая мощность БП: <b style={{ color: '#1890ff' }}>{validationResult.recommendedPsuWattage} Вт</b></div>
                        </Card>
                    </div>
                )}
            </Modal>
        </div>
    );
};
