import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Network,
  Presentation,
  Quote,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  Landmark,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layouts';
import { Badge, Button, Card, Field, Input, SectionHeading, Textarea } from '../../components/ui';

/* ---------------------------------- Hero ---------------------------------- */

function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-myg-950 text-sand-50">
      <div className="pointer-events-none absolute inset-0 zellige opacity-25" />
      <div className="container-x relative py-16 sm:py-20">
        <div className="max-w-3xl animate-rise">
          <div className="eyebrow text-gold-300">{eyebrow}</div>
          <h1 className="display mt-4 text-[36px] leading-[1.02] sm:text-5xl lg:text-[56px]">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-sand-100/65">{description}</p>
          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- About --------------------------------- */

export function About() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="Moroccan Youth Governance"
        title="Who we are"
        description="MYG is a leading platform dedicated to empowering the next generation of leaders. We believe leadership is not a trait. It is a discipline, forged by practice."
      />

      <section className="container-x py-16">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-10">
            <div>
              <div className="flex items-baseline gap-4">
                <span className="font-display text-sm tracking-[0.2em] text-gold-600">01</span>
                <h2 className="display text-2xl text-myg-900 sm:text-3xl">Our mission</h2>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-myg-900/70">
                Cultivate a robust ecosystem where young Moroccans can experience the weight of
                decision-making. Through high-fidelity simulations, rigorous debate and complete
                training, we close the gap between theoretical knowledge and practical execution.
              </p>
            </div>
            <div>
              <div className="flex items-baseline gap-4">
                <span className="font-display text-sm tracking-[0.2em] text-gold-600">02</span>
                <h2 className="display text-2xl text-myg-900 sm:text-3xl">Our approach</h2>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-myg-900/70">
                MYG operates at the intersection of diplomacy, law, business and technology. Our
                method rests on experiential learning. We place students in the roles of diplomats,
                executives and judges. They must navigate nuance, negotiate consensus and build
                convincing arguments under pressure.
              </p>
            </div>
            <div>
              <div className="flex items-baseline gap-4">
                <span className="font-display text-sm tracking-[0.2em] text-gold-600">03</span>
                <h2 className="display text-2xl text-myg-900 sm:text-3xl">Our vision</h2>
              </div>
              <blockquote className="mt-4 rounded-2xl border-l-2 border-gold-500 bg-white px-6 py-5 shadow-soft">
                <Quote size={18} className="mb-2 text-gold-500" />
                <p className="font-display text-xl leading-snug text-myg-900">
                  A Morocco carried by a generation of precise thinkers, eloquent speakers and
                  decisive actors, seamlessly integrated into the global conversation.
                </p>
              </blockquote>
            </div>
          </div>

          <aside className="space-y-4">
            <Card className="bg-myg-900 text-sand-50">
              <div className="eyebrow text-gold-300">Institution at a glance</div>
              <dl className="mt-5 space-y-4">
                {[
                  ['Founded', 'Casablanca, Morocco'],
                  ['Network', '12 partner institutions'],
                  ['Delegates trained', '500+'],
                  ['Annual congresses', '3'],
                  ['Domains', '6'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-sand-100/40">{k}</dt>
                    <dd className="text-right text-[13px] font-medium text-sand-50">{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card>
              <h3 className="font-display text-lg text-myg-900">How the institution is organised</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-myg-900/60">
                An Executive Office holds overall oversight. Departments own their domains, projects
                own their deliverables and the Events Division coordinates large gatherings.
              </p>
              <ul className="mt-4 space-y-2 text-[13px] text-myg-900/70">
                {[
                  'Executive Office — oversight and representation',
                  'MUN & Diplomacy — United Nations simulations',
                  'Law & Justice — Règlement & Procès',
                  'Business & Strategy — corporate scenarios',
                  'AI & Technology Governance',
                  'People & Membership — recruitment and review',
                  'Events Division — congresses and coordination',
                ].map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold-500" />
                    {line}
                  </li>
                ))}
              </ul>
            </Card>
            <Link to="/join" className="block">
              <Button className="w-full">
                Request an account <ArrowUpRight size={15} />
              </Button>
            </Link>
          </aside>
        </div>
      </section>

      <section className="border-y border-myg-900/10 bg-white py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Principles" title="What we hold to" />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Presentation size={18} />,
                title: 'Preparation',
                text: 'No delegate enters a room unprepared. Research and briefing come first.',
              },
              {
                icon: <Scale size={18} />,
                title: 'Precision',
                text: 'Procedure matters. Arguments must hold under scrutiny.',
              },
              {
                icon: <Network size={18} />,
                title: 'Responsibility',
                text: 'Access brings duties. Members serve the institution and each other.',
              },
              {
                icon: <ShieldCheck size={18} />,
                title: 'Control',
                text: 'Every account, role and permission is reviewed and recorded.',
              },
            ].map((v) => (
              <div key={v.title} className="rounded-2xl border border-myg-900/10 p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
                  {v.icon}
                </div>
                <h3 className="font-display text-[17px] text-myg-900">{v.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-myg-900/55">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* --------------------------------- Domains -------------------------------- */

const DOMAIN_DETAIL = [
  {
    icon: <Landmark size={20} />,
    name: 'MUN & Diplomacy',
    lead: 'Model United Nations',
    text: 'Immersive simulations of United Nations bodies. Delegates research national positions, negotiate alliances, draft resolutions and defend them in committee. The programme builds negotiation skill, international awareness and the discipline of consensus.',
    points: ['Committee simulations', 'Rules of procedure', 'Resolution drafting', 'Crisis negotiation'],
  },
  {
    icon: <Scale size={20} />,
    name: 'Law & Justice',
    lead: 'Règlement & Procès',
    text: 'Judicial simulations and moot court experiences designed to sharpen legal reasoning and advocacy. Participants act as plaintiffs, defendants and judges in complex cases and defend their positions in writing and in pleading.',
    points: ['Case analysis', 'Written submissions', 'Oral pleading', 'Judicial procedure'],
  },
  {
    icon: <Store size={20} />,
    name: 'Business & Strategy',
    lead: 'Corporate simulation',
    text: 'Corporate strategy, entrepreneurial challenges and economic policy debates for future leaders. Teams work with real constraints: budget, market position, governance and reputation.',
    points: ['Strategy cases', 'Executive decisions', 'Economic policy', 'Pitch and defence'],
  },
  {
    icon: <Sparkles size={20} />,
    name: 'AI Governance',
    lead: 'Technology & ethics',
    text: 'Explores the governance, ethics and societal impact of artificial intelligence and emerging technology. Sessions address regulation, accountability and the Moroccan and African policy context.',
    points: ['AI policy', 'Ethics frameworks', 'Risk and accountability', 'Regulatory debate'],
  },
  {
    icon: <Quote size={20} />,
    name: 'Rhetoric & Public Speaking',
    lead: 'The art of persuasion',
    text: 'Public speaking, rhetoric and persuasive communication. Members train structure, delivery and argument under time pressure, and learn to read and command a room.',
    points: ['Speech structure', 'Debate formats', 'Delivery coaching', 'Impromptu speaking'],
  },
  {
    icon: <ShieldCheck size={20} />,
    name: 'Leadership & Governance',
    lead: 'Institutional management',
    text: 'Fundamental organisational leadership, ethical decision-making and institutional management. Members learn how a real institution runs: roles, delegation, reporting and accountability.',
    points: ['Organisational design', 'Delegation', 'Ethical decisions', 'Reporting'],
  },
];

export function Domains() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="Domains & services"
        title="The structural pillars of the MYG experience"
        description="Rigorous arenas designed to test and forge specific skills. Each domain has its own method, its own standards and its own place in the institution."
      >
        <Link to="/join">
          <Button variant="gold">
            Join a domain <ArrowUpRight size={15} />
          </Button>
        </Link>
      </PageHero>

      <section className="container-x py-16">
        <div className="grid gap-5 md:grid-cols-2">
          {DOMAIN_DETAIL.map((d, i) => (
            <Card key={d.name} className="flex flex-col">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-myg-900 text-gold-300">
                  {d.icon}
                </div>
                <span className="font-display text-[11px] tracking-[0.2em] text-myg-900/25">
                  0{i + 1}
                </span>
              </div>
              <h2 className="mt-5 font-display text-xl text-myg-900">{d.name}</h2>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600">
                {d.lead}
              </p>
              <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-myg-900/60">{d.text}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {d.points.map((p) => (
                  <Badge key={p}>{p}</Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-myg-900/10 bg-white py-16">
        <div className="container-x">
          <SectionHeading
            eyebrow="Services & capabilities"
            title="What MYG delivers"
            description="Beyond the simulations, the institution provides training, events and school integration."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Users size={18} />,
                n: '01',
                title: 'Intercommunity events',
                text: 'Large congresses that gather delegates from across the country.',
              },
              {
                icon: <GraduationCap size={18} />,
                n: '02',
                title: 'Specialised training',
                text: 'Targeted workshops on debate, legal writing and strategic planning.',
              },
              {
                icon: <Presentation size={18} />,
                n: '03',
                title: 'Simulations',
                text: 'High-fidelity MUN, Règlement & Procès and corporate crisis simulations.',
              },
              {
                icon: <Building2 size={18} />,
                n: '04',
                title: 'School integration',
                text: 'Partnerships with educational institutions to establish and run MYG clubs.',
              },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl border border-myg-900/10 bg-sand-50 p-5">
                <div className="flex items-center justify-between">
                  <div className="text-myg-700">{s.icon}</div>
                  <span className="font-display text-[11px] tracking-[0.18em] text-myg-900/25">
                    {s.n}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[16px] text-myg-900">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-myg-900/55">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* --------------------------------- Schools -------------------------------- */

export function Schools() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="Schools Department"
        title="Bring MYG to your campus"
        description="Partner with Moroccan Youth Governance to bring leadership and diplomacy training directly to your students."
      >
        <Link to="/contact">
          <Button variant="gold">
            Request partnership details <ArrowUpRight size={15} />
          </Button>
        </Link>
      </PageHero>

      <section className="container-x py-16">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading
              eyebrow="Partnership benefits"
              title="Empower your campus"
              description="A MYG partnership raises the extracurricular profile of an institution and gives students rigorous, structured environments to develop critical transferable skills that traditional curricula often neglect."
            />
            <div className="mt-7 space-y-3">
              {[
                'An official MYG club inside your institution',
                'A trained student committee and an internal governance model',
                'Access to the national MYG network and its congresses',
                'A public record of your institution as a partner',
              ].map((line) => (
                <div key={line} className="flex gap-2.5 text-[13.5px] text-myg-900/70">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-myg-500" />
                  {line}
                </div>
              ))}
            </div>
            <Card className="mt-7 bg-myg-900 text-sand-50">
              <p className="font-display text-lg leading-snug">
                Our partners include some of the most prestigious institutions in Casablanca and
                beyond.
              </p>
              <p className="mt-3 text-[12px] text-sand-100/50">
                12 institutions · Casablanca, Rabat, Fès
              </p>
            </Card>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: 'Club creation',
                text: 'Complete support to establish an official MYG club within your institution.',
              },
              {
                title: 'On-campus events',
                text: 'Custom simulations and conferences hosted on your campus.',
              },
              {
                title: 'Student training',
                text: 'Workshops led by experts in debate, parliamentary procedure and public speaking.',
              },
              {
                title: 'Internal governance',
                text: 'Guidance to establish effective student councils and student governance.',
              },
              {
                title: 'Network & visibility',
                text: 'Connect your students to the national MYG network and its reputation.',
              },
              {
                title: 'Custom packages',
                text: 'Leadership programmes aligned with your institution’s pedagogical objectives.',
              },
            ].map((o) => (
              <div key={o.title} className="card p-5">
                <h3 className="font-display text-[16px] text-myg-900">{o.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-myg-900/55">{o.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-myg-900/10 bg-white py-16">
        <div className="container-x">
          <SectionHeading eyebrow="How it starts" title="Three steps to a partnership" />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              ['01', 'First contact', 'Write to the Schools Department with the name of your institution and your objectives.'],
              ['02', 'Framework meeting', 'We define the format: club, training cycle, on-campus simulation or a combined package.'],
              ['03', 'Launch', 'The club is established, the student committee is trained and the first session is scheduled.'],
            ].map(([n, title, text]) => (
              <div key={n} className="rounded-2xl border border-myg-900/10 bg-sand-50 p-6">
                <span className="font-display text-xs tracking-[0.2em] text-gold-600">{n}</span>
                <h3 className="mt-3 font-display text-lg text-myg-900">{title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-myg-900/60">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl bg-myg-900 px-6 py-5 text-sand-50">
            <Mail size={18} className="text-gold-300" />
            <p className="flex-1 text-[13.5px] text-sand-100/70">
              Write with the subject “School Partnership” for fast routing to the Schools Department.
            </p>
            <Link to="/contact">
              <Button variant="gold" size="sm">
                Contact the department
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/* --------------------------------- Contact -------------------------------- */

export function Contact() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  return (
    <PublicLayout>
      <PageHero
        eyebrow="Contact"
        title="Contact MYG"
        description="Write to us for partnerships, event requests, or to learn how to join the movement."
      />

      <section className="container-x py-16">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <Card>
              <div className="eyebrow">Head office</div>
              <div className="mt-3 flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 text-myg-600" />
                <div>
                  <p className="font-display text-lg text-myg-900">Casablanca, Morocco</p>
                  <p className="mt-1 text-[13px] text-myg-900/55">
                    Operating nationally within leading educational institutions.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 border-t border-myg-900/10 pt-4">
                <Mail size={18} className="text-myg-600" />
                <a
                  href="mailto:adresse.myg@gmail.com"
                  className="text-[13.5px] font-medium text-myg-800 hover:underline"
                >
                  adresse.myg@gmail.com
                </a>
              </div>
            </Card>
            <Card className="bg-white">
              <div className="flex items-start gap-3">
                <GraduationCap size={18} className="mt-0.5 text-gold-600" />
                <div>
                  <h3 className="font-display text-[17px] text-myg-900">School partnerships</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-myg-900/55">
                    Interested in MYG at your institution? Mention “School Partnership” in your
                    subject for fast routing to our Schools Department.
                  </p>
                </div>
              </div>
            </Card>
            <Card className="bg-myg-900 text-sand-50">
              <div className="flex items-start gap-3">
                <ShieldCheck size={18} className="mt-0.5 text-gold-300" />
                <div>
                  <h3 className="font-display text-[17px]">Membership and access</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-sand-100/60">
                    Account requests are made through the registration portal, not by email. Every
                    request is reviewed before any access is granted.
                  </p>
                  <Link to="/join" className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-gold-300">
                    Open the registration portal <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            </Card>
            <div className="flex items-center gap-2 text-[12px] text-myg-900/45">
              <Clock size={14} /> Replies usually within three working days.
            </div>
          </div>

          <Card>
            {sent ? (
              <div className="flex flex-col items-center py-12 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-myg-100 text-myg-700">
                  <CheckCircle2 size={24} />
                </div>
                <h2 className="display text-2xl text-myg-900">Message recorded</h2>
                <p className="mt-2 max-w-sm text-[13.5px] text-myg-900/55">
                  This demonstration site keeps messages in the browser. In production the message
                  would reach the administration console.
                </p>
                <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div className="flex items-center gap-2">
                  <MessageSquare size={18} className="text-myg-700" />
                  <h2 className="display text-xl text-myg-900">Send a message</h2>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" required>
                    <Input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                    />
                  </Field>
                  <Field label="Email address" required>
                    <Input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </Field>
                </div>
                <Field label="Subject" className="mt-4" required>
                  <Input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Partnership, event, membership…"
                  />
                </Field>
                <Field label="Message" className="mt-4" required>
                  <Textarea
                    required
                    rows={6}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us what you need."
                  />
                </Field>
                <Button type="submit" className="mt-5 w-full sm:w-auto">
                  Send the message
                </Button>
                <p className="mt-3 text-[11px] text-myg-900/40">
                  A message does not create an account. Use the registration portal for access.
                </p>
              </form>
            )}
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
