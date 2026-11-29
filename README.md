# Чистый старт

Веб-приложение для отслеживания отказа от вейпа. Прогресс хранится в Supabase.

## 1. Что нужно
- Node.js LTS: https://nodejs.org/
- Аккаунт Supabase и проект с выполненным `supabase/schema.sql`.

## 2. Настройка
1. Распакуйте архив.
2. В корне проекта скопируйте `.env.example` в `.env`.
3. Заполните значения:
   - `VITE_SUPABASE_URL` — Project URL.
   - `VITE_SUPABASE_ANON_KEY` — Publishable key (или legacy anon key).
4. Не добавляйте `service_role` или `secret` key в клиентский `.env`.

## 3. Запуск на компьютере
Откройте терминал в папке проекта и выполните:
```bash
npm install
npm run dev
```
Откройте адрес, который покажет Vite (обычно http://localhost:5173).

## 4. Публикация
Загрузите проект в GitHub, затем импортируйте репозиторий в Vercel.
Framework: Vite; Build command: `npm run build`; Output directory: `dist`.
Добавьте в Vercel те же две переменные окружения, что в `.env`, и выполните Deploy.
В Supabase → Authentication → URL Configuration укажите адрес опубликованного сайта в Site URL и Redirect URLs.

## Важно
Это стартовая версия. Расчёты затяжек и экономии приблизительные и зависят от введённых пользователем значений. Не вводите секретные ключи в клиентское приложение.
