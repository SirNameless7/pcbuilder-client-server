# PCBuilder — клиент-серверное приложение

Веб-приложение проектирования конфигураций персональных компьютеров.
Сервер: ASP.NET Core 8, Entity Framework Core, PostgreSQL. Клиент: React, TypeScript, Vite.

## Состав
- `PCBuilder.API` — API, модели, миграции и правила совместимости.
- `pcbuilder-client` — веб-клиент.
- Issues — основные требования, тест-кейсы и выявленные проблемы конфигуратора.

Приложение также включает каталог, учётные записи, заказы и поддержку.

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

## Требования и тестовая документация
В Issues размещены 29 функциональных требований, 123 тест-кейса, четыре проверки интерфейса и четыре открытых дефекта. [Указатель документации](https://github.com/SirNameless7/pcbuilder-client-server/issues/46) связывает требования, проверки и баг-репорты.

Карточки содержат критерии приёмки, предусловия, шаги и ожидаемые результаты. Фактические результаты указаны для подтверждённых проверок. Наличие тест-кейса не означает, что он выполнен.

Основные сценарии конфигуратора: выбор компонентов и расчёт стоимости, сокеты, память, питание, длина видеокарты и представление результатов. Рекомендательная подсистема предусмотрена для дальнейшего развития и не заявляется как реализованная функция.

Исходный код клиента и API размещён в каталогах репозитория. Архив `PCBuilder-source.zip` дополнительно содержит изображения каталога: перед запуском извлечь из него каталог `PCBuilder.API/wwwroot` в одноимённый каталог проекта.

## Матрица требований и проверок

| Требование | Тест-кейсы | Связанные дефекты |
|---|---|---|
| [FR-11: выбор и стоимость](https://github.com/SirNameless7/pcbuilder-client-server/issues/1) | [TC-050](https://github.com/SirNameless7/pcbuilder-client-server/issues/6), [TC-051](https://github.com/SirNameless7/pcbuilder-client-server/issues/7) | [BUG-02](https://github.com/SirNameless7/pcbuilder-client-server/issues/15), [BUG-04](https://github.com/SirNameless7/pcbuilder-client-server/issues/17) |
| [FR-12: сокеты и память](https://github.com/SirNameless7/pcbuilder-client-server/issues/2) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8), [TC-059](https://github.com/SirNameless7/pcbuilder-client-server/issues/9), [TC-060](https://github.com/SirNameless7/pcbuilder-client-server/issues/10) | [BUG-02](https://github.com/SirNameless7/pcbuilder-client-server/issues/15) |
| [FR-13: питание](https://github.com/SirNameless7/pcbuilder-client-server/issues/3) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8), [TC-062](https://github.com/SirNameless7/pcbuilder-client-server/issues/11), [TC-065](https://github.com/SirNameless7/pcbuilder-client-server/issues/12) | [BUG-03](https://github.com/SirNameless7/pcbuilder-client-server/issues/16) |
| [FR-14: габариты GPU](https://github.com/SirNameless7/pcbuilder-client-server/issues/4) | [TC-070](https://github.com/SirNameless7/pcbuilder-client-server/issues/13) | — |
| [FR-15: результат анализа](https://github.com/SirNameless7/pcbuilder-client-server/issues/5) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8) | [BUG-01](https://github.com/SirNameless7/pcbuilder-client-server/issues/14), [BUG-03](https://github.com/SirNameless7/pcbuilder-client-server/issues/16), [BUG-04](https://github.com/SirNameless7/pcbuilder-client-server/issues/17) |

## Результаты основных проверок
- Выбор и удаление компонентов, пересчёт стоимости и сообщения анализа подтверждены для указанных в тест-кейсах условий.
- Журнал API содержит 12 вариантов: десять соответствуют ожиданиям, два выявляют дефекты обработки некорректного состава.
- В интерфейсе обнаружены расхождение потребления в сводке и окне анализа, а также обрезание карточек на узком снимке 375 × 812. Отдельная проверка размера 390 × 844 не подтверждена.
- Сведения об ошибке при недоступности сервера находятся в комментарии к #5; читаемого снимка уведомления нет.

[Журнал API, тестовые данные и снимки интерфейса](https://github.com/user-attachments/files/35644036/Lab7-evidence.zip).

Открытые дефекты:
- [BUG-01: неизвестные ID](https://github.com/SirNameless7/pcbuilder-client-server/issues/14).
- [BUG-02: несколько компонентов одной категории](https://github.com/SirNameless7/pcbuilder-client-server/issues/15).
- [BUG-03: 0 Вт в сводке](https://github.com/SirNameless7/pcbuilder-client-server/issues/16).
- [BUG-04: узкий экран](https://github.com/SirNameless7/pcbuilder-client-server/issues/17).

Исправление дефектов не подтверждено. Полное выполнение всех 123 тест-кейсов не заявляется.

## Автоматизированные проверки
Коллекции API содержат 41 запрос с 68 проверками и 47 запросов со 150 проверками. В сохранённых результатах ошибок нет.

В `Lab8/script.cjs` реализованы три проверки элементов экранов и три сценария конфигуратора. Все шесть проверок завершились успешно; они охватывают выбранные элементы и действия, а не все функции приложения.

Запуск через терминал VS Code:
```powershell
cd Lab8
npm ci
node script.cjs
```

Для установленного Chrome можно задать переменную `CHROME_PATH`. Клиент и API должны быть запущены. Журнал результатов: `Lab8/results/results.json`.
