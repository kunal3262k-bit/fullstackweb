'use client';

import { useEffect, useState } from 'react';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import { Authenticator } from '@aws-amplify/ui-react';
import type { Schema } from '@/amplify/data/resource';
import type { AmplifyOutputs } from '@/lib/get-amplify-outputs';

type Task = Schema['Task']['type'];
type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

let configured = false;

function ensureAmplifyConfigured(outputs: AmplifyOutputs | null) {
  if (!configured && outputs) {
    Amplify.configure(outputs, { ssr: true });
    configured = true;
  }
}

function AuthenticatedWorkspace({
  userEmail,
  signOut,
}: {
  userEmail?: string;
  signOut?: () => void;
}) {
  const [client] = useState(() => generateClient<Schema>());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sub = client.models.Task.observeQuery().subscribe({
      next: ({ items }) => {
        setTasks([...items]);
        setLoading(false);
      },
      error: (err) => {
        setError(err instanceof Error ? err.message : 'Failed to load tasks');
        setLoading(false);
      },
    });
    return () => sub.unsubscribe();
  }, [client]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const { errors } = await client.models.Task.create({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        done: false,
      });
      if (errors?.length) {
        setError(errors.map((x) => x.message).join(', '));
      } else {
        setTitle('');
        setDescription('');
        setPriority('MEDIUM');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setSaving(false);
    }
  }

  async function toggleDone(task: Task) {
    setError(null);
    const { errors } = await client.models.Task.update({
      id: task.id,
      done: !task.done,
    });
    if (errors?.length) {
      setError(errors.map((x) => x.message).join(', '));
    }
  }

  async function removeTask(id: string) {
    setError(null);
    const { errors } = await client.models.Task.delete({ id });
    if (errors?.length) {
      setError(errors.map((x) => x.message).join(', '));
    }
  }

  return (
    <main className="container">
      <header className="header">
        <div>
          <span className="badge">AWS Amplify Gen 2 • Fullstack</span>
          <h1 style={{ margin: '0.4rem 0 0.2rem', fontSize: '1.65rem' }}>
            Cloud Task Tracker
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Signed in as {userEmail ?? 'authenticated user'} • Cognito + AppSync + DynamoDB
          </p>
        </div>
        {signOut && (
          <button type="button" className="btn btn-ghost" onClick={signOut}>
            Sign out
          </button>
        )}
      </header>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>New Task</h2>
        <form onSubmit={handleCreate} className="form-grid">
          <input
            className="input"
            type="text"
            placeholder="Task title (e.g., Verify AWS $20 Amplify credit)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            className="textarea"
            rows={2}
            placeholder="Optional notes or details"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ flex: '1 1 160px' }}
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="LOW">Low Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="HIGH">High Priority</option>
            </select>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || !title.trim()}
            >
              {saving ? 'Saving...' : 'Add Task'}
            </button>
          </div>
        </form>
        {error && (
          <p style={{ color: '#fca5a5', marginBottom: 0, fontSize: '0.9rem' }}>
            {error}
          </p>
        )}
      </section>

      <section className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Your Tasks</h2>
          <span className="muted">{tasks.length} total</span>
        </div>

        {loading ? (
          <p className="muted">Syncing tasks from DynamoDB...</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No tasks yet. Create your first task above!</p>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task.id} className="task-item">
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <span
                      className={`priority-pill priority-${task.priority ?? 'MEDIUM'}`}
                    >
                      {task.priority ?? 'MEDIUM'}
                    </span>
                    <h3
                      className={`task-title ${task.done ? 'task-done' : ''}`}
                      style={{ margin: 0 }}
                    >
                      {task.title}
                    </h3>
                  </div>
                  {task.description && (
                    <p className="muted" style={{ margin: '0.25rem 0 0' }}>
                      {task.description}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => toggleDone(task)}
                  >
                    {task.done ? 'Undo' : 'Done'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => removeTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function TaskBoard({
  outputs,
}: {
  outputs: AmplifyOutputs | null;
}) {
  ensureAmplifyConfigured(outputs);

  if (!outputs) {
    return (
      <main className="container">
        <div className="card">
          <span className="badge">AWS Amplify Gen 2 Ready</span>
          <h1 style={{ marginTop: '0.75rem' }}>Cloud Task Tracker</h1>
          <p className="muted">
            <code>amplify_outputs.json</code> is not generated yet in this local
            workspace.
          </p>
          <p style={{ lineHeight: 1.6 }}>
            Push this repository to GitHub and connect it in the{' '}
            <strong>AWS Amplify Console</strong>. Amplify will automatically
            provision Amazon Cognito Auth + AWS AppSync + Amazon DynamoDB via{' '}
            <code>ampx pipeline-deploy</code> and generate{' '}
            <code>amplify_outputs.json</code> during the build.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div style={{ paddingTop: '2rem' }}>
      <Authenticator>
        {({ signOut, user }) => (
          <AuthenticatedWorkspace
            userEmail={user?.signInDetails?.loginId}
            signOut={signOut}
          />
        )}
      </Authenticator>
    </div>
  );
}
