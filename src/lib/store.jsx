import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { seedState } from './seed';
import { todayISO } from './date';
import { uid } from './utils';

export const STORAGE_KEY = 'studyflow.ai.planner.v1';

const StudyContext = createContext(null);

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Array.isArray(raw.tasks) || !Array.isArray(raw.blocks) || !Array.isArray(raw.logs)) {
    return null;
  }
  return {
    tasks: raw.tasks,
    blocks: raw.blocks,
    logs: raw.logs,
    meta: raw.meta && typeof raw.meta === 'object' ? raw.meta : {},
  };
}

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = normalizeState(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch (error) {
    console.warn('StudyFlow: could not read saved data, starting fresh.', error);
  }
  return seedState();
}

function syncTaskLog(state, task) {
  const existing = state.logs.filter((log) => log.taskId === task.id);
  if (!task.completed) {
    return state.logs.filter((log) => log.taskId !== task.id);
  }
  if (existing.length) {
    return state.logs.map((log) =>
      log.taskId === task.id
        ? { ...log, subject: task.subject, minutes: task.estimatedMinutes }
        : log
    );
  }
  return [
    ...state.logs,
    {
      id: uid(),
      taskId: task.id,
      subject: task.subject,
      minutes: task.estimatedMinutes,
      date: task.completedAt ? task.completedAt.slice(0, 10) : todayISO(),
      at: Date.now(),
    },
  ];
}

export function reducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK': {
      const task = {
        id: uid(),
        completed: false,
        completedAt: null,
        createdAt: Date.now(),
        notes: '',
        priority: 'medium',
        estimatedMinutes: 45,
        ...action.task,
      };
      return { ...state, tasks: [task, ...state.tasks] };
    }

    case 'UPDATE_TASK': {
      let updatedTask = null;
      const tasks = state.tasks.map((task) => {
        if (task.id !== action.id) return task;
        updatedTask = { ...task, ...action.updates };
        return updatedTask;
      });
      if (!updatedTask) return state;
      const logs = updatedTask.completed ? syncTaskLog(state, updatedTask) : state.logs;
      return { ...state, tasks, logs };
    }

    case 'DELETE_TASK': {
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.id),
        logs: state.logs.filter((log) => log.taskId !== action.id),
        blocks: state.blocks.map((block) =>
          block.taskId === action.id ? { ...block, taskId: null } : block
        ),
      };
    }

    case 'TOGGLE_TASK': {
      let updatedTask = null;
      const tasks = state.tasks.map((task) => {
        if (task.id !== action.id) return task;
        const completed = !task.completed;
        updatedTask = {
          ...task,
          completed,
          completedAt: completed ? todayISO() : null,
        };
        return updatedTask;
      });
      if (!updatedTask) return state;
      return { ...state, tasks, logs: syncTaskLog(state, updatedTask) };
    }

    case 'ADD_BLOCK': {
      return {
        ...state,
        blocks: [
          ...state.blocks,
          {
            id: uid(),
            generated: false,
            type: 'focus',
            ...action.block,
          },
        ],
      };
    }

    case 'UPDATE_BLOCK': {
      return {
        ...state,
        blocks: state.blocks.map((block) =>
          block.id === action.id ? { ...block, ...action.updates, generated: false } : block
        ),
      };
    }

    case 'DELETE_BLOCK': {
      return { ...state, blocks: state.blocks.filter((block) => block.id !== action.id) };
    }

    case 'REPLACE_GENERATED': {
      return {
        ...state,
        blocks: [...state.blocks.filter((block) => !block.generated), ...action.blocks],
      };
    }

    case 'RESET_STATE': {
      return normalizeState(action.state) || seedState();
    }

    default:
      return state;
  }
}

export function StudyProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('StudyFlow: could not save data to localStorage.', error);
    }
  }, [state]);

  const actions = useMemo(
    () => ({
      addTask: (task) => dispatch({ type: 'ADD_TASK', task }),
      updateTask: (id, updates) => dispatch({ type: 'UPDATE_TASK', id, updates }),
      deleteTask: (id) => dispatch({ type: 'DELETE_TASK', id }),
      toggleTask: (id) => dispatch({ type: 'TOGGLE_TASK', id }),
      addBlock: (block) => dispatch({ type: 'ADD_BLOCK', block }),
      updateBlock: (id, updates) => dispatch({ type: 'UPDATE_BLOCK', id, updates }),
      deleteBlock: (id) => dispatch({ type: 'DELETE_BLOCK', id }),
      replaceGenerated: (blocks) => dispatch({ type: 'REPLACE_GENERATED', blocks }),
      resetState: (nextState) => dispatch({ type: 'RESET_STATE', state: nextState }),
    }),
    []
  );

  const value = useMemo(
    () => ({ state, dispatch, ...actions }),
    [state, actions]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) throw new Error('useStudy must be used inside <StudyProvider>.');
  return context;
}
