# PCBuilder — клиент-серверное приложение

Веб-приложение проектирования конфигураций персональных компьютеров.
Сервер: ASP.NET Core 8, Entity Framework Core, PostgreSQL. Клиент: React, TypeScript, Vite.

## Состав
- `PCBuilder.API` — API, модели, миграции и правила совместимости.
- `pcbuilder-client` — веб-клиент.
- Issues — основные требования, тест-кейсы и выявленные проблемы конфигуратора.

В учебном прототипе также сохранены существующие разделы каталога, заказов и поддержки. В дополнительное задание перенесены только проверки, относящиеся к проектированию конфигураций ПК.

## Запуск через VS Code
Открыть папку проекта в VS Code. Требуются .NET SDK 8, Node.js с npm и PostgreSQL.
Создать отдельную пустую БД `PCBuilder` и пользователя с правами на её схему.

В терминале VS Code задать локальные параметры (значения в угловых скобках заменить своими):
```powershell
$env:ConnectionStrings__DefaultConnection='Host=localhost;Port=5432;Database=PCBuilder;Username=<user>;Password=<password>'
$env:JwtSettings__Secret='<случайный секрет не короче 32 байт>'
$env:ASPNETCORE_ENVIRONMENT='Development'
dotnet run --project PCBuilder.API --no-launch-profile --urls http://localhost:5080
```
При старте применяются миграции и создаётся демонстрационный каталог. Если нужны демонстрационные учётные записи, перед первым запуском задать `PCBUILDER_SEED_ADMIN_PASSWORD`, `PCBUILDER_SEED_MODERATOR_PASSWORD`, `PCBUILDER_SEED_CLIENT_PASSWORD`. Без них создаются случайные пароли; известные общие пароли в репозитории отсутствуют.

Во втором терминале VS Code:
```powershell
cd pcbuilder-client
npm ci
npm run dev
```
Открыть адрес, показанный Vite. API и изображения проксируются на порт 5080. Swagger: http://localhost:5080/swagger.

## Учёт качества
Область: выбор компонентов, стоимость, сокеты, память, питание, длина видеокарты и представление результатов. Идентификаторы FR и TC сохранены из лабораторных работ. Тест-кейсы в Issues являются спецификациями проверок; сам перенос не означает их успешное выполнение. Дефекты с пометкой «анализ кода» требуют повторной проверки на стенде.

Рекомендательная подсистема для дальнейшего развития ВКР не заявляется как реализованная функция текущего прототипа.

Исходники с сохранением структуры каталогов доступны в `PCBuilder-source.zip`. После скачивания распаковать архив и открыть его папку в VS Code.

## Матрица требований и проверок

| Требование | Тест-кейсы | Связанные дефекты |
|---|---|---|
| [FR-11: выбор и стоимость](https://github.com/SirNameless7/pcbuilder-client-server/issues/1) | [TC-050](https://github.com/SirNameless7/pcbuilder-client-server/issues/6), [TC-051](https://github.com/SirNameless7/pcbuilder-client-server/issues/7) | [BUG-02](https://github.com/SirNameless7/pcbuilder-client-server/issues/15) |
| [FR-12: сокеты и память](https://github.com/SirNameless7/pcbuilder-client-server/issues/2) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8), [TC-059](https://github.com/SirNameless7/pcbuilder-client-server/issues/9), [TC-060](https://github.com/SirNameless7/pcbuilder-client-server/issues/10) | [BUG-02](https://github.com/SirNameless7/pcbuilder-client-server/issues/15) |
| [FR-13: питание](https://github.com/SirNameless7/pcbuilder-client-server/issues/3) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8), [TC-062](https://github.com/SirNameless7/pcbuilder-client-server/issues/11), [TC-065](https://github.com/SirNameless7/pcbuilder-client-server/issues/12) | — |
| [FR-14: габариты GPU](https://github.com/SirNameless7/pcbuilder-client-server/issues/4) | [TC-070](https://github.com/SirNameless7/pcbuilder-client-server/issues/13) | — |
| [FR-15: результат анализа](https://github.com/SirNameless7/pcbuilder-client-server/issues/5) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8) | [BUG-01](https://github.com/SirNameless7/pcbuilder-client-server/issues/14) |

## Состояние проверок

Созданы 5 карточек требований, 8 основных тест-кейсов и 2 карточки дефектов. Тесты при переносе не запускались. Оба дефекта выявлены анализом исходного кода; шаги для подтверждения на стенде приведены в карточках.
