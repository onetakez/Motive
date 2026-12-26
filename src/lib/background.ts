import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { sync } from './store';

const TASK = 'motive.refresh';

TaskManager.defineTask(TASK, async () => {
  try {
    await sync(false); // extends the schedule and follows time zone changes
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

// The OS decides when (and whether) this actually runs.
export const registerBackground = () =>
  BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 60 }).catch(() => {});
