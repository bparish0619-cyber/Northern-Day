// Persisted StudyFlow domain store: subjects, exams & topics, focus sessions & active timer recovery,
// habits, brain-dump inbox, rest/exception day markers, and local AI chat history.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActiveFocusState,
  AiChatMessage,
  BrainDumpItem,
  Exam,
  ExamTopic,
  FocusSession,
  Habit,
  StudyDayMarker,
  Subject,
  addDaysISO,
  makeId,
  todayISO,
} from '../types';
import { SUBJECT_SWATCHES } from '../../theme/tokens';

interface StudyState {
  subjects: Subject[];
  exams: Exam[];
  examTopics: ExamTopic[];
  focusSessions: FocusSession[];
  activeFocus: ActiveFocusState | null;
  habits: Habit[];
  habitLogs: Record<string, string[]>; // date ISO -> habitId[]
  brainDump: BrainDumpItem[];
  studyDayMarkers: StudyDayMarker[];
  aiMessages: AiChatMessage[];

  // Subjects
  addSubject: (p: { name: string; code?: string; color?: string; instructor?: string; semester?: string; description?: string }) => Subject;
  updateSubject: (id: string, patch: Partial<Subject>) => void;
  removeSubject: (id: string) => void;

  // Exams & topics
  addExam: (p: { title: string; subjectId: string | null; startsAt: string; difficulty?: number; importance?: number; preparationMinutes?: number; notes?: string }) => Exam;
  removeExam: (id: string) => void;
  addExamTopic: (p: { examId: string; title: string; estimateMinutes?: number; difficulty?: number; importance?: number }) => ExamTopic;
  toggleExamTopic: (id: string) => void;
  removeExamTopic: (id: string) => void;

  // Focus sessions & recovery
  setActiveFocus: (state: ActiveFocusState | null) => void;
  recordFocusSession: (session: Omit<FocusSession, 'id'> & { id?: string }) => FocusSession;

  // Habits
  addHabit: (title: string, targetPerWeek?: number) => Habit;
  toggleHabitForDate: (habitId: string, date?: string) => void;
  removeHabit: (id: string) => void;

  // Brain dump inbox
  addBrainDump: (content: string) => BrainDumpItem;
  updateBrainDumpState: (id: string, state: BrainDumpItem['state'], createdTaskId?: string | null) => void;
  removeBrainDump: (id: string) => void;

  // Rest & exception markers
  setDayMarker: (date: string, dayType: 'rest' | 'exception', note?: string) => void;
  clearDayMarker: (date: string) => void;

  // AI chat history
  addAiMessage: (msg: Omit<AiChatMessage, 'id' | 'createdAt'>) => AiChatMessage;
  clearAiMessages: () => void;

  // Demo helpers
  loadStudyDemoData: () => void;
  clearStudyDemoData: () => void;
}

export const useStudy = create<StudyState>()(
  persist(
    (set, get) => ({
      subjects: [],
      exams: [],
      examTopics: [],
      focusSessions: [],
      activeFocus: null,
      habits: [],
      habitLogs: {},
      brainDump: [],
      studyDayMarkers: [],
      aiMessages: [],

      addSubject: (p) => {
        const idx = get().subjects.length;
        const subject: Subject = {
          id: makeId('subj'),
          name: p.name.trim(),
          code: (p.code ?? '').trim(),
          color: p.color ?? SUBJECT_SWATCHES[idx % SUBJECT_SWATCHES.length],
          instructor: (p.instructor ?? '').trim(),
          semester: (p.semester ?? '').trim(),
          description: (p.description ?? '').trim(),
          archived: false,
        };
        set((s) => ({ subjects: [...s.subjects, subject] }));
        return subject;
      },
      updateSubject: (id, patch) =>
        set((s) => ({ subjects: s.subjects.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeSubject: (id) =>
        set((s) => ({
          subjects: s.subjects.filter((x) => x.id !== id),
          exams: s.exams.map((e) => (e.subjectId === id ? { ...e, subjectId: null } : e)),
        })),

      addExam: (p) => {
        const exam: Exam = {
          id: makeId('exam'),
          title: p.title.trim(),
          subjectId: p.subjectId,
          startsAt: p.startsAt,
          difficulty: p.difficulty ?? 3,
          importance: p.importance ?? 4,
          preparationMinutes: p.preparationMinutes ?? 120,
          notes: (p.notes ?? '').trim(),
        };
        set((s) => ({ exams: [...s.exams, exam] }));
        return exam;
      },
      removeExam: (id) =>
        set((s) => ({
          exams: s.exams.filter((x) => x.id !== id),
          examTopics: s.examTopics.filter((t) => t.examId !== id),
        })),
      addExamTopic: (p) => {
        const topic: ExamTopic = {
          id: makeId('topic'),
          examId: p.examId,
          title: p.title.trim(),
          estimateMinutes: p.estimateMinutes ?? 30,
          difficulty: p.difficulty ?? 3,
          importance: p.importance ?? 3,
          completed: false,
          notes: '',
        };
        set((s) => ({ examTopics: [...s.examTopics, topic] }));
        return topic;
      },
      toggleExamTopic: (id) =>
        set((s) => ({
          examTopics: s.examTopics.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),
      removeExamTopic: (id) =>
        set((s) => ({ examTopics: s.examTopics.filter((t) => t.id !== id) })),

      setActiveFocus: (activeFocus) => set({ activeFocus }),
      recordFocusSession: (input) => {
        const id = input.id ?? makeId('fs');
        const exists = get().focusSessions.find((s) => s.id === id);
        if (exists) return exists;
        const session: FocusSession = { ...input, id };
        set((s) => ({ focusSessions: [session, ...s.focusSessions].slice(0, 500) }));
        return session;
      },

      addHabit: (title, targetPerWeek = 5) => {
        const habit: Habit = {
          id: makeId('hab'),
          title: title.trim(),
          targetPerWeek,
          active: true,
          createdAt: Date.now(),
        };
        set((s) => ({ habits: [...s.habits, habit] }));
        return habit;
      },
      toggleHabitForDate: (habitId, date = todayISO()) =>
        set((s) => {
          const cur = s.habitLogs[date] ?? [];
          const next = cur.includes(habitId) ? cur.filter((x) => x !== habitId) : [...cur, habitId];
          return { habitLogs: { ...s.habitLogs, [date]: next } };
        }),
      removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      addBrainDump: (content) => {
        const now = new Date().toISOString();
        const item: BrainDumpItem = {
          id: makeId('bd'),
          content: content.trim(),
          state: 'open',
          createdTaskId: null,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ brainDump: [item, ...s.brainDump] }));
        return item;
      },
      updateBrainDumpState: (id, state, createdTaskId = null) =>
        set((s) => ({
          brainDump: s.brainDump.map((b) =>
            b.id === id ? { ...b, state, createdTaskId: createdTaskId ?? b.createdTaskId, updatedAt: new Date().toISOString() } : b
          ),
        })),
      removeBrainDump: (id) => set((s) => ({ brainDump: s.brainDump.filter((b) => b.id !== id) })),

      setDayMarker: (date, dayType, note = '') =>
        set((s) => {
          const rest = s.studyDayMarkers.filter((m) => m.date !== date);
          return {
            studyDayMarkers: [
              ...rest,
              { date, dayType, note: note.trim(), updatedAt: new Date().toISOString() },
            ],
          };
        }),
      clearDayMarker: (date) =>
        set((s) => ({ studyDayMarkers: s.studyDayMarkers.filter((m) => m.date !== date) })),

      addAiMessage: (msg) => {
        const entry: AiChatMessage = { ...msg, id: makeId('msg'), createdAt: Date.now() };
        set((s) => ({ aiMessages: [...s.aiMessages, entry].slice(-120) }));
        return entry;
      },
      clearAiMessages: () => set({ aiMessages: [] }),

      loadStudyDemoData: () => {
        const s = get();
        const today = todayISO();
        const s1: Subject = {
          id: makeId('demo-subj'),
          name: 'Product Strategy',
          code: 'DES 204',
          color: '#5E7F5B',
          instructor: '',
          semester: 'Spring',
          description: '',
          archived: false,
          isDemo: true,
        };
        const s2: Subject = {
          id: makeId('demo-subj'),
          name: 'Data Structures',
          code: 'CS 310',
          color: '#4F6F92',
          instructor: '',
          semester: 'Spring',
          description: '',
          archived: false,
          isDemo: true,
        };
        const exam: Exam = {
          id: makeId('demo-exam'),
          subjectId: s2.id,
          title: 'Midterm Review',
          startsAt: `${addDaysISO(today, 9)}T10:00`,
          difficulty: 4,
          importance: 5,
          preparationMinutes: 180,
          notes: 'Trees, graphs, and shortest-path algorithms.',
          isDemo: true,
        };
        const topics: ExamTopic[] = [
          { id: makeId('demo-top'), examId: exam.id, title: 'Balanced trees & AVL rotations', estimateMinutes: 45, difficulty: 4, importance: 5, completed: true, notes: '' },
          { id: makeId('demo-top'), examId: exam.id, title: 'Graph traversal (BFS/DFS)', estimateMinutes: 40, difficulty: 3, importance: 5, completed: false, notes: '' },
          { id: makeId('demo-top'), examId: exam.id, title: 'Dijkstra & priority queues', estimateMinutes: 45, difficulty: 4, importance: 4, completed: false, notes: '' },
        ];
        const sessions: FocusSession[] = Array.from({ length: 6 }, (_, idx) => {
          const day = addDaysISO(today, -(idx % 5));
          const dt = new Date(`${day}T${idx % 2 === 0 ? '09:30' : '15:00'}:00`);
          return {
            id: makeId('demo-fs'),
            taskId: null,
            subjectId: idx % 2 === 0 ? s1.id : s2.id,
            subjectName: idx % 2 === 0 ? s1.name : s2.name,
            mode: idx % 3 === 0 ? 'deep' : 'pomodoro',
            targetMinutes: idx % 3 === 0 ? 60 : 25,
            startedAt: dt.toISOString(),
            endedAt: new Date(dt.getTime() + (idx % 3 === 0 ? 3300 : 1500) * 1000).toISOString(),
            elapsedSeconds: idx % 3 === 0 ? 3300 : 1500,
            status: 'completed',
            notes: '',
            isDemo: true,
          };
        });
        const habit: Habit = {
          id: makeId('demo-hab'),
          title: '20 min quiet reading',
          targetPerWeek: 5,
          active: true,
          createdAt: Date.now(),
          isDemo: true,
        };
        const dump: BrainDumpItem = {
          id: makeId('demo-bd'),
          content: 'Ask advisor about summer seminar tomorrow at 2pm',
          state: 'open',
          createdTaskId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isDemo: true,
        };
        set({
          subjects: [...s.subjects.filter((x) => !x.isDemo), s1, s2],
          exams: [...s.exams.filter((x) => !x.isDemo), exam],
          examTopics: [...s.examTopics.filter((x) => !x.id.startsWith('demo-')), ...topics],
          focusSessions: [...s.focusSessions.filter((x) => !x.isDemo), ...sessions],
          habits: [...s.habits.filter((x) => !x.isDemo), habit],
          brainDump: [...s.brainDump.filter((x) => !x.isDemo), dump],
          habitLogs: {
            ...s.habitLogs,
            [addDaysISO(today, -1)]: [...(s.habitLogs[addDaysISO(today, -1)] ?? []), habit.id],
          },
        });
      },

      clearStudyDemoData: () =>
        set((s) => ({
          subjects: s.subjects.filter((x) => !x.isDemo),
          exams: s.exams.filter((x) => !x.isDemo),
          examTopics: s.examTopics.filter((x) => !x.id.startsWith('demo-')),
          focusSessions: s.focusSessions.filter((x) => !x.isDemo),
          habits: s.habits.filter((x) => !x.isDemo),
          brainDump: s.brainDump.filter((x) => !x.isDemo),
        })),
    }),
    {
      name: 'northernday-study',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        subjects: s.subjects,
        exams: s.exams,
        examTopics: s.examTopics,
        focusSessions: s.focusSessions,
        activeFocus: s.activeFocus,
        habits: s.habits,
        habitLogs: s.habitLogs,
        brainDump: s.brainDump,
        studyDayMarkers: s.studyDayMarkers,
        aiMessages: s.aiMessages,
      }),
    }
  )
);
