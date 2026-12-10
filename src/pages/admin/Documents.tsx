import { FileText, Lock, Plus, Trash2 } from 'lucide-react';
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
  Table,
} from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDate } from '../../lib/format';
import type { Doc } from '../../types';

export default function AdminDocuments() {
  const { db, saveDoc, deleteDoc } = useStore();
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Institutional',
    visibility: 'org' as Doc['visibility'],
    unitId: '',
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-myg-900">Internal documents</h2>
          <p className="text-[12.5px] text-myg-900/50">
            The library in the member portal. Visibility follows the record, not the interface.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus size={15} /> Add a document
        </Button>
      </div>

      <Card className="p-0">
        {db.docs.length ? (
          <Table head={['Document', 'Category', 'Visibility', 'Updated', 'Size', '']}>
            {db.docs.map((doc) => {
              const unit = db.units.find((u) => u.id === doc.unitId);
              return (
                <tr key={doc.id} className="transition hover:bg-sand-50">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
                        <FileText size={15} />
                      </span>
                      <span className="text-[12.5px] font-medium text-myg-900">{doc.title}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-[12px] text-myg-900/60">{doc.category}</td>
                  <td className="px-3 py-3">
                    <Badge
                      tone={doc.visibility === 'all' ? 'neutral' : doc.visibility === 'org' ? 'green' : 'gold'}
                    >
                      <Lock size={10} />
                      {doc.visibility === 'all'
                        ? 'Public'
                        : doc.visibility === 'org'
                          ? 'Members'
                          : unit?.name ?? 'Unit'}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-[11.5px] text-myg-900/50">
                    {formatDate(doc.updatedAt)}
                  </td>
                  <td className="px-3 py-3 text-[11.5px] text-myg-900/40">{doc.size}</td>
                  <td className="px-3 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (window.confirm(`Remove “${doc.title}” from the library?`)) {
                          deleteDoc(doc.id);
                        }
                      }}
                    >
                      <Trash2 size={13} className="text-red-500" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={<FileText size={26} />}
              title="No document"
              description="Add the institutional brochure, handbooks and governance documents."
            />
          </div>
        )}
      </Card>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Add a document"
        description="Record the metadata and the access level. The file itself is stored by the production backend."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!form.title.trim()) return;
                saveDoc({
                  title: form.title,
                  category: form.category,
                  visibility: form.visibility,
                  unitId: form.visibility === 'unit' ? form.unitId : undefined,
                });
                setCreating(false);
                setForm({ title: '', category: 'Institutional', visibility: 'org', unitId: '' });
              }}
            >
              Add to the library
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title" required>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. MUN Delegate Handbook"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </Field>
            <Field label="Visibility">
              <Select
                value={form.visibility}
                onChange={(e) => setForm({ ...form, visibility: e.target.value as Doc['visibility'] })}
              >
                <option value="all">Public — brochure level</option>
                <option value="org">Members — approved accounts</option>
                <option value="unit">Unit — one team only</option>
              </Select>
            </Field>
          </div>
          {form.visibility === 'unit' && (
            <Field label="Unit">
              <Select value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })}>
                <option value="">Choose a unit</option>
                {db.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>
      </Modal>
    </div>
  );
}
