import type { Metadata } from 'next';
import { ProjectForm } from '../ProjectForm';

export const metadata: Metadata = { title: 'New Project' };

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">New Project</h1>
      <ProjectForm />
    </div>
  );
}
