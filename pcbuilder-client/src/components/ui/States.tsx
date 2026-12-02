import { Spin, Empty, Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';

export const PageLoading = () => (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}>
        <Spin size="large" tip="Загрузка..." />
    </div>
);

export const PageEmpty = ({ description = 'Нет данных' }) => (
    <Empty description={description} />
);

export const PageError = ({ title = 'Ошибка', subTitle = 'Произошла ошибка при загрузке данных' }) => (
    <Result status="500" title={title} subTitle={subTitle} />
);

export const PageValidation = ({ errors }: { errors: string[] }) => (
    <Result 
        status="warning" 
        title="Ошибка валидации" 
        subTitle={
            <ul style={{ textAlign: 'left', display: 'inline-block' }}>
                {errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
        } 
    />
);

export const PageNotFound = () => {
    const navigate = useNavigate();
    return (
        <Result
            status="404"
            title="404"
            subTitle="К сожалению, запрашиваемая страница не существует."
            extra={<Button type="primary" onClick={() => navigate('/')}>На главную</Button>}
        />
    );
};
