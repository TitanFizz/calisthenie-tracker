import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  CalendarDays,
  Dumbbell,
  Medal,
  MessageSquareText,
  Plus,
  TrendingUp,
} from 'lucide-react';
import './styles.css';
import { exercises } from './modules/exercises.js';
import { usePerformances } from './modules/usePerformances.js';
import { formatDate, todayIso } from './modules/date.js';
import { getPersonalRecords, getProgression, getRecentSessions } from './modules/stats.js';

function App() {
  const { performances, addPerformance } = usePerformances();
  const [selectedExercise, setSelectedExercise] = useState(exercises[0].id);
  const [form, setForm] = useState({
    date: todayIso(),
    value: '',
    unit: exercises[0].defaultUnit,
    comment: '',
  });

  const records = useMemo(() => getPersonalRecords(performances), [performances]);
  const sessions = useMemo(() => getRecentSessions(performances), [performances]);
  const selected = exercises.find((exercise) => exercise.id === selectedExercise);
  const progression = useMemo(
    () => getProgression(performances, selectedExercise),
    [performances, selectedExercise],
  );

  function selectExercise(id) {
    const exercise = exercises.find((item) => item.id === id);
    setSelectedExercise(id);
    setForm((current) => ({ ...current, unit: exercise.defaultUnit }));
  }

  function submitPerformance(event) {
    event.preventDefault();
    const value = Number(form.value);
    if (!Number.isFinite(value) || value <= 0) return;

    addPerformance({
      exerciseId: selectedExercise,
      date: form.date,
      value,
      unit: form.unit.trim() || selected.defaultUnit,
      comment: form.comment.trim(),
    });

    setForm((current) => ({ ...current, value: '', comment: '' }));
  }

  return (
    <main className="min-h-screen bg-[#06080f] text-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <Header totalEntries={performances.length} bestCount={records.length} />

        <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <ExercisePanel
            selectedExercise={selectedExercise}
            records={records}
            onSelect={selectExercise}
          />
          <EntryForm
            selected={selected}
            form={form}
            setForm={setForm}
            onSubmit={submitPerformance}
          />
        </section>

        <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <RecordsDashboard records={records} />
          <ProgressChart exercise={selected} progression={progression} />
        </section>

        <SessionHistory sessions={sessions} />
      </div>
    </main>
  );
}

function Header({ totalEntries, bestCount }) {
  return (
    <header className="overflow-hidden rounded-lg border border-white/10 bg-slate-950/70 shadow-glow">
      <div className="grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1 text-sm font-medium text-teal-200">
            <Activity className="h-4 w-4" />
            Suivi calisthénie
          </div>
          <h1 className="max-w-3xl text-3xl font-black tracking-normal text-white sm:text-4xl">
            Records, sessions et progression au même endroit.
          </h1>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:min-w-72">
          <Metric label="Performances" value={totalEntries} />
          <Metric label="Records" value={bestCount} />
        </div>
      </div>
    </header>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs font-semibold uppercase tracking-normal text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-black text-white">{value}</p>
    </div>
  );
}

function ExercisePanel({ selectedExercise, records, onSelect }) {
  return (
    <section className="rounded-lg border border-white/10 bg-slate-950/75 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Exercices</h2>
        <Dumbbell className="h-5 w-5 text-teal-300" />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {exercises.map((exercise) => {
          const record = records.find((item) => item.exerciseId === exercise.id);
          const active = exercise.id === selectedExercise;
          return (
            <button
              className={`group flex min-h-20 items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${
                active
                  ? 'border-teal-300/60 bg-teal-300/12'
                  : 'border-white/10 bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.06]'
              }`}
              key={exercise.id}
              onClick={() => onSelect(exercise.id)}
              type="button"
            >
              <span>
                <span className="block text-sm font-bold text-white">{exercise.name}</span>
                <span className="mt-1 block text-xs text-slate-400">{exercise.type}</span>
              </span>
              <span className="rounded-md bg-slate-900 px-2 py-1 text-xs font-bold text-teal-200">
                {record ? `${record.value} ${record.unit}` : exercise.defaultUnit}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function EntryForm({ selected, form, setForm, onSubmit }) {
  return (
    <section className="rounded-lg border border-white/10 bg-slate-950/75 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Ajouter une performance</h2>
          <p className="text-sm text-slate-400">{selected.name}</p>
        </div>
        <Plus className="h-5 w-5 text-lime-300" />
      </div>

      <form className="grid gap-3" onSubmit={onSubmit}>
        <label className="field">
          <span>Date</span>
          <input
            type="date"
            value={form.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
            required
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-[1fr_0.8fr]">
          <label className="field">
            <span>Valeur</span>
            <input
              inputMode="decimal"
              min="0"
              step="0.01"
              type="number"
              value={form.value}
              onChange={(event) => setForm({ ...form, value: event.target.value })}
              placeholder={selected.unitHint}
              required
            />
          </label>
          <label className="field">
            <span>Unité</span>
            <input
              value={form.unit}
              onChange={(event) => setForm({ ...form, unit: event.target.value })}
              placeholder="reps, s, min"
              required
            />
          </label>
        </div>
        <label className="field">
          <span>Commentaire</span>
          <textarea
            rows="3"
            value={form.comment}
            onChange={(event) => setForm({ ...form, comment: event.target.value })}
            placeholder="Forme, ressenti, variante, temps de repos..."
          />
        </label>
        <button className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-lime-300 px-5 text-sm font-black text-slate-950 transition hover:bg-lime-200" type="submit">
          <Plus className="h-4 w-4" />
          Enregistrer
        </button>
      </form>
    </section>
  );
}

function RecordsDashboard({ records }) {
  return (
    <section className="rounded-lg border border-white/10 bg-slate-950/75 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Records personnels</h2>
        <Medal className="h-5 w-5 text-amber-300" />
      </div>
      <div className="grid gap-2">
        {exercises.map((exercise) => {
          const record = records.find((item) => item.exerciseId === exercise.id);
          return (
            <div className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2" key={exercise.id}>
              <div>
                <p className="text-sm font-bold text-white">{exercise.name}</p>
                <p className="text-xs text-slate-400">{record ? formatDate(record.date) : 'Aucune donnée'}</p>
              </div>
              <p className="shrink-0 text-right text-lg font-black text-lime-200">
                {record ? `${record.value} ${record.unit}` : '-'}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ProgressChart({ exercise, progression }) {
  const max = Math.max(...progression.map((item) => item.value), 1);
  const points = progression.map((item, index) => {
    const x = progression.length === 1 ? 50 : (index / (progression.length - 1)) * 100;
    const y = 92 - (item.value / max) * 78;
    return `${x},${y}`;
  });

  return (
    <section className="rounded-lg border border-white/10 bg-slate-950/75 p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Progression</h2>
          <p className="text-sm text-slate-400">{exercise.name}</p>
        </div>
        <TrendingUp className="h-5 w-5 text-teal-300" />
      </div>
      <div className="h-72 rounded-lg border border-white/10 bg-[#080c16] p-3">
        {progression.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-slate-400">
            Ajoute une première performance pour voir la courbe.
          </div>
        ) : (
          <svg className="h-full w-full" role="img" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineGradient" x1="0" x2="1">
                <stop offset="0%" stopColor="#2dd4bf" />
                <stop offset="100%" stopColor="#bef264" />
              </linearGradient>
            </defs>
            {[20, 40, 60, 80].map((y) => (
              <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="0.4" />
            ))}
            <polyline points={points.join(' ')} fill="none" stroke="url(#lineGradient)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.8" vectorEffect="non-scaling-stroke" />
            {progression.map((item, index) => {
              const [x, y] = points[index].split(',').map(Number);
              return <circle key={item.id} cx={x} cy={y} r="1.4" fill="#d9f99d" vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
        )}
      </div>
      {progression.length > 0 && (
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span>{formatDate(progression[0].date)}</span>
          <span>{progression.length} points</span>
          <span>{formatDate(progression[progression.length - 1].date)}</span>
        </div>
      )}
    </section>
  );
}

function SessionHistory({ sessions }) {
  return (
    <section className="rounded-lg border border-white/10 bg-slate-950/75 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Historique des sessions</h2>
        <CalendarDays className="h-5 w-5 text-teal-300" />
      </div>
      <div className="grid gap-3">
        {sessions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
            Les performances enregistrées apparaîtront ici par date.
          </div>
        ) : (
          sessions.map((session) => (
            <article className="rounded-lg border border-white/10 bg-white/[0.035] p-3" key={session.date}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-bold text-white">{formatDate(session.date)}</h3>
                <span className="rounded-md bg-slate-900 px-2 py-1 text-xs font-bold text-slate-300">
                  {session.items.length} entrée{session.items.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {session.items.map((item) => (
                  <div className="rounded-md bg-slate-900/70 p-3" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold text-white">{item.exerciseName}</p>
                      <p className="shrink-0 text-sm font-black text-lime-200">{item.value} {item.unit}</p>
                    </div>
                    {item.comment && (
                      <p className="mt-2 flex gap-2 text-xs leading-5 text-slate-400">
                        <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {item.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<App />);
