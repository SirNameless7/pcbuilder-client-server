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
Область: выбор компонентов, стоимость, сокеты, память, питание, длина видеокарты и представление результатов. Идентификаторы FR и TC сохранены из лабораторных работ. В Issues приведены условия, шаги, ожидаемые и фактические результаты проверок. Требования оформлены пользовательскими историями с критериями приёмки.

Рекомендательная подсистема для дальнейшего развития ВКР не заявляется как реализованная функция текущего прототипа.

Исходный код клиента и API размещён в каталогах репозитория. Архив `PCBuilder-source.zip` дополнительно содержит изображения каталога: перед запуском извлечь из него каталог `PCBuilder.API/wwwroot` в одноимённый каталог проекта.

## Матрица требований и проверок

| Требование | Тест-кейсы | Связанные дефекты |
|---|---|---|
| [FR-11: выбор и стоимость](https://github.com/SirNameless7/pcbuilder-client-server/issues/1) | [TC-050](https://github.com/SirNameless7/pcbuilder-client-server/issues/6), [TC-051](https://github.com/SirNameless7/pcbuilder-client-server/issues/7) | [BUG-02](https://github.com/SirNameless7/pcbuilder-client-server/issues/15), [BUG-04](https://github.com/SirNameless7/pcbuilder-client-server/issues/17) |
| [FR-12: сокеты и память](https://github.com/SirNameless7/pcbuilder-client-server/issues/2) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8), [TC-059](https://github.com/SirNameless7/pcbuilder-client-server/issues/9), [TC-060](https://github.com/SirNameless7/pcbuilder-client-server/issues/10) | [BUG-02](https://github.com/SirNameless7/pcbuilder-client-server/issues/15) |
| [FR-13: питание](https://github.com/SirNameless7/pcbuilder-client-server/issues/3) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8), [TC-062](https://github.com/SirNameless7/pcbuilder-client-server/issues/11), [TC-065](https://github.com/SirNameless7/pcbuilder-client-server/issues/12) | [BUG-03](https://github.com/SirNameless7/pcbuilder-client-server/issues/16) |
| [FR-14: габариты GPU](https://github.com/SirNameless7/pcbuilder-client-server/issues/4) | [TC-070](https://github.com/SirNameless7/pcbuilder-client-server/issues/13) | — |
| [FR-15: результат анализа](https://github.com/SirNameless7/pcbuilder-client-server/issues/5) | [TC-058](https://github.com/SirNameless7/pcbuilder-client-server/issues/8) | [BUG-01](https://github.com/SirNameless7/pcbuilder-client-server/issues/14), [BUG-03](https://github.com/SirNameless7/pcbuilder-client-server/issues/16), [BUG-04](https://github.com/SirNameless7/pcbuilder-client-server/issues/17) |

## Состояние проверок

Лабораторная работа №7: оформлены 5 пользовательских историй, выполнены 8 основных тест-кейсов, зарегистрированы 4 подтверждённых дефекта.

Прогон 27.11.2026 включает 12 API-сценариев: 10 соответствуют ожидаемому поведению, 2 выявляют дефекты обработки некорректного состава. Проверки интерфейса подтвердили выбор и удаление компонентов, пересчёт стоимости, сообщения о совместимости, ошибках и предупреждениях. Обнаружены нулевое потребление в сводке и обрезание интерфейса при ширине 390 px.

01.12.2026 пройдена проверка недоступности сервера: показано сообщение об ошибке, выбранный компонент сохранён.

- [Журнал API, тестовые данные и снимки интерфейса](https://github.com/user-attachments/files/35644036/Lab7-evidence.zip).
- [Проверка недоступности сервера и снимок результата](https://github.com/SirNameless7/pcbuilder-client-server/issues/5).
- [BUG-01: неизвестные ID](https://github.com/SirNameless7/pcbuilder-client-server/issues/14).
- [BUG-02: несколько компонентов одной категории](https://github.com/SirNameless7/pcbuilder-client-server/issues/15).
- [BUG-03: 0 Вт в сводке](https://github.com/SirNameless7/pcbuilder-client-server/issues/16).
- [BUG-04: узкий экран](https://github.com/SirNameless7/pcbuilder-client-server/issues/17).

Все четыре дефекта остаются открытыми; исправление и повторное тестирование ещё не выполнены.


## Повторная проверка и автоматизация интерфейса
02.12.2026 повторно выполнены коллекции ЛР5 (41 запрос, 68 проверок) и ЛР6 (47 запросов, 150 проверок), ошибок нет. Все 12 ответов API ЛР7 совпали с предыдущим прогоном; зарегистрированные дефекты остаются открытыми.

В `Lab8/script.cjs` реализованы 3 проверки элементов экранов и 3 сценария конфигуратора. Все 6 тестов пройдены. Запуск: `cd Lab8`, `npm ci`, `node script.cjs`. Для установленного Chrome можно задать переменную `CHROME_PATH`. Клиент и API должны быть запущены. Журнал — `Lab8/results/results.json`.
