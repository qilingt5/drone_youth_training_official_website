import { Photo } from "@/components/Photo";
import { EnrollForm } from "@/components/EnrollForm";
import { classVideo, type Credit } from "@/content/media";
import { mediaAltKey } from "@/i18n/export";
import { loadSiteMedia, type ResolvedImage } from "@/lib/site-media";
import type { MessageKey } from "@/i18n/en";
import { courseKeys, pickMessages } from "@/i18n/translate";
import { loadLocale } from "@/lib/i18n-server";
import { INQUIRY_AGE_MAX as AGE_MAX, INQUIRY_AGE_MIN as AGE_MIN } from "@/lib/inquiry";
import { listCourses, type CourseLevel } from "@/lib/store";

const levelKey: Record<CourseLevel, MessageKey> = {
  beginner: "programs.level.beginner",
  intermediate: "programs.level.intermediate",
  advanced: "programs.level.advanced",
};

const eduItems = ["physics", "math", "coding", "engineering", "teamwork", "careers"] as const;
const cultureItems = ["citizenship", "heritage", "inclusion", "creativity", "family"] as const;
const stages = [1, 2, 3, 4] as const;
const safetyPoints = [1, 2, 3, 4, 5, 6] as const;
const testimonials = [1, 2, 3] as const;
const faqs = [1, 2, 3, 4, 5, 6] as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, translations, t } = await loadLocale((await params).locale);
  const courses = (await listCourses()).filter((c) => c.published);
  const images = await loadSiteMedia();
  const creditText = (c?: Credit) => (c ? t("ui.photoCredit", c.author, c.license) : undefined);
  const alt = (img: ResolvedImage) => (img.alt ? t.content(mediaAltKey(img.id), img.alt) : "");
  const { hero, site } = images;
  const heroStyle = { "--overlay": site.heroOverlay / 100 } as React.CSSProperties;

  return (
    <>
      {/* Hero */}
      <section className="hero" style={heroStyle}>
        {hero ? (
          <Photo
            src={hero.src}
            alt={alt(hero)}
            className="hero-media"
            style={{ objectPosition: `${site.heroFocus.x}% ${site.heroFocus.y}%` }}
            credit={hero.credit}
            creditText={creditText(hero.credit)}
            loading="eager"
          />
        ) : null}
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="eyebrow">{t("hero.eyebrow")}</p>
          <h1>{t("hero.title")}</h1>
          <p className="lead">{t("hero.subtitle", AGE_MIN, AGE_MAX)}</p>
          <div className="actions">
            <a href="#enroll" className="btn btn-primary">
              {t("hero.ctaPrimary")}
            </a>
            <a href="#programs" className="btn btn-ghost">
              {t("hero.ctaSecondary")}
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label={t("stats.label")} className="stats">
        <dl className="container stats-grid">
          <div>
            <dt>{t("stats.students")}</dt>
            <dd>{t("stats.valuePlus", 1200)}</dd>
          </div>
          <div>
            <dt>{t("stats.ratio")}</dt>
            <dd>{t("stats.ratioValue", 6)}</dd>
          </div>
          <div>
            <dt>{t("stats.partners")}</dt>
            <dd>{t("stats.valuePlus", 35)}</dd>
          </div>
          <div>
            <dt>{t("stats.parents")}</dt>
            <dd>{t("stats.percentValue", 97)}</dd>
          </div>
        </dl>
      </section>

      {/* Programs */}
      <section id="programs" className="section">
        <div className="container">
          <header className="section-head">
            <h2>{t("programs.heading")}</h2>
            <p>{t("programs.intro")}</p>
          </header>
          {courses.length === 0 ? (
            <p className="empty">{t("programs.empty")}</p>
          ) : (
            <div className="card-grid">
              {courses.map((course) => {
                const title = t.content(courseKeys.title(course.id), course.title);
                const image = images.courseImage(course.image);
                return (
                  <article key={course.id} className="card course-card">
                    {image ? <Photo src={image.src} alt="" credit={image.credit} creditText={creditText(image.credit)} /> : <span className="media" />}
                    <div className="card-body">
                      <p className={`pill pill-${course.level}`}>{t(levelKey[course.level])}</p>
                      <h3>{title}</h3>
                      <p>{t.content(courseKeys.summary(course.id), course.summary)}</p>
                      <ul className="meta-list">
                        <li>{t("programs.ages", course.ageMin, course.ageMax)}</li>
                        <li>{t("programs.sessions", course.sessions)}</li>
                        <li>{t("programs.duration", course.durationMin)}</li>
                      </ul>
                      <div className="card-foot">
                        <strong>{t("programs.price", course.price)}</strong>
                        <a href={`?program=${encodeURIComponent(course.id)}#enroll`} className="btn btn-sm btn-outline">
                          {t("programs.cta", title)}
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Educational & cultural value */}
      <section id="value" className="section section-alt">
        <div className="container">
          <header className="section-head">
            <h2>{t("value.heading")}</h2>
            <p>{t("value.intro")}</p>
          </header>

          <h3 className="sub-head">{t("value.edu.heading")}</h3>
          <div className="feature-grid">
            {eduItems.map((item) => (
              <article key={item} className={`feature feature-${item}`}>
                <span className="feature-icon" aria-hidden="true" />
                <h4>{t(`value.edu.${item}.title`)}</h4>
                <p>{t(`value.edu.${item}.body`)}</p>
              </article>
            ))}
          </div>

          <h3 className="sub-head">{t("value.culture.heading")}</h3>
          <div className="feature-grid">
            {cultureItems.map((item) => (
              <article key={item} className={`feature feature-${item}`}>
                <span className="feature-icon" aria-hidden="true" />
                <h4>{t(`value.culture.${item}.title`)}</h4>
                <p>{t(`value.culture.${item}.body`)}</p>
              </article>
            ))}
          </div>

          <figure className="quote">
            <blockquote>{t("value.quote")}</blockquote>
            <figcaption>{t("value.quoteBy")}</figcaption>
          </figure>
        </div>
      </section>

      {/* Curriculum */}
      <section id="curriculum" className="section">
        <div className="container">
          <header className="section-head">
            <h2>{t("curriculum.heading")}</h2>
            <p>{t("curriculum.intro")}</p>
          </header>
          <ol className="stages">
            {stages.map((n) => (
              <li key={n} className="stage">
                <p className="stage-num">{t("curriculum.stage", n)}</p>
                <h3>{t(`curriculum.s${n}.title`)}</h3>
                <p className="stage-ages">{t(`curriculum.s${n}.ages`)}</p>
                <p>{t(`curriculum.s${n}.body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Video */}
      <section className="section section-dark">
        <div className="container split">
          <div>
            <h2>{t("video.heading")}</h2>
            <p>{t("video.body")}</p>
            <p className="note">{t("video.placeholder")}</p>
          </div>
          <video className="video" controls preload="none" poster={images.poster?.src} playsInline>
            {classVideo.sources.map((s) => (
              <source key={s.src} src={s.src} type={s.type} />
            ))}
            {t("video.unsupported")}
          </video>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="section">
        <div className="container">
          <header className="section-head">
            <h2>{t("safety.heading")}</h2>
            <p>{t("safety.intro")}</p>
          </header>
          <div className="safety-grid">
            {safetyPoints.map((n) => (
              <article key={n} className="safety-item">
                <h3>{t(`safety.p${n}.title`)}</h3>
                <p>{t(`safety.p${n}.body`)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery (images and order are managed in Admin → Site images) */}
      {images.gallery.length > 0 ? (
      <section id="gallery" className="section section-alt">
        <div className="container">
          <header className="section-head">
            <h2>{t("gallery.heading")}</h2>
            <p>{t("gallery.intro")}</p>
          </header>
          <div className="gallery">
            {images.gallery.map((img, i) => (
              <Photo key={`${img.id}-${i}`} src={img.src} alt={alt(img)} credit={img.credit} creditText={creditText(img.credit)} />
            ))}
          </div>
          {images.gallery.some((img) => img.credit) ? <p className="note">{t("gallery.notice")}</p> : null}
        </div>
      </section>
      ) : null}

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <header className="section-head">
            <h2>{t("testimonials.heading")}</h2>
          </header>
          <div className="card-grid">
            {testimonials.map((n) => (
              <figure key={n} className="card testimonial">
                <blockquote>{t(`testimonials.${n}.quote`)}</blockquote>
                <figcaption>{t(`testimonials.${n}.by`)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section section-alt">
        <div className="container narrow">
          <header className="section-head">
            <h2>{t("faq.heading")}</h2>
          </header>
          {faqs.map((n) => (
            <details key={n} className="faq">
              <summary>{t(`faq.q${n}`)}</summary>
              <p>{t(`faq.a${n}`)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Enrollment */}
      <section id="enroll" className="section">
        <div className="container narrow">
          <header className="section-head">
            <h2>{t("enroll.heading")}</h2>
            <p>{t("enroll.intro")}</p>
          </header>
          <EnrollForm
            locale={locale}
            messages={pickMessages(translations, ["enroll."])}
            ageMin={AGE_MIN}
            ageMax={AGE_MAX}
            programs={courses.map((c) => ({ id: c.id, title: t.content(courseKeys.title(c.id), c.title) }))}
          />
        </div>
      </section>
    </>
  );
}
