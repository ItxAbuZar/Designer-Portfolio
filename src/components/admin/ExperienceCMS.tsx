'use client';

import React, { useState } from 'react';
import { Briefcase, GraduationCap, Award, Code2, Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

interface WorkItem {
  id: string;
  role: string;
  company: string;
  period: string;
  type: string;
  description: string;
  achievements: string[];
}

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  description: string;
}

interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
}

interface SkillItem {
  id: string;
  category: string;
  items: string[];
}

interface Props {
  initialWork: WorkItem[];
  initialEducation: EducationItem[];
  initialCertifications: CertificationItem[];
  initialSkills: SkillItem[];
}

type TabType = 'work' | 'education' | 'certification' | 'skill';

export function ExperienceCMS({
  initialWork,
  initialEducation,
  initialCertifications,
  initialSkills,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('work');
  const [workList, setWorkList] = useState<WorkItem[]>(initialWork);
  const [eduList, setEduList] = useState<EducationItem[]>(initialEducation);
  const [certList, setCertList] = useState<CertificationItem[]>(initialCertifications);
  const [skillsList, setSkillsList] = useState<SkillItem[]>(initialSkills);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: TabType; id: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  // Form Fields State
  const [workForm, setWorkForm] = useState({
    role: '',
    company: '',
    period: '',
    type: 'Full-time',
    description: '',
    achievementsText: '',
  });

  const [eduForm, setEduForm] = useState({
    degree: '',
    institution: '',
    year: '',
    description: '',
  });

  const [certForm, setCertForm] = useState({
    title: '',
    issuer: '',
    year: '',
  });

  const [skillForm, setSkillForm] = useState({
    category: '',
    itemsText: '',
  });

  // Open modal for Create
  const handleCreateOpen = () => {
    setEditingId(null);
    // Reset Forms
    setWorkForm({ role: '', company: '', period: '', type: 'Full-time', description: '', achievementsText: '' });
    setEduForm({ degree: '', institution: '', year: '', description: '' });
    setCertForm({ title: '', issuer: '', year: '' });
    setSkillForm({ category: '', itemsText: '' });
    setModalOpen(true);
  };

  // Open modal for Edit
  const handleEditOpen = (type: TabType, item: any) => {
    setEditingId(item.id);
    if (type === 'work') {
      setWorkForm({
        role: item.role,
        company: item.company,
        period: item.period,
        type: item.type,
        description: item.description || '',
        achievementsText: (item.achievements || []).join('\n'),
      });
    } else if (type === 'education') {
      setEduForm({
        degree: item.degree,
        institution: item.institution,
        year: item.year,
        description: item.description || '',
      });
    } else if (type === 'certification') {
      setCertForm({
        title: item.title,
        issuer: item.issuer,
        year: item.year,
      });
    } else if (type === 'skill') {
      setSkillForm({
        category: item.category,
        itemsText: (item.items || []).join('\n'),
      });
    }
    setModalOpen(true);
  };

  // Delete Action
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    setIsDeleting(true);

    try {
      const res = await fetch('/api/admin/experience', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(`Error deleting item: ${data.error || 'Failed'}`);
        return;
      }

      // Update Local State
      if (type === 'work') setWorkList((prev) => prev.filter((x) => x.id !== id));
      if (type === 'education') setEduList((prev) => prev.filter((x) => x.id !== id));
      if (type === 'certification') setCertList((prev) => prev.filter((x) => x.id !== id));
      if (type === 'skill') setSkillsList((prev) => prev.filter((x) => x.id !== id));
      router.refresh();
    } catch (err: any) {
      alert(`Error deleting: ${err.message}`);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  // Submit Action
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let payload: any = {};
      if (activeTab === 'work') {
        payload = {
          role: workForm.role.trim(),
          company: workForm.company.trim(),
          period: workForm.period.trim(),
          type: workForm.type,
          description: workForm.description.trim() || null,
          achievements: workForm.achievementsText
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean),
        };
      } else if (activeTab === 'education') {
        payload = {
          degree: eduForm.degree.trim(),
          institution: eduForm.institution.trim(),
          year: eduForm.year.trim(),
          description: eduForm.description.trim() || null,
        };
      } else if (activeTab === 'certification') {
        payload = {
          title: certForm.title.trim(),
          issuer: certForm.issuer.trim(),
          year: certForm.year.trim(),
        };
      } else if (activeTab === 'skill') {
        payload = {
          category: skillForm.category.trim(),
          items: skillForm.itemsText
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean),
        };
      }

      const method = editingId ? 'PUT' : 'POST';
      const body = editingId
        ? { type: activeTab, id: editingId, payload }
        : { type: activeTab, payload };

      const res = await fetch('/api/admin/experience', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(`Error saving item: ${data.error || 'Failed'}`);
        return;
      }

      const responseJson = await res.json();
      const savedItem = responseJson.data;

      // Update Local State lists
      if (activeTab === 'work') {
        if (editingId) {
          setWorkList(workList.map((x) => (x.id === editingId ? savedItem : x)));
        } else {
          setWorkList([...workList, savedItem]);
        }
      } else if (activeTab === 'education') {
        if (editingId) {
          setEduList(eduList.map((x) => (x.id === editingId ? savedItem : x)));
        } else {
          setEduList([...eduList, savedItem]);
        }
      } else if (activeTab === 'certification') {
        if (editingId) {
          setCertList(certList.map((x) => (x.id === editingId ? savedItem : x)));
        } else {
          setCertList([...certList, savedItem]);
        }
      } else if (activeTab === 'skill') {
        if (editingId) {
          setSkillsList(skillsList.map((x) => (x.id === editingId ? savedItem : x)));
        } else {
          setSkillsList([...skillsList, savedItem]);
        }
      }

      setModalOpen(false);
    } catch (err: any) {
      alert(`Error submitting: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Manage Experience</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Update your professional journey, education history, certifications, and design skills.
          </p>
        </div>

        <button
          onClick={handleCreateOpen}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-primary text-primary-foreground font-display font-semibold text-sm rounded-btn hover:bg-primary/90 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Item
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('work')}
          className={cn(
            'flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
            activeTab === 'work'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Briefcase className="w-4 h-4" />
          Work History
        </button>
        <button
          onClick={() => setActiveTab('education')}
          className={cn(
            'flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
            activeTab === 'education'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <GraduationCap className="w-4 h-4" />
          Education
        </button>
        <button
          onClick={() => setActiveTab('certification')}
          className={cn(
            'flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
            activeTab === 'certification'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Award className="w-4 h-4" />
          Certifications
        </button>
        <button
          onClick={() => setActiveTab('skill')}
          className={cn(
            'flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all duration-200',
            activeTab === 'skill'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Code2 className="w-4 h-4" />
          Skills & Expertise
        </button>
      </div>

      {/* Lists views */}
      <div className="space-y-4">
        {/* Tab: Work History */}
        {activeTab === 'work' && (
          <div className="grid gap-4">
            {workList.length === 0 ? (
              <p className="text-sm text-muted-foreground p-8 text-center bg-card border border-border rounded-card">No work history items found.</p>
            ) : (
              workList.map((job) => (
                <div key={job.id} className="p-6 bg-card border border-border rounded-card flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:shadow-sm transition-shadow">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display font-bold text-lg text-foreground">{job.role}</h3>
                      <span className="text-xs text-muted-foreground font-semibold px-2 py-0.5 rounded-full bg-secondary border border-border">{job.type}</span>
                    </div>
                    <p className="text-sm font-semibold text-accent">{job.company}</p>
                    <p className="text-xs text-muted-foreground">{job.period}</p>
                    <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed mt-2">{job.description}</p>
                    {job.achievements.length > 0 && (
                      <ul className="list-disc pl-5 text-xs text-muted-foreground space-y-1 mt-3">
                        {job.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
                      </ul>
                    )}
                  </div>
                  <div className="flex gap-2 self-end sm:self-start">
                    <button
                      onClick={() => handleEditOpen('work', job)}
                      className="p-2 border border-border bg-card hover:bg-secondary rounded-btn text-muted-foreground hover:text-foreground transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ type: 'work', id: job.id })}
                      className="p-2 border border-border bg-card hover:bg-destructive/10 rounded-btn text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab: Education */}
        {activeTab === 'education' && (
          <div className="grid gap-4">
            {eduList.length === 0 ? (
              <p className="text-sm text-muted-foreground p-8 text-center bg-card border border-border rounded-card">No education items found.</p>
            ) : (
              eduList.map((edu) => (
                <div key={edu.id} className="p-6 bg-card border border-border rounded-card flex items-start justify-between gap-4 hover:shadow-sm transition-shadow">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">{edu.year}</span>
                    <h3 className="font-display font-bold text-base text-foreground">{edu.degree}</h3>
                    <p className="text-sm text-muted-foreground font-semibold">{edu.institution}</p>
                    <p className="text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">{edu.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditOpen('education', edu)}
                      className="p-2 border border-border bg-card hover:bg-secondary rounded-btn text-muted-foreground hover:text-foreground transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ type: 'education', id: edu.id })}
                      className="p-2 border border-border bg-card hover:bg-destructive/10 rounded-btn text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab: Certifications */}
        {activeTab === 'certification' && (
          <div className="grid gap-4">
            {certList.length === 0 ? (
              <p className="text-sm text-muted-foreground p-8 text-center bg-card border border-border rounded-card">No certifications found.</p>
            ) : (
              certList.map((cert) => (
                <div key={cert.id} className="p-6 bg-card border border-border rounded-card flex items-center justify-between gap-4 hover:shadow-sm transition-shadow">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">{cert.year}</span>
                    <h3 className="font-display font-semibold text-base text-foreground leading-snug">{cert.title}</h3>
                    <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditOpen('certification', cert)}
                      className="p-2 border border-border bg-card hover:bg-secondary rounded-btn text-muted-foreground hover:text-foreground transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ type: 'certification', id: cert.id })}
                      className="p-2 border border-border bg-card hover:bg-destructive/10 rounded-btn text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab: Skills */}
        {activeTab === 'skill' && (
          <div className="grid sm:grid-cols-2 gap-4">
            {skillsList.length === 0 ? (
              <p className="text-sm text-muted-foreground p-8 text-center bg-card border border-border rounded-card col-span-2">No skill groups found.</p>
            ) : (
              skillsList.map((group) => (
                <div key={group.id} className="p-6 bg-card border border-border rounded-card flex flex-col justify-between gap-4 hover:shadow-sm transition-shadow">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-accent mb-3">{group.category}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((it) => (
                        <span key={it} className="text-xs px-2.5 py-1 rounded-full bg-secondary border border-border text-foreground font-medium">{it}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 self-end border-t border-border/50 pt-4 w-full justify-end">
                    <button
                      onClick={() => handleEditOpen('skill', group)}
                      className="p-2 border border-border bg-card hover:bg-secondary rounded-btn text-muted-foreground hover:text-foreground transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ type: 'skill', id: group.id })}
                      className="p-2 border border-border bg-card hover:bg-destructive/10 rounded-btn text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* CRUD MODAL DIALOG */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <form
            onSubmit={handleSubmit}
            className="bg-card border border-border w-full max-w-lg rounded-dialog p-6 shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
              <h3 className="font-display font-bold text-lg text-foreground">
                {editingId ? 'Edit Item' : 'Add Item'} –{' '}
                {activeTab === 'work'
                  ? 'Work Experience'
                  : activeTab === 'education'
                  ? 'Education'
                  : activeTab === 'certification'
                  ? 'Certification'
                  : 'Skill Group'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-btn hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Render Fields based on activeTab */}
            <div className="space-y-4">
              {activeTab === 'work' && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Role / Position *</label>
                      <input
                        type="text"
                        required
                        value={workForm.role}
                        onChange={(e) => setWorkForm({ ...workForm, role: e.target.value })}
                        placeholder="e.g. Senior Brand Designer"
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Company / Client *</label>
                      <input
                        type="text"
                        required
                        value={workForm.company}
                        onChange={(e) => setWorkForm({ ...workForm, company: e.target.value })}
                        placeholder="e.g. Freelance / Co."
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Period *</label>
                      <input
                        type="text"
                        required
                        value={workForm.period}
                        onChange={(e) => setWorkForm({ ...workForm, period: e.target.value })}
                        placeholder="e.g. 2021 – Present"
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Job Type</label>
                      <select
                        value={workForm.type}
                        onChange={(e) => setWorkForm({ ...workForm, type: e.target.value })}
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Description</label>
                    <textarea
                      value={workForm.description}
                      onChange={(e) => setWorkForm({ ...workForm, description: e.target.value })}
                      placeholder="Summary of responsibilities and scope..."
                      rows={3}
                      className="w-full p-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Achievements / Bullet Points (one per line)</label>
                    <textarea
                      value={workForm.achievementsText}
                      onChange={(e) => setWorkForm({ ...workForm, achievementsText: e.target.value })}
                      placeholder="e.g. Delivered 50+ brand projects&#10;Led packaging designs for consumer lines"
                      rows={4}
                      className="w-full p-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm font-mono"
                    />
                  </div>
                </>
              )}

              {activeTab === 'education' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Degree / Qualification *</label>
                    <input
                      type="text"
                      required
                      value={eduForm.degree}
                      onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                      placeholder="e.g. Bachelor of Design (Graphic Design)"
                      className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Institution *</label>
                      <input
                        type="text"
                        required
                        value={eduForm.institution}
                        onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                        placeholder="e.g. National College of Arts"
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Graduation Year *</label>
                      <input
                        type="text"
                        required
                        value={eduForm.year}
                        onChange={(e) => setEduForm({ ...eduForm, year: e.target.value })}
                        placeholder="e.g. 2018"
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Brief Description</label>
                    <textarea
                      value={eduForm.description}
                      onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })}
                      placeholder="e.g. Focused on typography, packaging design, and visual guidelines..."
                      rows={3}
                      className="w-full p-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                    />
                  </div>
                </>
              )}

              {activeTab === 'certification' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Certification Title *</label>
                    <input
                      type="text"
                      required
                      value={certForm.title}
                      onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                      placeholder="e.g. Google UX Design Certificate"
                      className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Issuer / Provider *</label>
                      <input
                        type="text"
                        required
                        value={certForm.issuer}
                        onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                        placeholder="e.g. Adobe, Coursera, Skillshare"
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground">Year Obtained *</label>
                      <input
                        type="text"
                        required
                        value={certForm.year}
                        onChange={(e) => setCertForm({ ...certForm, year: e.target.value })}
                        placeholder="e.g. 2021"
                        className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'skill' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Category Name *</label>
                    <input
                      type="text"
                      required
                      value={skillForm.category}
                      onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                      placeholder="e.g. Branding, Packaging, UI/UX"
                      className="w-full h-10 px-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Skills / Items (one per line) *</label>
                    <textarea
                      required
                      value={skillForm.itemsText}
                      onChange={(e) => setSkillForm({ ...skillForm, itemsText: e.target.value })}
                      placeholder="e.g. Logo Design&#10;Brand Strategy&#10;Brand Guidelines"
                      rows={6}
                      className="w-full p-3 rounded-btn border border-border bg-card text-foreground focus:outline-none focus:border-accent text-sm font-mono"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 border-t border-border pt-4 mt-6">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setModalOpen(false)}
                className="px-4 h-10 rounded-btn border border-border text-foreground hover:bg-secondary text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 h-10 rounded-btn bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-semibold transition-colors flex items-center justify-center gap-2 min-w-[90px]"
              >
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Item"
        description="Are you sure you want to delete this experience item? This action is permanent and cannot be undone."
        confirmText="Delete Item"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
