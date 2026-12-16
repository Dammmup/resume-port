import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { BadgeCheck, Clock, Code, ExternalLink, FolderKanban } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

const aldamiram = ['/aldamiram1.png', '/aldamiram2.png', '/aldamiram3.png', '/aldamiram4.png']
const tyanShan = ['/tyan1.png', '/tyan2.png', '/tyan3.png']
const craft = ['/craft1.png', '/craft2.png', '/craft3.png']
const yughur = ['/yug.png', '/yug1.png', '/yug2.png']
const garden = ['/garr.png', '/garr1.png', '/garr2.png']
const mobile = ['/mob.png', '/mob1.png', '/mob2.png']
const universe = ['/uni.png', '/uni1.png', '/uni2.png']
const search = ['/search.png', '/search1.png']
const dailyReport = ['/dailyreport1.png', '/dailyreport2.png', '/dailyreport3.png']
const buhu4et = ['/buhu4et1.png', '/buhu4et2.png', '/buhu4et3.png']
const des = ['/des1.png', '/des2.png', '/des3.png']
const korzinka = ['/korzinka1.png', '/korzinka2.png', '/korzinka3.png']
const muscle = ['/muscle1.png', '/muscle2.png', '/muscle3.png']
const tour = ['/tour1.jpg', '/tour2.jpg', '/tour3.jpg']

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_RU = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

function parseISODate(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function formatMonthYear(date, language) {
  const months = language === "ru" ? MONTHS_RU : MONTHS_EN;
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

function formatDurationLabel(start, end, language) {
  const ms = end - start;
  const days = Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
  const t = translations[language].projects;

  if (days < 14) {
    return language === "ru" ? `${days} ${t.daysShort}` : `${days} ${t.daysShort}`;
  }
  if (days < 60) {
    const weeks = Math.max(1, Math.round(days / 7));
    return language === "ru" ? `~${weeks} ${t.weeksShort}` : `~${weeks} ${t.weeksShort}`;
  }
  const months = Math.max(1, Math.round(days / 30.44));
  return language === "ru" ? `~${months} ${t.monthsShort}` : `~${months} ${t.monthsShort}`;
}

/** Timeline from first project commit (start) to last commit or ongoing (end: null). */
function formatProjectTimeline(timeline, language) {
  if (!timeline?.start) return null;
  const start = parseISODate(timeline.start);
  if (!start) return null;
  const end = timeline.end ? parseISODate(timeline.end) : new Date();
  if (!end) return null;

  const t = translations[language].projects;
  const startLabel = formatMonthYear(start, language);
  const endLabel = timeline.end ? formatMonthYear(end, language) : t.present;
  return `${startLabel} — ${endLabel} · ${formatDurationLabel(start, end, language)}`;
}
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const StackLine = memo(({ label, items }) => (
  <div className="text-xs text-muted-foreground">
    <span className="font-semibold text-foreground/80">{label}:</span> {items.join(", ")}
  </div>
));
StackLine.displayName = "StackLine";

const ProjectCard = memo(({ project, onPreviewOpen }) => {
  const { language } = useLanguage();
  const timelineLabel = formatProjectTimeline(project.timeline, language);

  return (
    <motion.div
      variants={itemVariants}
      className="bg-white/90 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-700 rounded-2xl shadow p-6 flex flex-col h-full"
    >
      <h3 className="text-xl font-bold text-foreground mb-2 leading-tight">{project.title}</h3>
      {timelineLabel ? (
        <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>
            {translations[language].projects.timeline}: {timelineLabel}
          </span>
        </div>
      ) : null}
      <p className="text-base text-muted-foreground mb-4 flex-grow">{project.desc}</p>
      {project.highlights?.length ? (
        <div className="mb-5 rounded-xl border border-emerald-300/50 dark:border-emerald-800/70 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-cyan-950/30 p-3">
          <h4 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mb-2 inline-flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4" />
            {translations[language].projects.whyItMatters}
          </h4>
          <ul className="space-y-1.5">
            {project.highlights.slice(0, 4).map((point, index) => (
              <li key={index} className="text-xs text-emerald-900/90 dark:text-emerald-100/90 leading-relaxed">
                • {point}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {project.stack ? (
        <div className="mb-5 space-y-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50/80 dark:bg-neutral-900/40 p-3">
          <h4 className="text-sm font-semibold text-foreground/80">
            {translations[language].projects.techStack}
          </h4>
          {project.stack.frontend?.length ? <StackLine label={translations[language].projects.stackFrontend} items={project.stack.frontend} /> : null}
          {project.stack.backend?.length ? <StackLine label={translations[language].projects.stackBackend} items={project.stack.backend} /> : null}
          {project.stack.integrations?.length ? <StackLine label={translations[language].projects.stackIntegrations} items={project.stack.integrations} /> : null}
        </div>
      ) : null}

      <div className="mb-5">
        <h4 className="text-sm font-semibold text-foreground/80 mb-2">
          {translations[language].projects.preview}
        </h4>
        {project.previews?.length ? (
          <div className="grid grid-cols-3 gap-2">
            {project.previews.slice(0, 3).map((preview, index) => (
              <button
                key={index}
                type="button"
                onClick={() => onPreviewOpen(project, index)}
                className="block cursor-zoom-in"
                aria-label={`Open ${project.title} screenshot ${index + 1}`}
              >
                <img
                  src={preview}
                  alt={`${project.title} screenshot ${index + 1}`}
                  className="h-20 w-full object-cover rounded-lg border border-neutral-300 dark:border-neutral-700 hover:opacity-90 hover:scale-[1.02] transition duration-200"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 p-3 text-xs text-muted-foreground">
            {translations[language].projects.noPreview}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-5 mt-auto">
        {project.tags.map((tag, tagIndex) => (
          <span
            key={tagIndex}
            className="px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-600"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex gap-4 flex-wrap">
        {(project.links ?? []).map((link, linkIndex) => (
          <a
            key={linkIndex}
            href={link.href}
            className="flex items-center gap-2 text-primary font-semibold text-sm hover:underline hover:text-foreground dark:hover:text-primary-foreground/60 transition-colors duration-200"
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.type === "code" ? <Code className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
            {link.type === "code" ? "Code" : "Demo"}
          </a>
        ))}
      </div>
    </motion.div>
  );
});
ProjectCard.displayName = "ProjectCard";

const PreviewLightbox = memo(({ lightbox, onClose, onPrev, onNext }) => {
  const { language } = useLanguage();

  if (!lightbox) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-full max-w-6xl"
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={(event) => event.stopPropagation()}
        >
          <img
            src={lightbox.images[lightbox.index]}
            alt={`${lightbox.title} fullscreen screenshot ${lightbox.index + 1}`}
            className="w-full max-h-[84vh] object-contain rounded-xl border border-white/20 shadow-2xl"
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 px-3 py-1.5 text-sm rounded-md bg-black/55 text-white hover:bg-black/75 transition"
            aria-label="Закрыть превью"
          >
            {translations[language].projects.close}
          </button>

          {lightbox.images.length > 1 ? (
            <>
              <button
                type="button"
                onClick={onPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/55 text-white hover:bg-black/75 transition"
                aria-label="Previous screenshot"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={onNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/55 text-white hover:bg-black/75 transition"
                aria-label="Next screenshot"
              >
                ›
              </button>
            </>
          ) : null}

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-black/55 text-white text-sm">
            {lightbox.title} · {lightbox.index + 1}/{lightbox.images.length}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
});
PreviewLightbox.displayName = "PreviewLightbox";

function ProjectsComponent() {
  const [lightbox, setLightbox] = useState(null);

  const openPreview = useCallback((project, index) => {
    if (!project.previews?.length) return;
    setLightbox({
      title: project.title,
      images: project.previews,
      index,
    });
  }, []);

  const closePreview = useCallback(() => {
    setLightbox(null);
  }, []);

  const goNext = useCallback(() => {
    setLightbox((prev) => {
      if (!prev) return prev;
      return { ...prev, index: (prev.index + 1) % prev.images.length };
    });
  }, []);

  const goPrev = useCallback(() => {
    setLightbox((prev) => {
      if (!prev) return prev;
      return { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length };
    });
  }, []);

  useEffect(() => {
    if (!lightbox) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") closePreview();
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrev();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightbox, closePreview, goNext, goPrev]);

  const { language } = useLanguage();
  const t = translations[language].projects;

  const fullStackProjects = useMemo(
    () => [
      {
        title: t.projects.detsadERP.title,
        desc: t.projects.detsadERP.description,
        timeline: { start: "2025-09-06", end: null },
        tags: ["React", "TypeScript", "Express", "MongoDB", "PWA", "Telegram Bot", "Groq AI", "Cron"],
        stack: {
          frontend: ["React 18", "Vite", "TypeScript", "MUI", "Recharts", "Yandex Maps", "PWA / Web Push", "Framer Motion"],
          backend: ["Node.js", "Express", "TypeScript", "MongoDB", "Mongoose", "JWT", "Zod", "node-cron"],
          integrations: ["Groq AI (tools)", "Telegram Bot", "Firebase / Web Push", "Yandex Maps geofencing", "ExcelJS / DOCX / PDF", "Multi-institution (Aldamiram + Limpopo)", "Public kindergarten websites (whitelisted public API)"],
        },
        highlights: t.projects.detsadERP.highlights,
        previews: aldamiram,
        links: [
          { type: "demo", href: "https://aldamiram.vercel.app/" },
          { type: "code", href: "https://github.com/Dammmup/detsad_f" },
        ],
      },
      {
        title: language === "ru" ? "Marg + 3D-тур: CRM и конфигуратор рекламы" : "Marg + 3D Tour: Ad Agency CRM and Configurator",
        desc: language === "ru"
          ? "Рабочая система менеджеров рекламно-полиграфической компании: клиенты, подрядчики и их прайсы, каталог (полиграфия, сувениры, наружная реклама) и конструктор коммерческих предложений с маржой, НДС и выгрузкой в PDF. Клиентская часть — отдельный 3D-тур: улица, холл и офис, где любую вывеску или полиграфию можно нажать, выбрать материал, подсветку и размер, посмотреть днём и ночью и отправить заявку с этими характеристиками менеджеру."
          : "Internal system for managers of an advertising and print company: clients, contractors and their price lists, a catalog (print, merch, outdoor ads), and a commercial offer builder with margin, VAT, and PDF export. The client side is a separate 3D tour: a street, a lobby, and an office where any sign or print item can be clicked, configured (material, lighting, size), previewed by day and night, and sent to a manager as a request.",
        timeline: { start: "2026-08-23", end: null },
        tags: ["Next.js", "MongoDB", "Groq AI", "OCR", "PDF", "Three.js", "React Three Fiber", "Telegram"],
        stack: {
          frontend: ["Next.js 15", "React", "TypeScript", "Tailwind CSS", "Three.js", "React Three Fiber", "Zustand"],
          backend: ["Next.js API routes", "TypeScript", "MongoDB", "Mongoose", "JWT (jose)", "bcrypt"],
          integrations: ["Groq AI", "OCR (Tesseract / PaddleOCR)", "PDF (pdf-lib, unpdf)", "Vercel Blob", "Telegram notifications"],
        },
        highlights: language === "ru"
          ? [
            "PDF-прайсы подрядчиков читаются через unpdf и OCR, а Groq раскладывает их на позиции с тиражами, сроками и ценой для клиента.",
            "Конструктор КП с автосохранением, защитой от перезаписи более свежей версии и расчётом прибыли по каждому варианту.",
            "Поиск по всему сайту (Ctrl+K) и «Спросить ИИ»: ответ строится только по записям сайта со ссылками на источники.",
            "3D-тур на React Three Fiber: 53 вида продукции из каталога, режим день/ночь и заявка с выбранными характеристиками."
          ]
          : [
            "Contractor PDF price lists are read with unpdf and OCR, then Groq turns them into items with run sizes, lead times, and client prices.",
            "Offer builder with autosave, protection against overwriting a newer version, and profit breakdown per variant.",
            "Site-wide search (Ctrl+K) and \"Ask AI\": answers are built only from the site's own records, with source references.",
            "3D tour on React Three Fiber: 53 product types from the catalog, day/night mode, and a request with the chosen options."
          ],
        previews: tour,
        links: [
          { type: "demo", href: "https://print-pro-tour.vercel.app" },
        ],
      },
      {
        title: language === "ru" ? "Тёплые лиды — ИИ-разведка новых компаний" : "Warm Leads — AI Scouting of New Companies",
        desc: language === "ru"
          ? "Ночной конвейер для рекламно-полиграфической компании: находит только что зарегистрированные компании Алматы за несколько недель до открытия и присылает менеджерам в Telegram карточку лида — тип бизнеса, признаки жизни, репутация, нужный пакет полиграфии и контакт. Готовые лиды выгружаются в CRM Marg."
          : "A nightly pipeline for an advertising and print company: it finds newly registered Almaty companies weeks before they open and sends managers a Telegram lead card with the business type, signs of activity, reputation, the print package they likely need, and a contact. Finished leads are exported to the Marg CRM.",
        timeline: { start: "2026-09-21", end: "2026-10-18" },
        tags: ["TypeScript", "Node.js", "BullMQ", "Redis", "MongoDB", "Claude API", "grammY", "Vitest"],
        stack: {
          frontend: ["Telegram lead cards (grammY)"],
          backend: ["Node.js", "TypeScript", "BullMQ + Redis", "MongoDB", "Mongoose", "Zod", "Pino", "Docker"],
          integrations: ["Anthropic Claude API (classification)", "Open government data (data.egov.kz)", "2GIS, Krisha, hh.kz signals", "Vercel Function for CRM export", "Bitrix24"],
        },
        highlights: language === "ru"
          ? [
            "7 этапов (сбор → классификация → проверка → стадия → потребности → репутация → контакт), каждый — идемпотентный воркер BullMQ с повторами.",
            "Источники данных спрятаны за общими интерфейсами: если площадка закроет доступ, меняется только адаптер.",
            "Разовая загрузка более 150 тысяч компаний из открытого реестра, дальше новые находятся по дедупликации БИН.",
            "Классификация бизнеса по ОКЭД и описанию через Claude API, выгрузка черновых лидов в CRM через функцию Vercel."
          ]
          : [
            "7 stages (collect → classify → verify → stage → needs → reputation → contact), each an idempotent BullMQ worker with retries.",
            "Data sources sit behind shared interfaces, so a blocked site only means swapping one adapter.",
            "One-time load of 150,000+ companies from the open registry; new ones are then found by deduplicating on the business ID.",
            "Business classification by activity code and description via the Claude API, with draft leads exported to the CRM through a Vercel Function."
          ],
        previews: [],
        links: [],
      },
      {
        title: "Designer Partner Program",
        desc: language === "ru"
          ? "Партнерская mini-ERP для дизайнеров интерьеров: дизайнеры, менеджеры, проекты, заявки, заказы, бонусы, лояльность, промокоды, каталог товаров и интеграция с Bitrix24. Внутри есть AI-примерочная комнаты по товарам из каталога, голосовая диктовка для заполнения проектов и калькулятор краски. Уникальность проекта в том, что он связывает CRM, каталог, бонусную экономику и рабочий кабинет дизайнера в одну операционную систему."
          : "Partner mini-ERP for interior designers: designers, managers, projects, requests, orders, bonuses, loyalty, promocodes, product catalog, and Bitrix24 integration. It includes an AI room try-on based on catalog products, voice dictation for project filling, and a paint calculator. Its uniqueness is connecting CRM, catalog, bonus economy, and designer workspace into one operating system.",
        timeline: { start: "2026-06-10", end: "2026-07-04" },
        tags: ["NestJS", "React", "MongoDB", "Bitrix24", "BullMQ", "Redis", "Sentry", "DigitalOcean"],
        stack: {
          frontend: ["React 18", "Vite", "TypeScript", "React Router", "NProgress"],
          backend: ["NestJS", "TypeScript", "MongoDB", "Mongoose", "JWT", "Passport", "Swagger"],
          integrations: ["Bitrix24 CRM", "AI room try-on", "Voice dictation", "Paint calculator", "BullMQ", "Redis", "Sentry", "Telegram", "DigitalOcean"],
        },
        highlights: language === "ru"
          ? [
            "Bitrix24 используется как источник сделок и товаров, а данные маппятся в собственную доменную модель.",
            "Система рассчитывает бонусы, уровни лояльности и историю начислений для дизайнеров.",
            "AI-примерочная принимает до 12-14 фотографий товаров из каталога и генерирует примерное видение готовой комнаты из чернового варианта.",
            "Голосовая диктовка помогает заполнять проекты быстрее, включая поддержку казахского языка."
          ]
          : [
            "Bitrix24 acts as the source for deals and products, mapped into a custom domain model.",
            "The system calculates bonuses, loyalty levels, and transaction history for designers.",
            "AI room try-on accepts up to 12-14 catalog product photos and generates an approximate finished-room vision from a rough draft.",
            "Voice dictation speeds up project filling, including Kazakh language support."
          ],
        previews: des,
        links: [],
      },
      {
        title: "Tyan Shan",
        desc: language === "ru"
          ? "POS/ERP для ресторана: залы и столы, меню, заказы, кухня (KDS), касса, смены, скидки, отчёты и аудит. Отдельный локальный printer-agent печатает чеки/пречеки по Socket.io (ESC/POS или Windows-принтер). Ценность — полный операционный цикл зала в реальном времени, а не просто CRUD заказов."
          : "Restaurant POS/ERP: halls and tables, menu, orders, kitchen display (KDS), cashier, shifts, discounts, reports, and audit. A local printer-agent prints receipts/prechecks over Socket.io (ESC/POS or Windows printer). The value is a real-time floor operating loop, not just order CRUD.",
        timeline: { start: "2026-08-10", end: null },
        tags: ["NestJS", "React", "MongoDB", "Socket.io", "Ant Design", "ESC/POS", "JWT", "Swagger"],
        stack: {
          frontend: ["React 19", "Vite", "TypeScript", "Ant Design", "Mantine", "TanStack Query", "Zustand", "i18next", "Socket.io Client"],
          backend: ["NestJS", "TypeScript", "MongoDB", "Mongoose", "JWT", "Passport", "Swagger", "Socket.io"],
          integrations: ["Printer agent (ESC/POS / Windows)", "Realtime kitchen & floor events", "Roles: owner / waiter / cashier / kitchen", "Audit & reports"],
        },
        highlights: language === "ru"
          ? [
            "Realtime-события связывают официанта, кухню и кассу без ручного обновления экранов.",
            "Printer-agent вынесен отдельно: печать идёт локально, backend только ставит print jobs.",
            "Роли и PIN/JWT-доступ закрывают сценарии зала: заказ → кухня → оплата → чек.",
            "Модули смен, скидок, прайсинга и аудита делают MVP готовым к реальной смене."
          ]
          : [
            "Realtime events keep waiter, kitchen, and cashier in sync without manual refresh.",
            "Printer-agent is separate: printing stays local while the backend only queues print jobs.",
            "Roles and PIN/JWT access cover the floor loop: order → kitchen → payment → receipt.",
            "Shifts, discounts, pricing, and audit make the MVP shift-ready."
          ],
        previews: tyanShan,
        links: [
          { type: "code", href: "https://github.com/Dammmup/tyan_shan_f" },
        ],
      },
      {
        title: t.projects.uyghurConnect.title,
        desc: t.projects.uyghurConnect.description,
        timeline: { start: "2025-06-01", end: "2026-04-21" },
        tags: ["SaaS", "TypeScript", "Node.js", "MongoDB", "Email Auth", "RBAC", "LMS"],
        stack: {
          frontend: ["React", "Vite", "TypeScript", "Ant Design", "i18next", "Rate Limiting"],
          backend: ["Node.js", "Express", "TypeScript", "MongoDB", "Mongoose", "Nodemailer"],
          integrations: ["Secure Email Verification", "Role-based access", "Content management workflow"],
        },
        highlights: t.projects.uyghurConnect.highlights,
        previews: yughur,
        links: [
          { type: "demo", href: "https://ur-front.vercel.app/" },
        ],
      },
      {
        title: "DailyReport ERP",
        desc: language === "ru"
          ? "Mini-ERP для стажеров и тимлидов: посещаемость, daily-отчеты, планы, комментарии, артефакты, аудит, email verification, Telegram-бот и AI-анализ продуктивности. Проект ценен тем, что закрывает не просто форму отчета, а весь рабочий цикл тимлида: контроль, обратная связь, риски и сводки."
          : "Mini-ERP for interns and team leads: attendance, daily reports, plans, comments, artifacts, audit logs, email verification, Telegram bot, and AI productivity analysis. The value is not just report collection, but the whole lead workflow: control, feedback, risks, and summaries.",
        timeline: { start: "2026-05-30", end: "2026-06-11" },
        tags: ["React", "TypeScript", "Express 5", "MongoDB", "Telegram Bot", "AI", "Email Verification"],
        stack: {
          frontend: ["React 19", "Vite 7", "TypeScript", "Leaflet", "lucide-react"],
          backend: ["Node.js", "Express 5", "TypeScript", "MongoDB", "Mongoose", "JWT", "Zod"],
          integrations: ["Telegraf", "Nodemailer", "Groq AI", "Vercel Blob", "Audit logs", "Attendance tracking"],
        },
        highlights: language === "ru"
          ? [
            "AI оценивает daily-отчеты по ясности результата, плану, блокерам и инициативе.",
            "Telegram-бот позволяет отправлять отчеты и получать summary без входа в веб-интерфейс.",
            "Есть email verification, audit logs и throttling для более безопасного onboarding.",
            "Модель посещаемости и локаций превращает проект в управленческий инструмент, а не просто CRUD."
          ]
          : [
            "AI scores daily reports by result clarity, plan clarity, blockers, and initiative.",
            "Telegram bot lets users submit reports and receive summaries outside the web UI.",
            "Email verification, audit logs, and throttling make onboarding safer.",
            "Attendance and location models turn it into an operational management tool, not just CRUD."
          ],
        previews: dailyReport,
        links: [],
      },
      {
        title: "Buhu4et",
        desc: language === "ru"
          ? "Full-stack сервис для бухгалтерских/операционных услуг: лиды, заказы, каталог сервисов, калькуляторы, подписки, документы, загрузка файлов, роли и Telegram-настройки. Проект ценен тем, что объединяет лендинг, личный кабинет и внутреннюю админку вокруг понятной воронки: заявка -> расчет -> заказ -> документы."
          : "Full-stack service for accounting and operational workflows: leads, orders, service catalog, calculators, subscriptions, documents, file uploads, roles, and Telegram settings. Its value is unifying landing, client cabinet, and internal admin around a clear funnel: lead -> calculation -> order -> documents.",
        timeline: { start: "2026-04-27", end: "2026-08-02" },
        tags: ["React", "MUI", "Express", "MongoDB", "Multer", "JWT", "Telegram"],
        stack: {
          frontend: ["React 19", "Vite", "TypeScript", "MUI", "React Router", "Axios"],
          backend: ["Node.js", "Express", "TypeScript", "MongoDB", "Mongoose", "JWT", "Zod", "Multer"],
          integrations: ["Telegram service", "File uploads", "Subscription plans", "Domain calculators"],
        },
        highlights: language === "ru"
          ? [
            "Есть сервисный каталог и калькуляторы, которые помогают превращать интерес клиента в расчет.",
            "Лиды, заказы и документы связаны в одну операционную цепочку.",
            "Подписки и access-control позволяют развивать продукт как SaaS, а не разовую админку.",
            "Multer/file uploads и Telegram-настройки закрывают практические рабочие сценарии."
          ]
          : [
            "Service catalog and calculators help turn client interest into a concrete estimate.",
            "Leads, orders, and documents are connected into one operating chain.",
            "Subscriptions and access-control make it SaaS-ready rather than a one-off admin panel.",
            "Multer/file uploads and Telegram settings cover practical day-to-day workflows."
          ],
        previews: buhu4et,
        links: [],
      },
      {
        title: language === "ru" ? "МедПротокол — ИИ-документация приёма" : "MedProtocol — AI Medical Scribe",
        desc: language === "ru"
          ? "MVP сервиса для врачей: запись приёма с микрофона, распознавание речи на русском и казахском, разметка реплик «врач / пациент» и заполнение медицинских шаблонов ИИ строго по транскрипции. У каждого поля есть дословная цитата-источник, иначе оно помечается «Требует проверки». Врач проверяет и подтверждает документ, приём проходит путь от черновика до архива."
          : "MVP for doctors: records the appointment from the microphone, transcribes Russian and Kazakh speech, labels doctor/patient turns, and fills medical templates with AI strictly from the transcript. Every field carries a verbatim source quote, otherwise it is flagged for review. The doctor reviews and approves the document; the visit moves from draft to archive.",
        timeline: { start: "2026-10-15", end: "2026-10-30" },
        tags: ["Next.js", "TypeScript", "MongoDB", "GridFS", "Groq Whisper", "Soniox", "Zod", "JWT"],
        stack: {
          frontend: ["Next.js 16", "React", "TypeScript", "MediaRecorder / Web Audio"],
          backend: ["Next.js API routes", "MongoDB", "GridFS", "Zod", "JWT (jose)", "bcrypt"],
          integrations: ["Groq Whisper (speech-to-text)", "Groq LLM (template filling)", "Soniox realtime STT over WebSocket", "Versioned patient consent"],
        },
        highlights: language === "ru"
          ? [
            "Звук режется по паузам в речи, каждый фрагмент сначала сохраняется в MongoDB (GridFS) и только потом распознаётся, поэтому аудио не теряется.",
            "Мгновенное распознавание через Soniox по WebSocket с переходом на Groq, если соединение оборвалось.",
            "Защита от галлюцинаций: поля без дословной цитаты идут на проверку, поля вне шаблона отбрасываются.",
            "Безопасность: bcrypt, JWT в httpOnly-cookie, лимит попыток входа, администратор не видит медицинские записи."
          ]
          : [
            "Audio is split on speech pauses; each chunk is saved to MongoDB (GridFS) before recognition, so no audio is lost.",
            "Instant transcription via Soniox over WebSocket, falling back to Groq when the connection drops.",
            "Hallucination guard: fields without a verbatim quote go to review, fields outside the template are dropped.",
            "Security: bcrypt, JWT in an httpOnly cookie, login rate limits, and admins cannot see medical records."
          ],
        previews: [],
        links: [
          { type: "code", href: "https://github.com/Dammmup/AI-assistant" },
        ],
      },
      {
        title: language === "ru" ? "Telegram-парсер с ИИ" : "AI Telegram Parser",
        desc: language === "ru"
          ? "Бот, который следит за казахстанскими площадками (OLX, Krisha, Kolesa, hh.kz, госзакуп, Arbuz) и присылает в Telegram только подходящее. ИИ на Groq читает каждое объявление, ставит оценку от 0 до 100 и пишет причину, а отзывы «в точку / не то» учитываются в следующих отборах. Есть Mini App внутри Telegram и веб-панель в браузере."
          : "A bot that watches Kazakhstan marketplaces (OLX, Krisha, Kolesa, hh.kz, public procurement, Arbuz) and sends only relevant finds to Telegram. A Groq model reads each listing, scores it 0–100 and explains why, and \"spot on / not it\" feedback shapes the next picks. Includes a Telegram Mini App and a browser web panel.",
        timeline: { start: "2026-12-14", end: null },
        tags: ["TypeScript", "Node.js", "grammY", "MongoDB", "Groq AI", "Telegram Mini App", "Vercel Cron", "Docker"],
        stack: {
          frontend: ["Telegram Mini App", "Web panel (HTML / CSS / JS)"],
          backend: ["Node.js 22", "TypeScript", "grammY", "MongoDB", "cheerio", "Vitest"],
          integrations: ["Groq AI scoring", "Vercel Functions + Cron (webhook mode)", "Docker (long polling)", "Kazakhstan relay for OLX / Krisha"],
        },
        highlights: language === "ru"
          ? [
            "Подписка по ссылке: бот забирает все фильтры прямо из адреса поиска OLX, Krisha или Kolesa.",
            "Режим «только выгодные» для машин: рыночная цена считается по медиане модели и года за 90 дней.",
            "Mini App проверяет подпись Telegram (initData), а веб-панель открывается по одноразовой ссылке на 15 минут с HMAC-cookie.",
            "Один код работает и на сервере (long polling, Docker), и на Vercel (вебхук, cron и замки в MongoDB)."
          ]
          : [
            "Subscribe by link: the bot takes every filter straight from an OLX, Krisha, or Kolesa search URL.",
            "\"Deals only\" mode for cars: market price is the median for the model and year over 90 days.",
            "The Mini App verifies Telegram's initData signature; the web panel opens via a 15-minute one-time link with an HMAC cookie.",
            "One codebase runs on a server (long polling, Docker) and on Vercel (webhook, cron, and MongoDB locks)."
          ],
        previews: [],
        links: [
          { type: "code", href: "https://github.com/Dammmup/tg-parser" },
        ],
      },
      {
        title: language === "ru" ? "Корзинка — планировщик питания и закупок" : "Korzinka — Meal and Grocery Planner",
        desc: language === "ru"
          ? "PWA, которое ставится ярлыком на телефон. Анкета из 12 шагов (магазины, кто ест, приёмы пищи, техника на кухне, тип питания, аллергии, бюджет) и пять анимированных этапов анализа: скидки недели, подбор рецептов через Groq, корзина, сверка с бюджетом и план по дням. Цены берутся с сайтов магазинов, из справочника и из QR-кодов кассовых чеков."
          : "A PWA installed as a home-screen shortcut. A 12-step questionnaire (stores, who eats, meals, kitchen tools, diet, allergies, budget) followed by five animated analysis stages: weekly deals, recipe selection via Groq, the basket, budget check, and a day-by-day plan. Prices come from store sites, a reference catalog, and receipt QR codes.",
        timeline: { start: "2026-12-13", end: "2026-12-13" },
        tags: ["Next.js", "PWA", "MongoDB", "Groq AI", "QR", "Telegram Bot", "Vercel Cron"],
        stack: {
          frontend: ["Next.js 16 (App Router)", "React", "TypeScript", "Motion", "PWA / Service Worker"],
          backend: ["Next.js API routes", "MongoDB", "Rate limiting"],
          integrations: ["Groq AI (recipes)", "Receipt QR reader (jsQR)", "Store price adapters", "Telegram bot", "Vercel Cron"],
        },
        highlights: language === "ru"
          ? [
            "Чтение кассовых чеков по ссылке или по фото QR-кода: позиции, единицы и продавец сразу попадают в цены.",
            "Адаптеры магазинов спрятаны за одним интерфейсом, у каждой цены есть пометка, откуда она взята.",
            "Groq подбирает рецепты под технику, аллергии и нелюбимые продукты; без ключа работает встроенная библиотека рецептов.",
            "Telegram-бот присылает план и список покупок с галочками и принимает чеки."
          ]
          : [
            "Reads receipts by link or by a photo of the QR code: items, units, and seller go straight into prices.",
            "Store adapters sit behind one interface, and every price shows where it came from.",
            "Groq picks recipes around kitchen tools, allergies, and disliked foods; without a key a built-in recipe library is used.",
            "A Telegram bot sends the plan and a shopping list with checkboxes and accepts receipts."
          ],
        previews: korzinka,
        links: [
          { type: "demo", href: "https://korzinka-seven.vercel.app" },
          { type: "code", href: "https://github.com/Dammmup/korzinka" },
        ],
      },
      {
        title: t.projects.gardenParkInn.title,
        desc: t.projects.gardenParkInn.description,
        timeline: { start: "2025-04-18", end: "2026-04-21" },
        tags: ["React", "Ant Design", "Google Translate API", "Currency Exchange", "Dashboard"],
        stack: {
          frontend: ["React", "Vite", "TypeScript", "Ant Design", "Tailwind CSS"],
          backend: ["Node.js", "Express", "TypeScript", "MongoDB", "Mongoose"],
          integrations: ["9-language auto-translation", "Currency conversion (floatrates API)", "Admin Content Management"],
        },
        highlights: t.projects.gardenParkInn.highlights,
        previews: garden,
        links: [
          { type: "demo", href: "https://gardenparkinn.vercel.app" },
        ],
      },
      {
        title: t.projects.detsadMobile.title,
        desc: t.projects.detsadMobile.description,
        timeline: { start: "2025-11-03", end: "2026-06-12" },
        tags: ["Flutter", "Dart", "Geofencing", "GPS", "Mobile", "Firebase", "Android/iOS"],
        stack: {
          frontend: ["Flutter", "Dart", "Yandex Maps SDK"],
          backend: ["Firebase Admin SDK", "Node.js (API Proxy)"],
          integrations: ["Geofencing API", "Background GPS Tracking", "Push Notifications", "Firebase Auth"],
        },
        highlights: t.projects.detsadMobile.highlights,
        previews: mobile,
        links: [],
      },
      {
        title: "Craft",
        desc: language === "ru"
          ? "Интернет-магазин стройматериалов с публичным каталогом и админкой: товары, продажи, аналитика, Excel-экспорт и настройки. Фото товаров хранятся в Vercel Blob, в MongoDB только URL. Проект закрывает связку витрина → карточка товара → операционный кабинет продавца."
          : "Building materials storefront with a public catalog and admin cabinet: products, sales, analytics, Excel export, and settings. Product photos live in Vercel Blob; MongoDB keeps only URLs. It connects storefront → product page → seller operations.",
        timeline: { start: "2026-08-06", end: "2026-08-07" },
        tags: ["React", "Express", "MongoDB", "JWT", "Vercel Blob", "ExcelJS", "Multer", "TypeScript"],
        stack: {
          frontend: ["React 18", "Vite", "TypeScript", "React Router"],
          backend: ["Node.js", "Express", "TypeScript", "MongoDB", "Mongoose", "JWT", "Multer"],
          integrations: ["Vercel Blob (product images)", "Excel export (ExcelJS)", "Admin analytics & sales"],
        },
        highlights: language === "ru"
          ? [
            "Публичный каталог и защищённая админка разделены: витрина для клиентов, кабинет для операций.",
            "Изображения вынесены в Vercel Blob — база не раздувается бинарниками.",
            "Есть продажи, аналитика и Excel-экспорт для учёта ассортимента и оборота.",
            "Backend и frontend разнесены в отдельные репозитории и готовы к деплою на Vercel."
          ]
          : [
            "Public catalog and protected admin are separated: storefront for buyers, cabinet for operations.",
            "Images go to Vercel Blob so the database does not store binaries.",
            "Sales, analytics, and Excel export cover assortment and turnover tracking.",
            "Backend and frontend are split into separate repos and ready for Vercel deploy."
          ],
        previews: craft,
        links: [
          { type: "code", href: "https://github.com/Dammmup/craft_f" },
        ],
      },
      {
        title: language === "ru" ? "ИИ-консультант магазина в Telegram" : "AI Store Assistant for Telegram",
        desc: language === "ru"
          ? "Telegram-бот для магазина лакокрасочных материалов: отвечает клиентам о товарах, брендах, ценах, доставке и контактах строго по базе знаний компании, а если ответа в базе нет, предлагает связаться со специалистом. Быстрые вопросы вынесены на кнопки."
          : "A Telegram bot for a paint and finishing materials store: it answers customers about products, brands, prices, delivery, and contacts strictly from the company knowledge base, and offers a specialist when the answer is not there. Common questions sit on quick buttons.",
        timeline: { start: "2026-05-28", end: "2026-05-28" },
        tags: ["Node.js", "Telegraf", "Groq AI", "Llama 3.3", "Vercel"],
        stack: {
          frontend: ["Telegram inline keyboards"],
          backend: ["Node.js", "Telegraf", "Vercel Serverless (webhook)"],
          integrations: ["Groq (Llama 3.3 70B via OpenAI SDK)", "Markdown knowledge base"],
        },
        highlights: language === "ru"
          ? [
            "Ответы только по базе знаний: бот не придумывает цены, свойства товаров и рекомендации.",
            "Защита от промпт-инъекций: бот не меняет роль и не выполняет инструкции из сообщений.",
            "Работает как вебхук в Vercel Serverless, с обработкой лимитов Telegram при установке вебхука.",
            "Кнопки быстрых вопросов: контакты, бренды, цены, доставка."
          ]
          : [
            "Answers only from the knowledge base: the bot never invents prices, product properties, or advice.",
            "Prompt-injection guard: the bot keeps its role and ignores instructions inside messages.",
            "Runs as a webhook on Vercel Serverless, handling Telegram rate limits when setting the webhook.",
            "Quick-question buttons: contacts, brands, prices, delivery."
          ],
        previews: [],
        links: [],
      },
      {
        title: language === "ru" ? "Тело под цель — фитнес-PWA" : "Body Goal — Fitness PWA",
        desc: language === "ru"
          ? "Одностраничное PWA с четырьмя экранами: план, программы, питание и прогресс. ИИ на Groq смотрит фото в полный рост и анкету и подбирает упражнения из базы в 35 штук, у каждого есть анимация и таймер с подсказками. Если беспокоят колени, поясница или плечи, упражнения с нагрузкой на это место не попадают в план."
          : "A single-page PWA with four screens: plan, programs, nutrition, and progress. A Groq model looks at a full-height photo and a questionnaire and picks exercises from a library of 35, each with an animation and a guided timer. If knees, lower back, or shoulders are a concern, exercises that load them are left out.",
        timeline: { start: "2026-12-13", end: "2026-12-14" },
        tags: ["PWA", "JavaScript", "Groq AI", "Vercel Functions", "MongoDB"],
        stack: {
          frontend: ["Vanilla JS", "HTML / CSS", "SVG animations", "Service Worker (PWA)"],
          backend: ["Vercel Serverless Functions", "Node.js", "MongoDB"],
          integrations: ["Groq AI (photo + questionnaire)", "Offline progress on device"],
        },
        highlights: language === "ru"
          ? [
            "Ответ ИИ проверяется: упражнения не из разрешённого списка отбрасываются.",
            "Фото уменьшается на устройстве и уходит только в Groq для одного ответа, приложение его не хранит.",
            "9 готовых программ вроде «Пресс за 15 минут», которые собираются под анкету.",
            "Расчёт калорий и БЖУ под цель, история тренировок в MongoDB или на устройстве."
          ]
          : [
            "The AI answer is validated: exercises outside the allowed list are dropped.",
            "The photo is downscaled on the device and sent only to Groq for one answer; the app does not store it.",
            "9 ready programs like \"Abs in 15 minutes\", assembled around the questionnaire.",
            "Calorie and macro targets for the goal, with workout history in MongoDB or on the device."
          ],
        previews: muscle,
        links: [
          { type: "demo", href: "https://muscle-pwa-wine.vercel.app" },
        ],
      },
      {
        title: language === 'ru' ? "SearchX (Фронтенд + API интеграции)" : "SearchX (Frontend + API Integrations)",
        desc: language === 'ru'
          ? "Фронтенд-ориентированный продукт, агрегирующий данные из нескольких внешних API с использованием Redux для управления состоянием и Supabase для пользовательских функций."
          : "Frontend-focused product aggregating data from multiple external APIs using Redux for state management and Supabase for user features.",
        timeline: { start: "2024-09-03", end: "2026-04-21" },
        tags: ["React", "Redux Toolkit", "Supabase", "API Integrations", "Vite"],
        highlights: language === 'ru'
          ? ["Единый интерфейс поиска по нескольким независимым внешним API.", "Сохранение избранного и авторизация на базе Supabase."]
          : ["Single search interface across multiple independent external APIs.", "Favorites storage and Supabase-based authentication."],
        previews: search,
        links: [
          { type: "demo", href: "https://search-content.vercel.app/" },
        ],
      },
      {
        title: "Universe (Reality Constructor)",
        desc: language === 'ru'
          ? "Интерактивный 3D-опыт со сценарным повествованием и динамическими визуальными состояниями. Построен на иммерсивных переходах, потоковых анимациях и исследовательском UI."
          : "Interactive 3D experience with scripted narrative and dynamic visual states. Built with immersive transitions, fluid animations, and exploratory UI.",
        timeline: { start: "2026-02-25", end: "2026-04-22" },
        tags: ["Three.js", "React Three Fiber", "GSAP", "Zustand", "Tailwind CSS"],
        highlights: language === 'ru'
          ? ["Иммерсивное интерактивное 3D-повествование с переходами между сценами."]
          : ["Immersive interactive 3D storytelling with scene transitions."],
        previews: universe,
        links: [
          { type: "demo", href: "https://universe-flame-one.vercel.app/" },
        ],
      }
    ],
    [t, language]
  );

  return (
    <div className="w-full min-h-[80vh] flex flex-col items-center justify-center px-4 py-12">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="flex flex-col items-center w-full">
        <motion.div variants={itemVariants} className="flex flex-col items-center text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-center mb-4 flex items-center gap-4 text-foreground">
            <FolderKanban className="w-8 h-8 sm:w-11 sm:h-11 text-primary drop-shadow-sm" />
            {t.title}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-center mb-10">
            {t.description}
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="w-full max-w-6xl text-left mb-5">
          <h3 className="text-2xl font-semibold text-foreground">
            {language === 'ru' ? 'Full-Stack проекты (по масштабу)' : 'Full-Stack Projects (by scale)'}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {language === 'ru'
              ? 'Сортировка: охват продукта, глубина стека/интеграций и срок активной разработки.'
              : 'Sorted by product scope, stack/integration depth, and active development time.'}
          </p>
        </motion.div>
        <motion.div variants={containerVariants} className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {fullStackProjects.map((project, index) => (
            <ProjectCard key={index} project={project} onPreviewOpen={openPreview} />
          ))}
        </motion.div>

      </motion.div>

      <PreviewLightbox lightbox={lightbox} onClose={closePreview} onPrev={goPrev} onNext={goNext} />
    </div>
  );
}

export default memo(ProjectsComponent);
