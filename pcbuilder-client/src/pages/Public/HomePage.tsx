import React from 'react';
import { Typography, Button, Row, Col, Card } from 'antd';
import { RocketOutlined, BuildOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph } = Typography;

export const HomePage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div style={{ padding: '24px 0' }}>
            <div style={{ textAlign: 'center', marginBottom: 48, marginTop: 48 }}>
                <Title level={1}>Добро пожаловать в PC Builder Store</Title>
                <Paragraph style={{ fontSize: 18, color: '#aaa', maxWidth: 600, margin: '0 auto' }}>
                    Соберите идеальный компьютер вашей мечты. Наша платформа проверит все 
                    компоненты на совместимость и поможет подобрать лучшую конфигурацию.
                </Paragraph>
                <div style={{ marginTop: 32 }}>
                    <Button type="primary" size="large" icon={<BuildOutlined />} onClick={() => navigate('/builder')} style={{ marginRight: 16 }}>
                        Создать сборку
                    </Button>
                    <Button size="large" onClick={() => navigate('/catalog')}>
                        Перейти в каталог
                    </Button>
                </div>
            </div>

            <Row gutter={[24, 24]} justify="center" style={{ marginTop: 64 }}>
                <Col xs={24} md={8}>
                    <Card hoverable style={{ textAlign: 'center' }}>
                        <RocketOutlined style={{ fontSize: 48, color: '#177ddc', marginBottom: 16 }} />
                        <Title level={3}>Мощные процессоры</Title>
                        <Paragraph>Обновите ядро своей системы для максимальной производительности в играх и задачах.</Paragraph>
                        <Button type="link" onClick={() => navigate('/catalog?category=CPU')}>Посмотреть CPU</Button>
                    </Card>
                </Col>
                <Col xs={24} md={8}>
                    <Card hoverable style={{ textAlign: 'center' }}>
                        <SettingOutlined style={{ fontSize: 48, color: '#177ddc', marginBottom: 16 }} />
                        <Title level={3}>Надежные сборки</Title>
                        <Paragraph>Умный конфигуратор ПК сам предотвратит выбор несовместимых друг с другом деталей.</Paragraph>
                        <Button type="link" onClick={() => navigate('/builder')}>Собрать ПК</Button>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};
