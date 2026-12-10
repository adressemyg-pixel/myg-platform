import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  GraduationCap,
  Landmark,
  Quote,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layouts';
import { Badge, Button, SectionHeading } from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDate } from '../../lib/format';

const STATS = [
  { value: '500+', label: 'Delegates trained' },
  { value: '12', label: 'Partner institutions' },
  { value: '6', label: 'Core domains' },
  { value: '3', label: 'Annual congresses' },
];

const DOMAINS = [
  {
    icon: <Landmark size={20} />,
    name: 'MUN & Diplomacy',
    text: 'High-fidelity United Nations simulations: negotiation, international relations and global awareness.',
  },
  {
    icon: <Scale size={20} />,
    name: 'Law & Justice',
    text: 'Rigorous Règlement & Procès simulations that sharpen legal reasoning, procedure and advocacy.',
  },
  {
    icon: <Store size={20} />,
    name: 'Business & Strategy',
    text: 'Corporate strategy, entrepreneurial challenges and economic policy debates for future leaders.',
  },
  {
    icon: <Sparkles size={20} />,
    name: 'AI Governance',
    text: 'The governance, ethics and societal impact of artificial intelligence and emerging technology.',
  },
  {
    icon: <Quote size={20} />,
    name: 'Rhetoric & Public Speaking',
    text: 'The craft of public speaking, rhetoric and persuasive communication in any room.',
  },
  {
    icon: <ShieldCheck size={20} />,
    name: 'Leadership & Governance',
    text: 'Organisational leadership, ethical decision-making and institutional management.',
  },
];

const ENVIRONMENTS = [
  {
    n: '01',
    title: 'Public website',
    text: 'Institutional identity, domains, schools, events, news and the account request portal.',
    to: '/about',
    cta: 'Discover MYG',
  },
  {
    n: '02',
    title: 'Member portal',
    text: 'A protected workspace for approved members: tasks, deadlines, units, documents and progress.',
    to: '/login',
    cta: 'Enter the portal',
  },
  {
    n: '03',
    title: 'Administration',
    text: 'Account approval, members, units, tasks, events, content and the full activity record.',
    to: '/login',
    cta: 'Administration sign-in',
  },
];

export default function Home() {
  const { db } = useStore();
  const upcoming = db.events
    .filter((e) => e.status === 'published')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const articles = db.news.filter((n) => n.status === 'published').slice(0, 2);

  return (
    <PublicLayout>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative overflow-hidden bg-myg-950 text-sand-50">
        <div className="pointer-events-none absolute inset-0 zellige opacity-[0.35]" />
        <div className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-myg-700/40 blur-[120px]" />
        <div className="container-x relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
          <div className="animate-rise">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold-400" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-300">
                Casablanca · Morocco
              </span>
            </div>
            <h1 className="display mt-6 text-[42px] font-medium leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-[68px]">
              Shaping
              <br />
              tomorrow's
              <br />
              <span className="italic text-gold-300">leaders.</span>
            </h1>
            <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-sand-100/70">
              MYG is where ambitious young Moroccans engage with the world of tomorrow. A demanding
              movement dedicated to governance, diplomacy and leadership development — from court
             rooms to United Nations assemblies.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/join">
                <Button variant="gold" className="px-6">
                  Join the movement <ArrowUpRight size={16} />
                </Button>
              </Link>
              <Link to="/about">
                <Button
                  variant="secondary"
                  className="border-white/20 bg-white/5 px-6 text-sand-50 hover:border-white/40 hover:bg-white/10"
                >
                  Discover our vision
                </Button>
              </Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-4 gap-4 border-t border-white/10 pt-6">
              {STATS.map((s) => (
                <div key={s.label}>
                  <div className="display text-2xl font-medium text-sand-50 sm:text-[28px]">
                    {s.value}
                  </div>
                  <div className="mt-1 text-[10.5px] uppercase leading-tight tracking-[0.1em] text-sand-100/40">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-rise lg:pl-6">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-myg-800 shadow-lift">
              <img
                src="/img/assembly.jpg"
                alt="Young delegates in a formal MYG assembly in Casablanca"
                className="aspect-[4/3] w-full object-cover opacity-95"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-myg-950/85 via-myg-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">
                  <span className="h-1 w-1 rounded-full bg-gold-400" />
                  The arena
                </div>
                <p className="mt-2 max-w-xs font-display text-lg leading-snug text-sand-50">
                  We provide the arena. You bring the ambition.
                </p>
              </div>
            </div>
            <div className="absolute -left-3 top-6 hidden rounded-xl border border-white/10 bg-myg-900/90 px-4 py-3 backdrop-blur sm:block">
              <div className="text-[10px] uppercase tracking-[0.16em] text-sand-100/40">Next</div>
              <div className="mt-1 text-[13px] font-medium text-sand-50">
                {upcoming[0]?.title ?? 'MUN MYG'}
              </div>
              <div className="text-[11px] text-gold-300">{formatDate(upcoming[0]?.date)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------- Not a club ---------------------------- */}
      <section className="container-x py-20">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="The institution"
              title="Not a club. A movement."
              description="Moroccan Youth Governance closes the gap between potential and global impact. We gather Morocco's sharpest minds and place them inside simulations of real power structures."
            />
            <div className="mt-8 rounded-2xl border-l-2 border-gold-500 bg-white px-6 py-5 shadow-soft">
              <p className="font-display text-lg leading-snug text-myg-900">
                “We do not only train participants. We forge architects of change.”
              </p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-myg-900/40">
                MYG mission statement
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: <GraduationCap size={18} />,
                title: 'Learning by doing',
                text: 'Delegates become diplomats, executives and judges. They negotiate consensus and defend arguments under pressure.',
              },
              {
                icon: <Users size={18} />,
                title: 'A national network',
                text: 'Twelve partner institutions host MYG clubs, training cycles and on-campus simulations.',
              },
              {
                icon: <Building2 size={18} />,
                title: 'Real governance',
                text: 'Departments, projects and events run with the same structure as a professional institution.',
              },
              {
                icon: <ShieldCheck size={18} />,
                title: 'Discipline first',
                text: 'Rigorous preparation, a code of conduct and a clear approval process for every member.',
              },
            ].map((item) => (
              <div key={item.title} className="card p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
                  {item.icon}
                </div>
                <h3 className="font-display text-[17px] text-myg-900">{item.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-myg-900/60">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ Domains ----------------------------- */}
      <section className="border-y border-myg-900/10 bg-white py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Domains & expertise"
              title="Six arenas. One standard."
              description="Complete tracks designed to forge versatile leaders, ready for modern challenges."
            />
            <Link
              to="/domains"
              className="link-underline text-[13px] font-semibold text-myg-800"
            >
              Explore all domains
            </Link>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-myg-900/10 bg-myg-900/10 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAINS.map((d, i) => (
              <div
                key={d.name}
                className="group bg-white p-6 transition-colors hover:bg-sand-50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-myg-900 text-gold-300">
                    {d.icon}
                  </div>
                  <span className="font-display text-[11px] tracking-widest text-myg-900/25">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[17px] text-myg-900">{d.name}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-myg-900/55">{d.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- The platform --------------------------- */}
      <section className="container-x py-20">
        <SectionHeading
          eyebrow="One platform"
          title="Three environments. One set of records."
          description="The public website, the member portal and the administration console share one authentication system, one permission model and one organisational database. No duplicate entry, no disconnected tool."
          className="max-w-3xl"
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {ENVIRONMENTS.map((env) => (
            <div key={env.n} className="group relative overflow-hidden rounded-2xl bg-myg-900 p-6 text-sand-50">
              <div className="pointer-events-none absolute inset-0 zellige opacity-20" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs tracking-[0.2em] text-gold-400">{env.n}</span>
                  <ArrowUpRight size={16} className="text-sand-100/40 transition group-hover:text-gold-300" />
                </div>
                <h3 className="mt-6 font-display text-xl text-sand-50">{env.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-sand-100/60">{env.text}</p>
                <Link
                  to={env.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-[12px] font-semibold text-gold-300"
                >
                  {env.cta} <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-myg-900/10 bg-white px-5 py-4 text-[12px] text-myg-900/55">
          <span className="flex items-center gap-1.5 font-semibold text-myg-800">
            <ShieldCheck size={14} /> Approval required
          </span>
          <span>No account gets access because someone filled a form.</span>
          <span className="text-myg-900/25">|</span>
          <span>Organisational and external requests both go through administrative review.</span>
        </div>
      </section>

      {/* ------------------------------ Events ------------------------------ */}
      <section className="border-y border-myg-900/10 bg-white py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Where preparation meets practice"
              title="Upcoming arenas"
              description="Congresses, simulations and sessions where the next generation of leaders gathers."
            />
            <Link to="/events" className="link-underline text-[13px] font-semibold text-myg-800">
              All events
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {upcoming.map((event) => (
              <Link
                key={event.id}
                to="/events"
                className="group flex flex-col rounded-2xl border border-myg-900/10 bg-sand-50 p-5 transition hover:-translate-y-0.5 hover:border-myg-900/20 hover:shadow-soft"
              >
                <div className="flex items-start justify-between">
                  <span className="rounded-lg bg-myg-900 px-2.5 py-1.5 text-center text-sand-50">
                    <span className="block font-display text-lg leading-none">
                      {new Date(event.date).getDate()}
                    </span>
                    <span className="mt-0.5 block text-[9px] uppercase tracking-wider">
                      {new Date(event.date).toLocaleDateString('en-GB', { month: 'short' })}
                    </span>
                  </span>
                  <Badge tone="gold">{event.type.split(' · ')[0]}</Badge>
                </div>
                <h3 className="mt-4 font-display text-lg leading-snug text-myg-900">{event.title}</h3>
                <p className="mt-2 line-clamp-2 flex-1 text-[13px] leading-relaxed text-myg-900/55">
                  {event.description}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-[11.5px] text-myg-900/45">
                  <CalendarDays size={13} /> {formatDate(event.date)} · {event.location}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- News ------------------------------- */}
      <section className="container-x py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Newsroom" title="From the institution" />
          <Link to="/news" className="link-underline text-[13px] font-semibold text-myg-800">
            All publications
          </Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {articles.map((post) => (
            <Link
              key={post.id}
              to="/news"
              className="group rounded-2xl border border-myg-900/10 bg-white p-6 transition hover:border-myg-900/20 hover:shadow-soft"
            >
              <div className="flex items-center gap-2 text-[11px] text-myg-900/40">
                <Badge tone="green">{post.category}</Badge>
                <span>{formatDate(post.date)}</span>
              </div>
              <h3 className="mt-4 font-display text-xl leading-snug text-myg-900 group-hover:text-myg-700">
                {post.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-myg-900/60">{post.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-myg-700">
                Read the article <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* -------------------------------- CTA ------------------------------- */}
      <section className="container-x pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-myg-800 px-6 py-14 text-center text-sand-50 sm:px-14">
          <div className="pointer-events-none absolute inset-0 zellige opacity-25" />
          <div className="relative mx-auto max-w-2xl">
            <Badge tone="gold" className="mb-5">
              Membership
            </Badge>
            <h2 className="display text-3xl leading-tight sm:text-[42px]">
              Ready to enter the arena?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-sand-100/70">
              Students, prospective members and event participants can request an account. Every
              request is reviewed by the administration before any access is granted.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/join">
                <Button variant="gold" className="px-6">
                  Request an account <ArrowUpRight size={16} />
                </Button>
              </Link>
              <Link to="/schools">
                <Button
                  variant="secondary"
                  className="border-white/20 bg-white/5 px-6 text-sand-50 hover:border-white/40 hover:bg-white/10"
                >
                  Become a partner
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
