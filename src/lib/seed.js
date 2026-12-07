import { addDays, mondayIndex, toISODate, todayISO } from './date';
import { uid } from './utils';

/**
 * Demo data used on first launch (or after a reset). All dates are relative to
 * today so the dashboard always feels alive. Everything is stored locally.
 */
export function seedState() {
  const now = new Date();
  const iso = (offset) => toISODate(addDays(now, offset));
  const today = todayISO();
  const todayIdx = mondayIndex(now);
  const dayDate = (dayIdx) => toISODate(addDays(now, dayIdx - todayIdx));

  const makeTask = ({
    title,
    subject,
    priority = 'medium',
    dueOffset = 0,
    minutes = 45,
    notes = '',
    completed = false,
    completedOffset = 0,
  }) => ({
    id: uid(),
    title,
    subject,
    priority,
    dueDate: iso(dueOffset),
    estimatedMinutes: minutes,
    notes,
    completed,
    completedAt: completed ? iso(completedOffset) : null,
    createdAt: Date.now() - Math.abs(dueOffset + 3) * 86400000,
  });

  const tasks = [
    makeTask({
      title: 'Integration by parts — practice set',
      subject: 'Mathematics',
      priority: 'high',
      dueOffset: 0,
      minutes: 60,
      notes: 'Problems 12–24. Focus on choosing u and dv quickly.',
    }),
    makeTask({
      title: "Newton's laws — revise class notes",
      subject: 'Physics',
      priority: 'medium',
      dueOffset: 1,
      minutes: 45,
      notes: 'Summarise the three laws in your own words.',
    }),
    makeTask({
      title: 'Build a binary search tree in Python',
      subject: 'Computer Science',
      priority: 'high',
      dueOffset: 2,
      minutes: 90,
      notes: 'Insert, search and in-order traversal. Add unit tests.',
    }),
    makeTask({
      title: 'The Great Gatsby — chapter 4 annotations',
      subject: 'English',
      priority: 'low',
      dueOffset: 3,
      minutes: 30,
    }),
    makeTask({
      title: 'Organic mechanisms drill — nucleophiles',
      subject: 'Chemistry',
      priority: 'high',
      dueOffset: -1,
      minutes: 50,
      notes: 'Redo the mechanisms that went wrong in the last quiz.',
    }),
    makeTask({
      title: 'Kinematics numericals — set B',
      subject: 'Physics',
      priority: 'high',
      dueOffset: 0,
      minutes: 50,
    }),
    makeTask({
      title: 'Periodic trends — quiz preparation',
      subject: 'Chemistry',
      priority: 'medium',
      dueOffset: 4,
      minutes: 40,
    }),
    makeTask({
      title: 'Linear algebra problem sheet',
      subject: 'Mathematics',
      priority: 'medium',
      dueOffset: -1,
      minutes: 40,
      completed: true,
      completedOffset: 0,
    }),
    makeTask({
      title: 'Essay outline — technology and attention',
      subject: 'English',
      priority: 'medium',
      dueOffset: -2,
      minutes: 35,
      completed: true,
      completedOffset: -1,
    }),
    makeTask({
      title: 'Big-O notation cheat sheet',
      subject: 'Computer Science',
      priority: 'low',
      dueOffset: -1,
      minutes: 25,
      completed: true,
      completedOffset: -2,
    }),
    makeTask({
      title: 'Cell division — labelled diagrams',
      subject: 'Biology',
      priority: 'medium',
      dueOffset: -3,
      minutes: 30,
      completed: true,
      completedOffset: -3,
    }),
    makeTask({
      title: 'Read: opportunity cost case study',
      subject: 'Economics',
      priority: 'low',
      dueOffset: 5,
      minutes: 30,
    }),
  ];

  const logs = [];
  tasks
    .filter((task) => task.completed)
    .forEach((task) => {
      logs.push({
        id: uid(),
        taskId: task.id,
        subject: task.subject,
        minutes: task.estimatedMinutes,
        date: task.completedAt,
        at: Date.now(),
      });
    });

  // A few extra historical focus sessions to make the analytics feel real.
  const extraLogs = [
    { offset: -1, subject: 'Mathematics', minutes: 35 },
    { offset: -2, subject: 'Physics', minutes: 45 },
    { offset: -3, subject: 'Computer Science', minutes: 50 },
    { offset: -4, subject: 'Mathematics', minutes: 40 },
    { offset: -4, subject: 'Chemistry', minutes: 30 },
    { offset: -5, subject: 'English', minutes: 30 },
    { offset: -6, subject: 'Computer Science', minutes: 45 },
    { offset: -8, subject: 'Mathematics', minutes: 40 },
    { offset: -10, subject: 'Physics', minutes: 50 },
    { offset: -11, subject: 'Chemistry', minutes: 35 },
    { offset: -13, subject: 'Computer Science', minutes: 60 },
    { offset: -15, subject: 'English', minutes: 30 },
    { offset: -16, subject: 'Biology', minutes: 25 },
    { offset: -18, subject: 'Mathematics', minutes: 45 },
    { offset: -20, subject: 'Computer Science', minutes: 40 },
    { offset: -22, subject: 'Economics', minutes: 30 },
    { offset: -24, subject: 'Physics', minutes: 35 },
    { offset: -26, subject: 'Mathematics', minutes: 30 },
    { offset: -29, subject: 'Physics', minutes: 40 },
    { offset: -31, subject: 'Mathematics', minutes: 35 },
    { offset: -33, subject: 'English', minutes: 25 },
    { offset: -35, subject: 'Computer Science', minutes: 45 },
    { offset: -37, subject: 'Chemistry', minutes: 30 },
    { offset: -39, subject: 'Biology', minutes: 20 },
    { offset: -41, subject: 'Economics', minutes: 25 },
  ];
  extraLogs.forEach(({ offset, subject, minutes }) => {
    logs.push({
      id: uid(),
      taskId: null,
      subject,
      minutes,
      date: iso(offset),
      at: Date.now() + offset * 1000,
    });
  });

  const block = (day, start, end, title, subject, type = 'focus', isTask = false) => ({
    id: uid(),
    day,
    start,
    end,
    title,
    subject,
    type,
    taskId: isTask ? tasks.find((task) => task.title === title)?.id ?? null : null,
    generated: false,
  });

  const blocks = [
    block(0, '08:30', '10:00', 'Integration by parts — practice set', 'Mathematics', 'focus', true),
    block(0, '11:00', '12:00', 'English reading block', 'English', 'revision'),
    block(0, '16:00', '17:00', 'Physics numericals', 'Physics', 'focus'),
    block(0, '17:15', '17:45', 'Walk & reset', 'General Studies', 'break'),

    block(1, '09:00', '10:30', 'Organic mechanisms drill', 'Chemistry', 'focus'),
    block(1, '11:00', '12:00', 'Physics tutorial', 'Physics', 'class'),
    block(1, '15:30', '17:00', 'Binary search tree build', 'Computer Science', 'focus'),
    block(1, '17:00', '17:30', 'Flashcards', 'Chemistry', 'revision'),

    block(2, '09:30', '11:00', 'Mathematics problem set', 'Mathematics', 'focus'),
    block(2, '12:00', '13:00', 'Economics case study', 'Economics', 'focus'),
    block(2, '16:30', '17:30', 'CS revision — data structures', 'Computer Science', 'revision'),

    block(3, '08:30', '09:30', 'Biology diagrams', 'Biology', 'focus'),
    block(3, '10:00', '11:30', 'Essay writing workshop', 'English', 'class'),
    block(3, '16:00', '17:30', 'Kinematics numericals', 'Physics', 'focus'),

    block(4, '09:00', '10:30', 'Integration practice', 'Mathematics', 'focus'),
    block(4, '11:00', '12:00', 'Periodic trends quiz prep', 'Chemistry', 'revision'),
    block(4, '15:00', '16:00', 'CS project work', 'Computer Science', 'focus'),

    block(5, '10:00', '11:30', 'Weekly review + plan', 'General Studies', 'revision'),
    block(5, '12:00', '13:00', 'English reading', 'English', 'focus'),

    block(6, '11:00', '12:00', 'Flashcards & light revision', 'Biology', 'revision'),
  ];

  // Ensure the timetable feels complete around the current day of the week.
  if (!blocks.some((entry) => entry.day === todayIdx)) {
    blocks.push(block(todayIdx, '16:00', '17:00', 'Smart review session', 'General Studies', 'revision'));
  }

  return {
    tasks,
    logs,
    blocks,
    meta: { createdAt: Date.now(), seededFor: today, seededDay: dayDate(todayIdx) },
  };
}
