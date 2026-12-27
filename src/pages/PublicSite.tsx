import { useEffect, useState } from 'react';
import Reveal from '../components/Reveal';
import { IconArrow, IconCalendar, IconPin } from '../components/icons';
import { CONTENT, LANGS, LOCALES, UI, type Lang, type UiStrings } from '../i18n';
import {
  loadMedia,
  loadMeetings,
  nextMeeting,
  pastMeetings,
  type Meeting,
} from '../services/store';

function fmtDate(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function fmtTime(iso: string, locale: string) {
  return new Date(iso).toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function useCountdown(target: string | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!target) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [target]);
  if (!target) return null;
  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    mins: Math.floor(diff / 60000) % 60,
    secs: Math.floor(diff / 1000) % 60,
  };
}

function NextCallout({
  meeting,
  t,
  locale,
}: {
  meeting: Meeting | null;
  t: UiStrings;
  locale: string;
}) {
  const cd = useCountdown(meeting?.date ?? null);
  if (!meeting || !cd) return null;
  return (
    <div className="next-callout">
      <div>
        <div className="label">{t.nextMeeting}</div>
        <div className="when">{fmtDate(meeting.date, locale)}</div>
        <div className="meta">
          {fmtTime(meeting.date, locale)} · {meeting.location}
        </div>
      </div>
      <div className="countdown" aria-label={t.countdownLabel}>
        <div className="cd"><b>{cd.days}</b><span>{t.days}</span></div>
        <div className="cd"><b>{String(cd.hours).padStart(2, '0')}</b><span>{t.hrs}</span></div>
        <div className="cd"><b>{String(cd.mins).padStart(2, '0')}</b><span>{t.min}</span></div>
        <div className="cd"><b>{String(cd.secs).padStart(2, '0')}</b><span>{t.sec}</span></div>
      </div>
    </div>
  );
}

function LanguageSwitcher({
  lang,
  onLangChange,
  label,
}: {
  lang: Lang;
  onLangChange: (l: Lang) => void;
  label: string;
}) {
  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          className={`lang-btn${lang === l.code ? ' active' : ''}`}
          aria-pressed={lang === l.code}
          onClick={() => onLangChange(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export default function PublicSite({
  lang,
  onLangChange,
}: {
  lang: Lang;
  onLangChange: (l: Lang) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [meetings] = useState(loadMeetings);
  const [media] = useState(loadMedia);
  const next = nextMeeting(meetings);
  const past = pastMeetings(meetings);
  const t = UI[lang];
  const c = CONTENT[lang];
  const locale = LOCALES[lang];

  return (
    <>
      <header className="topbar glass-nav">
        <div className="wrap topbar-inner">
          <a className="wordmark" href="#/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Rautia<span>.</span></a>
          <nav className={`nav${menuOpen ? ' open' : ''}`} aria-label="Sections">
            <a className="glass-pill" href="#history" onClick={() => setMenuOpen(false)}>{t.navHistory}</a>
            <a className="glass-pill" href="#lives" onClick={() => setMenuOpen(false)}>{t.navLives}</a>
            <a className="glass-pill" href="#beliefs" onClick={() => setMenuOpen(false)}>{t.navBeliefs}</a>
            <a className="glass-pill" href="#needs" onClick={() => setMenuOpen(false)}>{t.navNeeds}</a>
            <a className="glass-pill" href="#meetings" onClick={() => setMenuOpen(false)}>{t.navMeetings}</a>
            <a className="glass-pill" href="#gallery" onClick={() => setMenuOpen(false)}>{t.navGallery}</a>
          </nav>
          <div className="topbar-actions">
            <LanguageSwitcher lang={lang} onLangChange={onLangChange} label={t.language} />
            <button
              className="menu-btn"
              aria-label={menuOpen ? t.close : t.menu}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? t.close : t.menu}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero-grid">
              <div className="glass-panel hero-copy">
                <hr className="hero-rule" />
                <h1>{t.heroTitle}</h1>
                <p className="standfirst">{t.heroStandfirst}</p>
                <div className="hero-actions">
                  <a className="btn btn-primary" href="#history">
                    {t.readStory} <IconArrow size={16} />
                  </a>
                  <a className="btn glass-btn" href="#meetings">
                    <IconCalendar size={16} /> {t.nextMeeting}
                  </a>
                </div>
              </div>
              <figure className="hero-media">
                <img src="/images/fields.jpg" alt={t.heroCaption} />
                <figcaption>{t.heroCaption}</figcaption>
              </figure>
            </div>
            <NextCallout meeting={next} t={t} locale={locale} />
          </div>
        </section>

        <div className="facts">
          <div className="wrap facts-grid glass-panel">
            {c.facts.map((f) => (
              <div className="fact" key={f.label}>
                <div className="k">{f.label}</div>
                <div className="v">{f.value}</div>
              </div>
            ))}
          </div>
        </div>

        {c.sections.map((s, i) => (
          <section className="section" id={s.id} key={s.id}>
            <div className="wrap">
              <Reveal>
                <div className="glass-panel section-panel">
                  <div className="section-head">
                    <h2>{s.title}</h2>
                    <span className="index">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="lead">{s.lead}</p>
                  {s.paragraphs.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </Reveal>
              {s.id === 'beliefs' && (
                <Reveal delay={80}>
                  <div className="glass-panel festival-panel">
                    <div className="festival-list">
                      {c.festivals.map((f) => (
                        <div className="festival-row" key={f.name}>
                          <h3>{f.name}</h3>
                          <p>{f.note}</p>
                        </div>
                      ))}
                    </div>
                    <figure className="festival-figure">
                      <img src="/images/diwali.jpg" alt={t.diwaliCaption} />
                      <figcaption>{t.diwaliCaption}</figcaption>
                    </figure>
                  </div>
                </Reveal>
              )}
            </div>
          </section>
        ))}

        <section className="section" id="prayer">
          <div className="wrap">
            <Reveal>
              <div className="glass-panel prayer-panel">
                <div className="section-head">
                  <h2>{t.prayerTitle}</h2>
                  <span className="index">05</span>
                </div>
                <ul className="prayer-list">
                  {c.prayerPoints.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section" id="meetings">
          <div className="wrap">
            <Reveal>
              <div className="glass-panel section-panel">
                <div className="section-head">
                  <h2>{t.meetingsTitle}</h2>
                  <span className="index">06</span>
                </div>
              {next ? (
                <div className="meeting-feature glass-panel-strong">
                  <span className="badge badge-next">{t.nextMeeting}</span>
                  <h3>{next.title}</h3>
                  <div className="date-line">
                    <span><b>{fmtDate(next.date, locale)}</b> · {fmtTime(next.date, locale)}</span>
                    <span><IconPin size={14} /> {next.location}</span>
                  </div>
                  <p style={{ marginTop: 14 }}>{next.summary}</p>
                  {next.nextTopics.length > 0 && (
                    <>
                      <div className="topics-head">{t.topicsHead}</div>
                      <ul className="topics">
                        {next.nextTopics.map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ) : (
                <div className="empty-state">{t.noMeeting}</div>
              )}
              {past.length > 0 && (
                <div className="past-list glass-panel">
                  {past.map((m) => (
                    <article className="past-row" key={m.id}>
                      <span className="date">{fmtDate(m.date, locale)}</span>
                      <div>
                        <h3>{m.title}</h3>
                        <p>{m.summary}</p>
                      </div>
                      <span className="tag">{t.pastMeeting}</span>
                    </article>
                  ))}
                </div>
              )}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section" id="gallery">
          <div className="wrap">
            <Reveal>
              <div className="glass-panel section-panel">
                <div className="section-head">
                  <h2>{t.galleryTitle}</h2>
                  <span className="index">07</span>
                </div>
              <div className="gallery">
                  {media.length === 0 && (
                    <div className="empty">{t.galleryEmpty}</div>
                  )}
                  {media.map((m) => (
                    <figure className="glass-panel" key={m.id}>
                    {m.kind === 'video' ? (
                      <video src={m.url} controls preload="metadata" />
                    ) : (
                      <img src={m.url} alt={m.caption} loading="lazy" />
                    )}
                    <figcaption>{m.caption}</figcaption>
                  </figure>
                ))}
              </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <a className="wordmark" href="#/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Rautia<span>.</span></a>
              <p style={{ marginTop: 12 }}>{t.footerAbout}</p>
            </div>
            <div>
              <p>
                <a href="#meetings">{t.nextMeeting}</a>
                <br />
                <a href="#prayer">{t.prayerTitle}</a>
              </p>
            </div>
          </div>
          <p className="note">{t.footerNote}</p>
        </div>
      </footer>
    </>
  );
}
