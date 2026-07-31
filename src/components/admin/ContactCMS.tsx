'use client';

import React, { useState } from 'react';
import { Settings, Sliders, ListPlus, Plus, Save, Trash2, Loader2, Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface ContactField {
  id: string;
  field_key: string;
  label: string;
  placeholder: string;
  is_required: boolean;
  is_active: boolean;
  sort_order: number;
}

interface ContactOption {
  id: string;
  option_type: 'service' | 'budget' | 'timeline';
  label: string;
  sort_order: number;
}

interface Props {
  initialFields: ContactField[];
  initialOptions: ContactOption[];
}

export function ContactCMS({ initialFields, initialOptions }: Props) {
  const [activeTab, setActiveTab] = useState<'fields' | 'options'>('fields');
  const [fields, setFields] = useState<ContactField[]>(initialFields);
  const [options, setOptions] = useState<ContactOption[]>(initialOptions);
  
  // States for actions
  const [savingFieldId, setSavingFieldId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingOption, setIsAddingOption] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  // New option states
  const [newOptionType, setNewOptionType] = useState<'service' | 'budget' | 'timeline'>('service');
  const [newOptionLabel, setNewOptionLabel] = useState('');

  // Handle local change in field inputs
  const handleFieldChange = (id: string, name: keyof ContactField, value: any) => {
    setFields(prev =>
      prev.map(f => (f.id === id ? { ...f, [name]: value } : f))
    );
  };

  // Save single field updates
  const saveField = async (field: ContactField) => {
    setSavingFieldId(field.id);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/contact-form', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'field',
          id: field.id,
          payload: {
            label: field.label.trim(),
            placeholder: field.placeholder.trim(),
            is_required: field.is_required,
            is_active: field.is_active,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save field config');
      setSuccess(`Field "${field.label}" updated successfully!`);
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setSavingFieldId(null);
    }
  };

  // Create new option
  const addOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOptionLabel.trim()) return;
    setIsAddingOption(true);
    setError(null);
    setSuccess(null);

    // Calculate sort order
    const listByType = options.filter(o => o.option_type === newOptionType);
    const maxOrder = listByType.reduce((max, item) => (item.sort_order > max ? item.sort_order : max), 0);

    try {
      const res = await fetch('/api/admin/contact-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'option',
          payload: {
            option_type: newOptionType,
            label: newOptionLabel.trim(),
            sort_order: maxOrder + 1,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to add option');
      setOptions(prev => [...prev, json.data]);
      setNewOptionLabel('');
      setSuccess('Dropdown option added successfully!');
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setIsAddingOption(false);
    }
  };

  // Delete dropdown option
  const deleteOption = async () => {
    if (!deleteTarget) return;
    const { id, label } = deleteTarget;
    setIsDeleting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/admin/contact-form', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'option', id }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to delete option');
      }

      setOptions(prev => prev.filter(o => o.id !== id));
      setSuccess(`Option "${label}" deleted successfully.`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Contact Form CMS</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure the public &quot;Let&apos;s Talk&quot; form inputs, labels, requirements, and drop-down lists.
          </p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('fields')}
          className={cn(
            'flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
            activeTab === 'fields'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Sliders className="w-4.5 h-4.5" />
          Form Input Fields
        </button>
        <button
          onClick={() => setActiveTab('options')}
          className={cn(
            'flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
            activeTab === 'options'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <ListPlus className="w-4.5 h-4.5" />
          Dropdown Options
        </button>
      </div>

      {/* Message Notifications */}
      {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-btn p-3">{error}</p>}
      {success && <p className="text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 rounded-btn p-3">{success}</p>}

      {/* Tab Contents: Fields */}
      {activeTab === 'fields' && (
        <div className="bg-card border border-border rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-secondary/40 border-b border-border text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-4">Field Identifier</th>
                  <th className="px-6 py-4">Display Label</th>
                  <th className="px-6 py-4">Placeholder Text</th>
                  <th className="px-6 py-4 text-center">Required</th>
                  <th className="px-6 py-4 text-center">Active</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {fields.map((field) => (
                  <tr key={field.id} className="hover:bg-secondary/10 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-foreground font-mono">
                      {field.field_key}
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={field.label}
                        onChange={e => handleFieldChange(field.id, 'label', e.target.value)}
                        className="w-full h-9 px-2.5 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={field.placeholder || ''}
                        onChange={e => handleFieldChange(field.id, 'placeholder', e.target.value)}
                        className="w-full h-9 px-2.5 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={field.is_required}
                        disabled={field.field_key === 'name' || field.field_key === 'email' || field.field_key === 'message'}
                        onChange={e => handleFieldChange(field.id, 'is_required', e.target.checked)}
                        className="w-4 h-4 rounded border-border accent-accent"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={field.is_active}
                        disabled={field.field_key === 'name' || field.field_key === 'email' || field.field_key === 'message'}
                        onChange={e => handleFieldChange(field.id, 'is_active', e.target.checked)}
                        className="w-4 h-4 rounded border-border accent-accent"
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => saveField(field)}
                        disabled={savingFieldId === field.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded-btn hover:bg-primary/90 transition-colors disabled:opacity-60"
                      >
                        {savingFieldId === field.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        Save
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Contents: Options Lists */}
      {activeTab === 'options' && (
        <div className="grid lg:grid-cols-[1.2fr_2fr] gap-6 items-start">
          {/* Add Option Form */}
          <form onSubmit={addOption} className="bg-card border border-border rounded-card p-6 space-y-4">
            <h3 className="font-display font-semibold text-base text-foreground border-b border-border pb-3 flex items-center gap-2">
              <Plus className="w-4.5 h-4.5 text-accent" />
              Add Option
            </h3>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Dropdown Selector Group</label>
              <select
                value={newOptionType}
                onChange={e => setNewOptionType(e.target.value as any)}
                className="w-full h-10 px-3 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              >
                <option value="service">Services Offered</option>
                <option value="budget">Estimated Budgets</option>
                <option value="timeline">Timelines Needed</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Option Label</label>
              <input
                type="text"
                required
                value={newOptionLabel}
                onChange={e => setNewOptionLabel(e.target.value)}
                placeholder="e.g. Brand Audit, $15k+, Under 1 month"
                className="w-full h-10 px-3 rounded-btn border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <button
              type="submit"
              disabled={isAddingOption}
              className="w-full h-10 bg-primary text-primary-foreground text-sm font-semibold rounded-btn hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {isAddingOption ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add to List
            </button>
          </form>

          {/* Manage Options Lists */}
          <div className="space-y-6">
            {(['service', 'budget', 'timeline'] as const).map((type) => {
              const items = options.filter(o => o.option_type === type);
              return (
                <div key={type} className="bg-card border border-border rounded-card p-6">
                  <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-accent border-b border-border pb-3 mb-4">
                    {type === 'service' ? 'Services List Options' : type === 'budget' ? 'Budget Ranges Options' : 'Timeline Options'}
                  </h3>

                  {items.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4 bg-secondary/10 rounded-btn">No items defined.</p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((opt) => (
                        <div key={opt.id} className="flex items-center justify-between p-3 border border-border bg-background rounded-btn group hover:border-accent/30 transition-colors">
                          <span className="text-sm font-medium text-foreground">{opt.label}</span>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: opt.id, label: opt.label })}
                            className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-btn opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                            title="Delete Option"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Option"
        description={`Are you sure you want to delete the option "${deleteTarget?.label}"?`}
        confirmText="Delete Option"
        isLoading={isDeleting}
        onConfirm={deleteOption}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
