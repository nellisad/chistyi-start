import React, { useEffect, useState } from 'react'
import { supabase } from './supabase'

const dateText = d => new Date(d).toLocaleDateString('ru-RU')
const symptomOptions = ['Тяга к никотину', 'Головная боль', 'Кашель', 'Раздражительность', 'Тревожность', 'Трудно сосредоточиться', 'Проблемы со сном', 'Усталость', 'Повышенный аппетит', 'Изменение настроения', 'Сухость во рту', 'Другое']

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
  { title: 'Если произошёл срыв', text: 'Не превращай одну ошибку в повод всё бросить. Разберись, что стало причиной, и продолжай путь. При сильной зависимости можно обратиться за поддержкой к врачу.' },
  { title: 'Убери запас жидкости', text: 'Не храни рядом картриджи, жидкости и одноразки «на всякий случай». Доступность делает импульсивное возвращение к привычке намного проще.' },
  { title: 'Составь план на сложный момент', text: 'Заранее реши, что будешь делать при сильной тяге: выйти на улицу, выпить воды, написать другу или заняться коротким делом.' },
  { title: 'Измени утренний ритуал', text: 'Если раньше первым делом после пробуждения тянулся к вейпу, замени этот момент другим действием: душем, завтраком или небольшой зарядкой.' },
  { title: 'После еды сразу переключайся', text: 'Если тяга появляется после еды, заранее придумай новый ритуал: почистить зубы, помыть посуду или пройтись несколько минут.' },
  { title: 'Не проверяй себя затяжкой', text: 'Не нужно выяснять, можешь ли ты контролировать себя одной затяжкой. Самый надёжный способ не вернуться к привычке — не начинать снова.' },
  { title: 'Сделай паузу в привычных местах', text: 'Временно избегай мест и ситуаций, где все обычно парят. Позже будет легче возвращаться туда, когда новые привычки укрепятся.' },
  { title: 'Подготовь занятие для рук', text: 'Держи под рукой ручку, антистресс или небольшую игрушку. Иногда помогает занять именно руки, которые привыкли держать вейп.' },
  { title: 'Не заменяй вейп сигаретами', text: 'Отказ от вейпа не стоит превращать в переход на обычные сигареты. Если тяжело справляться с никотиновой зависимостью, обсуди безопасную поддержку с врачом.' },
  { title: 'Следи за сном', text: 'Недосып может усиливать раздражительность и затруднять борьбу с тягой. Постарайся ложиться примерно в одно время и давать себе достаточно отдыха.' },
  { title: 'Ешь регулярно', text: 'Не пропускай приёмы пищи и держи под рукой обычный перекус. Голод и усталость могут сделать сложный момент ещё сложнее.' },
  { title: 'Запиши свою причину', text: 'Напиши в заметках, почему решил отказаться от вейпа. Перечитай этот список, когда появится мысль вернуться к старой привычке.' },
  { title: 'Посчитай, на что копишь', text: 'Представь конкретную вещь или впечатление, на которое можно откладывать сэкономленные деньги. Видимая цель помогает замечать пользу отказа.' },
  { title: 'Попроси друзей не предлагать', text: 'Скажи друзьям, что пока не хочешь даже пробовать. Поддержать тебя можно просто не предлагая вейп и не паря рядом.' },
  { title: 'Не жди идеального настроения', text: 'Тебе не обязательно каждый день чувствовать мотивацию. Иногда достаточно просто придерживаться решения, даже если сегодня оно даётся нелегко.' },
  { title: 'Разбей день на короткие отрезки', text: 'Не думай сразу о том, что впереди месяцы без вейпа. Сосредоточься на ближайшем часе, а затем на следующем.' },
  { title: 'Отмечай ситуации без тяги', text: 'Замечай моменты, когда ты занят делом и совсем не вспоминаешь о вейпе. Это напоминание, что жизнь постепенно перестраивается.' },
  { title: 'Не сравнивай свой темп', text: 'У всех отказ проходит по-разному. Неудачный день или сильная тяга не означают, что у тебя получается хуже, чем у других.' },
  { title: 'Подготовься к вечеринке', text: 'Перед встречей, где могут парить, реши заранее, что ответишь на предложение. Можно взять безалкогольный напиток и держаться рядом с теми, кто поддерживает.' },
  { title: 'Устрой цифровую уборку', text: 'Удали из избранного магазины и каналы, которые напоминают о покупке вейпа. Уменьши количество ненужных соблазнов в ленте.' },
  { title: 'Поблагодари себя за усилия', text: 'В конце дня вспомни хотя бы одну ситуацию, в которой ты не вернулся к вейпу. Признай эту победу, даже если день был непростым.' }
]

export default function App() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [profile, setProfile] = useState(null)
  const [relapses, setRelapses] = useState([])
  const [checkins, setCheckins] = useState([])
  const [symptomLogs, setSymptomLogs] = useState([])
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [symptomIntensity, setSymptomIntensity] = useState('Умеренно')
  const [symptomNote, setSymptomNote] = useState('')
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
    const symptoms = await supabase.from('symptom_logs').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(50)
    if (!symptoms.error) setSymptomLogs(symptoms.data || [])
    else setMsg('Не удалось загрузить дневник самочувствия: ' + symptoms.error.message)
  }

  async function auth(signup) {
    if (!email.trim() || !password) {
      setMsg('Заполни почту и пароль.')
      return
    }
    if (signup && password.length < 6) {
      setMsg('Пароль должен содержать минимум 6 символов.')
      return
    }
    if (signup && password !== confirmPassword) {
      setMsg('Пароли не совпадают. Проверь оба поля.')
      return
    }
    if (!supabase) {
      setMsg('Сначала добавь настройки Supabase в файл .env')
      return
    }
    const result = signup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setMsg(result.error.message)
    else if (signup) setMsg('Аккаунт создан! Проверь почту, если требуется подтверждение регистрации.')
    else setMsg('Вход выполнен')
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

  async function saveSymptoms() {
    if (!selectedSymptoms.length) {
      setMsg('Сначала выбери хотя бы одно ощущение.')
      return
    }
    const { error } = await supabase.from('symptom_logs').insert({
      user_id: session.user.id,
      symptoms: selectedSymptoms,
      intensity: symptomIntensity,
      note: symptomNote.trim() || null
    })
    if (error) {
      setMsg('Не удалось сохранить отметку: ' + error.message)
      return
    }
    setSelectedSymptoms([])
    setSymptomIntensity('Умеренно')
    setSymptomNote('')
    setMsg('Отметка о самочувствии сохранена.')
    const result = await supabase.from('symptom_logs').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(50)
    if (!result.error) setSymptomLogs(result.data || [])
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

  if (!supabase) return <main className="auth"><h1>Чистый старт</h1><p>Добавь настройки Supabase в Netlify.</p></main>

  if (!session) return (
    <main className="auth">
      <div className="brand-mark">✦</div>
      <p className="auth-kicker">ЧИСТЫЙ СТАРТ</p>
      <h1>{authMode === 'login' ? 'С возвращением' : 'Создать аккаунт'}</h1>
      <p>{authMode === 'login' ? 'Войди, чтобы продолжить свой путь без вейпа.' : 'Создай личный профиль и начни отслеживать свой прогресс.'}</p>
      <form onSubmit={e => { e.preventDefault(); auth(authMode === 'signup') }}>
        <label className="auth-label">Электронная почта
          <input type="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="auth-label">Пароль
          <input type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} placeholder="Минимум 6 символов" value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {authMode === 'signup' && <label className="auth-label">Повтори пароль
          <input type="password" autoComplete="new-password" placeholder="Введи пароль ещё раз" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
        </label>}
        <button type="submit">{authMode === 'login' ? 'Войти' : 'Зарегистрироваться'}</button>
      </form>
      <p className="message auth-message">{msg}</p>
      <div className="auth-switch">
        <span>{authMode === 'login' ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?'}</span>
        <button className="auth-link" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setMsg(''); setPassword(''); setConfirmPassword('') }}>
          {authMode === 'login' ? 'Создать аккаунт' : 'Войти'}
        </button>
      </div>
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
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home"><span className="brand-mark">✦</span><span>Чистый<br />старт</span></a>
        <nav>
          <a className="active" href="#home"><span>⌂</span>Главная</a>
          <a href="#stats"><span>▥</span>Статистика</a>
          <a href="#advice"><span>✧</span>Советы</a>
          <a href="#wellbeing"><span>♡</span>Самочувствие</a>
          <a href="#achievements"><span>♜</span>Достижения</a>
          <a href="#settings"><span>⚙</span>Настройки</a>
        </nav>
        <div className="sidebar-note"><span>✦</span><b>Ты можешь<br />бросить!</b><small>Шаг за шагом. День за днём.</small></div>
        <button className="sidebar-logout" onClick={() => supabase.auth.signOut()}>↪ Выйти</button>
      </aside>

      <main className="dashboard" id="home">
        <header className="topbar">
          <div><p className="eyebrow">ТВОЙ ЛИЧНЫЙ ПРОГРЕСС</p><h1>Шаг за шагом к свободе от вейпа</h1><p>Ты сильнее, чем кажется. Продолжай в своём темпе.</p></div>
          <div className="profile-dot">✦</div>
        </header>

        <section className="hero">
          <div className="hero-icon">◷</div>
          <div className="hero-copy"><span>ТЫ НЕ ПАРИШЬ УЖЕ</span><strong>{days} дн. {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</strong><small>● Отличный результат. Так держать!</small></div>
        </section>

        <section className="stats" id="stats">
          <article className="stat-card"><span className="stat-icon">₽</span><b>{Math.round(money).toLocaleString('ru-RU')} ₽</b><span>Сэкономлено</span></article>
          <article className="stat-card"><span className="stat-icon">⊘</span><b>~ {savedPuffs.toLocaleString('ru-RU')}</b><span>Несделанных затяжек</span></article>
          <article className="stat-card"><span className="stat-icon">✓</span><b>{checkins.length}</b><span>Отмеченных дней</span></article>
        </section>

        <div className="content-grid">
          <section className="progress-card">
            <div className="section-title"><div><span className="eyebrow">ТВОЙ ПУТЬ</span><h2>Каждый день имеет значение</h2></div><span className="live-dot">● В процессе</span></div>
            <div className="progress-visual"><div className="progress-ring"><div><b>{days}</b><span>дней</span></div></div><div className="progress-copy"><b>Ты уже прошёл часть пути</b><p>Не сравнивай себя с другими. Важен каждый час, который ты выбираешь провести без вейпа.</p><span>Таймер обновляется каждую секунду</span></div></div>
          </section>

          <section className="advice" id="advice">
            <div className="section-title"><div><span className="eyebrow">НЕБОЛЬШАЯ ПОДСКАЗКА</span><h2>Совет дня</h2></div><span className="bulb">✦</span></div>
            <div className="advice-card" aria-live="polite">
              <span className="advice-count">СОВЕТ {tipIndex + 1} ИЗ {tips.length}</span>
              <h3>{tips[tipIndex].title}</h3><p>{tips[tipIndex].text}</p>
              <div className="advice-controls"><button className="advice-prev" onClick={() => setTipIndex((tipIndex - 1 + tips.length) % tips.length)}>← Назад</button><button className="advice-next" onClick={() => setTipIndex((tipIndex + 1) % tips.length)}>Другой совет →</button></div>
            </div>
          </section>
        </div>

        <section className="wellbeing-card" id="wellbeing">
          <div className="section-title"><div><span className="eyebrow">ДНЕВНИК СОСТОЯНИЯ</span><h2>Как ты себя чувствуешь?</h2></div><span className="wellbeing-icon">♡</span></div>
          <p className="wellbeing-intro">Отметь ощущения, которые замечаешь сегодня. Записи сохраняются в твоём аккаунте — можно отслеживать изменения со временем.</p>
          <div className="symptom-options">
            {symptomOptions.map(item => <button type="button" key={item} className={selectedSymptoms.includes(item) ? 'symptom-option selected' : 'symptom-option'} onClick={() => setSelectedSymptoms(current => current.includes(item) ? current.filter(x => x !== item) : [...current, item])}>{selectedSymptoms.includes(item) ? '✓ ' : '+ '}{item}</button>)}
          </div>
          <label className="symptom-label">Насколько сильно ощущается?
            <select value={symptomIntensity} onChange={e => setSymptomIntensity(e.target.value)}>
              <option>Слабо</option><option>Умеренно</option><option>Сильно</option>
            </select>
          </label>
          <label className="symptom-label">Комментарий (необязательно)
            <textarea value={symptomNote} onChange={e => setSymptomNote(e.target.value)} placeholder="Например: кашель появился вечером..." />
          </label>
          <button onClick={saveSymptoms}>Сохранить отметку</button>
          <div className="symptom-history"><h3>Последние записи</h3>
            {symptomLogs.length ? symptomLogs.map(entry => <article className="symptom-entry" key={entry.id}>
              <div><b>{(entry.symptoms || []).join(' · ')}</b><span>{new Date(entry.created_at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })} · {entry.intensity || 'Без оценки'}</span>{entry.note && <p>{entry.note}</p>}</div>
            </article>) : <p className="symptom-empty">Пока записей нет. Отметь своё первое ощущение выше.</p>}
          </div>
          <p className="symptom-disclaimer">Дневник помогает наблюдать за самочувствием, но не ставит диагноз. Если симптомы сильные, ухудшаются или долго не проходят, обратись к врачу. При выраженной одышке или боли в груди нужна срочная медицинская помощь.</p>
        </section>

        <section className="daily-card" id="achievements">
          <div><span className="eyebrow">ЕЩЁ ОДИН ШАГ ВПЕРЁД</span><h2>Отметь сегодняшний день</h2><p>Зафиксируй свою маленькую победу. Она имеет значение.</p></div>
          <button onClick={checkin}>✓ Отметить день</button>
        </section>

        <section className="settings-card" id="settings">
          <div className="section-title"><div><span className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</span><h2>Твои настройки</h2></div></div>
          <div className="settings-grid"><label>Расходы на вейп в день, ₽<input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} /></label><label>Затяжек в день примерно<input type="number" min="0" value={puffs} onChange={e => setPuffs(e.target.value)} /></label></div>
          <p className="message">{msg || 'Настройки сохраняются автоматически после ввода.'}</p><button onClick={saveSettings}>Сохранить сейчас</button>
        </section>

        <section className="relapse-card">
          <span className="eyebrow">БЕЗ ОСУЖДЕНИЯ</span><h2>Если случился срыв</h2><p>Это не отменяет твои усилия. Зафиксируй его и начни новый отсчёт.</p>
          <textarea placeholder="Что произошло? (необязательно)" value={note} onChange={e => setNote(e.target.value)} />
          <button className="danger" onClick={relapse}>Зафиксировать срыв и начать заново</button>
          <div className="relapse-history"><h3>История срывов</h3>{relapses.length ? relapses.map(r => <p key={r.id}>{dateText(r.relapse_date)} — {r.note || 'Без заметки'}</p>) : <p>Пока срывов не записано.</p>}</div>
        </section>
        <footer>«Чистый старт» — маленькие шаги каждый день.</footer>
      </main>
    </div>
  )
}
