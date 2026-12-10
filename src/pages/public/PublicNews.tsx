import { ArrowRight, Megaphone } from 'lucide-react';
import { useState } from 'react';
import { PublicLayout } from '../../components/layouts';
import { Badge, Button, EmptyState, Modal, SectionHeading } from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatLong } from '../../lib/format';
import type { NewsPost } from '../../types';

export default function PublicNews() {
  const { db } = useStore();
  const [open, setOpen] = useState<NewsPost | null>(null);
  const posts = db.news
    .filter((n) => n.status === 'published')
    .sort((a, b) => b.date.localeCompare(a.date));
  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-myg-950 text-sand-50">
        <div className="pointer-events-none absolute inset-0 zellige opacity-25" />
        <div className="container-x relative py-16 sm:py-20">
          <div className="max-w-2xl animate-rise">
            <div className="eyebrow text-gold-300">Newsroom</div>
            <h1 className="display mt-4 text-[36px] leading-[1.03] sm:text-5xl">
              News, publications and institutional record
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-sand-100/65">
              Announcements, programme notes and reports from the Executive Office and the
              departments.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        {!featured ? (
          <EmptyState
            icon={<Megaphone size={26} />}
            title="No publications yet"
            description="Published articles appear here from the administration console."
          />
        ) : (
          <>
            <article className="grid gap-6 rounded-2xl border border-myg-900/10 bg-white p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-myg-900/40">
                  <Badge tone="green">{featured.category}</Badge>
                  <span>{formatLong(featured.date)}</span>
                  <span>·</span>
                  <span>{featured.author}</span>
                </div>
                <h2 className="display mt-4 max-w-2xl text-3xl leading-tight text-myg-900">
                  {featured.title}
                </h2>
                <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-myg-900/65">
                  {featured.excerpt}
                </p>
              </div>
              <Button variant="secondary" onClick={() => setOpen(featured)}>
                Read the article <ArrowRight size={15} />
              </Button>
            </article>

            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <button
                  key={post.id}
                  onClick={() => setOpen(post)}
                  className="card group flex flex-col p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="flex items-center gap-2 text-[11px] text-myg-900/40">
                    <Badge tone="green">{post.category}</Badge>
                    <span>{formatLong(post.date)}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg leading-snug text-myg-900 group-hover:text-myg-700">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-myg-900/55">
                    {post.excerpt}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-myg-700">
                    Read <ArrowRight size={13} />
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-12 grid gap-4 rounded-2xl bg-myg-900 p-6 text-sand-50 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <SectionHeading
            eyebrow="Resources"
            title="Institutional brochure 2026"
            description="Presentation of the movement, its domains, its network and its governance."
            className="[&_.eyebrow]:text-gold-300 [&_h2]:text-sand-50 [&_p]:text-sand-100/60"
          />
          <a
            href="https://myg.bolt.host/brochures/BROCHURE_MYG_TBD_2026.pdf"
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="gold">Download brochure</Button>
          </a>
        </div>
      </section>

      <Modal
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.title ?? ''}
        description={open ? `${open.category} · ${formatLong(open.date)} · ${open.author}` : undefined}
        wide
      >
        <div className="prose-myg whitespace-pre-line text-[14.5px] leading-relaxed text-myg-900/75">
          {open?.body}
        </div>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={() => setOpen(null)}>
            Close
          </Button>
        </div>
      </Modal>
    </PublicLayout>
  );
}
