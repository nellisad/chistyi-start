import React, { useEffect, useState } from 'react'
import { supabase } from './supabase'

const dateText = d => new Date(d).toLocaleDateString('ru-RU')

const tips = [
  { title: 'Пережди волну тяги', text: 'Отложи решение на 5–10 минут. Выпей воды, немного пройдись или переключись на другое занятие. Желание обычно приходит волнами и постепенно ослабевает.' },
  { title: 'Убери устройство', text: 'Убери вейп, жидкости и зарядку из поля зрения. Чем меньше напоминаний о привычке, тем проще не действовать на автомате.' },
  { title: 'Найди замену привычке', text: 'Попробуй жвачку, леденец без сахара, воду через трубочку или займи руки небольшим предметом.' },
  { title: 'Вода и движение', text: 'Когда хочется парить, выпей стакан воды и смени обстановку. Даже короткая прогулка помогает переключиться.' },
  { title: 'Избегай одной затяжки', text: 'Мысль «только один раз» часто возвращает старую привычку. Напомни себе, зачем ты решил отказаться от вейпа.' },
  { title: 'Подготовь ответ', text: 'Если друзья предложат попарить, заранее приготовь короткий ответ: «Не, я бросаю». Не нужно долго оправдываться.' },
  { title: 'Заметь свои триггеры', text: 'Запомни, в какие моменты сильнее всего тянет к вейпу: после еды, от скуки, в дороге или рядом с парящими людьми. Так будет проще подготовиться.' },
  { title: 'Переключи внимание', text: 'Включи музыку, выйди на короткую прогулку, поиграй или займись делом, которое требует внимания. Дай себе время переждать импульс.' },
  { title: 'Не ругай себя за раздражение', text: 'В первые дни отказа настроение и концентрация могут меняться. Постарайся выспаться, делать паузы и не требовать от себя слишком многого.' },
  { title: 'Попроси поддержки', text: 'Расскажи близкому человеку, что решил отказаться от вейпа. Можно написать ему именно в тот момент, когда особенно хочется сорваться.' },
  { title: 'Измени привычный маршрут', text: 'Если обычно парил в определённом месте или по дороге, попробуй временно выбрать другой маршрут или занятие.' },
  { title: 'Отмечай маленькие победы', text: 'Каждый час и каждый день без вейпа — уже результат. Посмотри на таймер и вспомни, сколько времени ты уже продержался.' },
  { title: 'Если произошёл срыв', text: 'Не превращай одну ошибку в повод всё бросить. Разберись, что стало причиной, и продолжай путь. При сильной зависимости можно обратиться за поддержкой к врачу.' }
]

export default function App() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState(null)
  const [relapses, setRelapses] = useState([])
  const [checkins, setCheckins] = useState([])
  const [price, setPrice] = useState('0')
  const [puffs, setPuffs] = useState('0')
  const [settingsReady, setSettingsReady] = useState(false)
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [now, setNow] = useState(Date.now())
  const [tipIndex, setTipIndex] = useState(() => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000) % tips.length)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) load()
  }, [session])

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [])

  async function load() {
    const uid = session.user.id
    const p = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    if (p.error) {
      setMsg('Не удалось загрузить настройки: ' + p.error.message)
      return
    }
    if (p.data) {
      setProfile(p.data)
      setPrice(String(p.data.vape_price ?? 0))
      setPuffs(String(p.data.puffs_per_day ?? 0))
      setSettingsReady(true)
    } else {
      setMsg('Профиль не найден. Обнови страницу или войди заново.')
    }

    const r = await supabase.from('relapses').select('*').eq('user_id', uid).order('relapse_date', { ascending: false })
    if (!r.error) setRelapses(r.data || [])
    const c = await supabase.from('daily_checkins').select('*').eq('user_id', uid).order('checkin_date', { ascending: false })
    if (!c.error) setCheckins(c.data || [])
  }

  async function auth(signup) {
    if (!supabase) {
      setMsg('Сначала добавь настройки Supabase в файл .env')
      return
    }
    const result = signup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setMsg(result.error.message)
    else setMsg(signup ? 'Проверь почту для подтверждения регистрации.' : 'Вход выполнен')
  }

  async function saveSettings() {
    if (!session) return
    setMsg('Сохраняю настройки…')
    const { error } = await supabase.from('profiles').update({
      vape_price: Number(price) || 0,
      puffs_per_day: Number(puffs) || 0
    }).eq('id', session.user.id)
    setMsg(error ? 'Ошибка сохранения: ' + error.message : 'Настройки сохранены')
    if (!error) load()
  }

  // Автоматически сохраняем настройки после небольшого перерыва в вводе.
  useEffect(() => {
    if (!session || !profile || !settingsReady) return
    const timeout = setTimeout(async () => {
      const { error } = await supabase.from('profiles').update({
        vape_price: Number(price) || 0,
        puffs_per_day: Number(puffs) || 0
      }).eq('id', session.user.id)
      setMsg(error ? 'Не удалось сохранить настройки: ' + error.message : 'Настройки автоматически сохранены')
    }, 700)
    return () => clearTimeout(timeout)
  }, [price, puffs, session, profile, settingsReady])

  async function checkin() {
    const { error } = await supabase.from('daily_checkins').insert({ user_id: session.user.id })
    setMsg(error ? 'Сегодня уже отмечено или произошла ошибка: ' + error.message : 'День отмечен!')
    load()
  }

  async function relapse() {
    if (!confirm('Зафиксировать срыв и начать отсчёт заново?')) return
    const { error } = await supabase.from('relapses').insert({ user_id: session.user.id, note })
    if (error) {
      setMsg('Не удалось записать срыв: ' + error.message)
      return
    }
    const update = await supabase.from('profiles').update({ quit_date: new Date().toISOString() }).eq('id', session.user.id)
    if (update.error) {
      setMsg('Срыв записан, но не удалось перезапустить таймер: ' + update.error.message)
      return
    }
    setNote('')
    setMsg('Новый старт начат. Один срыв не отменяет весь прогресс.')
    load()
  }

  if (!supabase) return <main><h1>Чистый старт</h1><p>Добавь VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в настройки Netlify.</p></main>

  if (!session) return (
    <main className="auth">
      <h1>Чистый старт</h1>
      <p>Твой путь к жизни без вейпа начинается здесь.</p>
      <input placeholder="Электронная почта" value={email} onChange={e => setEmail(e.target.value)} />
      <input placeholder="Пароль" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={() => auth(false)}>Войти</button>
      <button className="secondary" onClick={() => auth(true)}>Создать аккаунт</button>
      <p>{msg}</p>
    </main>
  )

  const started = profile?.quit_date ? new Date(profile.quit_date) : new Date()
  const elapsed = Math.max(0, now - started.getTime())
  const totalSeconds = Math.floor(elapsed / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const money = (elapsed / 86400000) * (Number(price) || 0)
  const savedPuffs = Math.floor((elapsed / 86400000) * (Number(puffs) || 0))

  return (
    <main>
      <header>
        <div><h1>Чистый старт</h1><p>Каждый день без вейпа — это победа.</p></div>
        <button className="secondary" onClick={() => supabase.auth.signOut()}>Выйти</button>
      </header>

      <section className="hero">
        <span>Ты без вейпа уже</span>
        <strong>{days} дн. {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</strong>
        <p>Дни · часы · минуты · секунды</p>
        <p>Продолжай. Не нужно быть идеальным — важно продолжать.</p>
      </section>

      <section className="stats">
        <article><b>{savedPuffs.toLocaleString('ru-RU')}</b><span>примерно несделанных затяжек</span></article>
        <article><b>{Math.round(money).toLocaleString('ru-RU')} ₽</b><span>примерно сэкономлено</span></article>
        <article><b>{checkins.length}</b><span>отмеченных дней</span></article>
      </section>

      <section>
        <h2>Сегодня</h2><p>Отметь день без вейпа, когда будешь готов.</p>
        <button onClick={checkin}>Отметить день</button>
      </section>

      <section className="advice">
        <div className="advice-heading">
          <span>СОВЕТЫ</span>
          <h2>Совет дня</h2>
        </div>
        <div className="advice-card" aria-live="polite">
          <span className="advice-count">Совет {tipIndex + 1} из {tips.length}</span>
          <h3>{tips[tipIndex].title}</h3>
          <p>{tips[tipIndex].text}</p>
          <div className="advice-controls">
            <button className="advice-prev" onClick={() => setTipIndex((tipIndex - 1 + tips.length) % tips.length)}>← Назад</button>
            <button className="advice-next" onClick={() => setTipIndex((tipIndex + 1) % tips.length)}>Другой совет →</button>
          </div>
        </div>
      </section>

      <section>
        <h2>Твои настройки</h2>
        <label>Расходы на вейп в день, ₽<input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} /></label>
        <label>Затяжек в день примерно<input type="number" min="0" value={puffs} onChange={e => setPuffs(e.target.value)} /></label>
        <p className="message">{msg || 'Настройки сохраняются автоматически после ввода.'}</p>
        <button onClick={saveSettings}>Сохранить сейчас</button>
      </section>

      <section>
        <h2>Если случился срыв</h2>
        <p>Это не обнуляет твои усилия. Зафиксируй его и начни новый отсчёт.</p>
        <textarea placeholder="Что произошло? (необязательно)" value={note} onChange={e => setNote(e.target.value)} />
        <button className="danger" onClick={relapse}>Зафиксировать срыв и начать заново</button>
      </section>

      <section>
        <h2>История срывов</h2>
        {relapses.length ? relapses.map(r => <p key={r.id}>{dateText(r.relapse_date)} — {r.note || 'Без заметки'}</p>) : <p>Пока срывов не записано.</p>}
      </section>
      <footer>«Чистый старт» — маленькие шаги каждый день.</footer>
    </main>
  )
}
