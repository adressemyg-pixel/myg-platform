import { Eye, EyeOff, Newspaper, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Textarea,
} from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDate } from '../../lib/format';
import type { NewsPost } from '../../types';

const CATEGORIES = ['Institutional', 'Events', 'Programmes', 'Partnerships', 'Announcements'];

export default function AdminContent() {
  const { db, saveNews, deleteNews } = useStore();
  const [editor, setEditor] = useState<{ mode: 'create' | 'edit'; post?: NewsPost } | null>(null);
  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    body: '',
    category: 'Institutional',
    status: 'draft' as 'draft' | 'published',
  });

  const openCreate = () => {
    setForm({ title: '', excerpt: '', body: '', category: 'Institutional', status: 'draft' });
    setEditor({ mode: 'create' });
  };

  const openEdit = (post: NewsPost) => {
    setForm({
      title: post.title,
      excerpt: post.excerpt,
      body: post.body,
      category: post.category,
      status: post.status,
    });
    setEditor({ mode: 'edit', post });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-myg-900">Public website content</h2>
          <p className="text-[12.5px] text-myg-900/50">
            Publications shown on the public newsroom. Drafts stay invisible.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={15} /> New article
        </Button>
      </div>

      <div className="space-y-3">
        {db.news.map((post) => (
          <Card key={post.id} className="flex flex-wrap items-start gap-4 p-5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
              <Newspaper size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-[17px] text-myg-900">{post.title}</h3>
                <Badge tone={post.status === 'published' ? 'green' : 'amber'}>
                  {post.status === 'published' ? 'Published' : 'Draft'}
                </Badge>
                <Badge>{post.category}</Badge>
              </div>
              <p className="mt-1 line-clamp-1 max-w-2xl text-[12.5px] text-myg-900/55">{post.excerpt}</p>
              <p className="mt-1.5 text-[10.5px] text-myg-900/35">
                {post.author} · {formatDate(post.date)}
              </p>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => openEdit(post)}>
                <Pencil size={14} /> Edit
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  saveNews({
                    ...post,
                    status: post.status === 'published' ? 'draft' : 'published',
                  })
                }
              >
                {post.status === 'published' ? (
                  <>
                    <EyeOff size={13} /> Unpublish
                  </>
                ) : (
                  <>
                    <Eye size={13} /> Publish
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (window.confirm(`Delete “${post.title}”?`)) deleteNews(post.id);
                }}
              >
                <Trash2 size={14} className="text-red-500" />
              </Button>
            </div>
          </Card>
        ))}
        {!db.news.length && (
          <EmptyState
            icon={<Newspaper size={26} />}
            title="No publication"
            description="Write the first institutional announcement."
            action={<Button onClick={openCreate}>New article</Button>}
          />
        )}
      </div>

      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={editor?.mode === 'create' ? 'New article' : 'Edit article'}
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!form.title.trim()) return;
                saveNews({
                  id: editor?.post?.id,
                  title: form.title,
                  excerpt: form.excerpt,
                  body: form.body,
                  category: form.category,
                  status: form.status,
                });
                setEditor(null);
              }}
            >
              Save the article
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title" required>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'draft' | 'published' })
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
          </div>
          <Field label="Summary" hint="Shown on cards and in search results.">
            <Textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            />
          </Field>
          <Field label="Article">
            <Textarea
              rows={8}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Use a blank line between paragraphs."
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
