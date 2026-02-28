import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onDocumentUpdated, onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();

// Interfaces
interface TaskData {
  title: string;
  description: string;
  status: "pending" | "in-progress" | "resolved";
  priority: "low" | "medium" | "high" | "critical";
  junctionId?: string;
  assignedTo?: string;
}

/**
 * 1. createTask
 * Creates a new task/incident report in the system.
 */
export const createTask = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in to create a task.");
  }

  const data = request.data as TaskData;
  
  if (!data.title || !data.description) {
    throw new HttpsError("invalid-argument", "Title and description are required.");
  }

  const taskRef = await db.collection("tasks").add({
    ...data,
    status: data.status || "pending",
    createdBy: request.auth.uid,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  
  return { id: taskRef.id, message: "Task created successfully" };
});

/**
 * 2. updateTask
 * Updates an existing task's details.
 */
export const updateTask = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in to update a task.");
  }

  const { id, ...updateData } = request.data;
  
  if (!id) {
    throw new HttpsError("invalid-argument", "Task ID is required.");
  }

  await db.collection("tasks").doc(id).update({
    ...updateData,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  
  return { success: true, message: "Task updated successfully" };
});

/**
 * 3. deleteTask
 * Removes a task from the system.
 */
export const deleteTask = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in to delete a task.");
  }

  const { id } = request.data;
  
  if (!id) {
    throw new HttpsError("invalid-argument", "Task ID is required.");
  }

  await db.collection("tasks").doc(id).delete();
  return { success: true, message: "Task deleted successfully" };
});

/**
 * 4. getAllTasks
 * Retrieves all tasks (typically for Global/City Admins).
 */
export const getAllTasks = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in.");
  }
  
  const snapshot = await db.collection("tasks").orderBy("createdAt", "desc").get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
});

/**
 * 5. getTaskById
 * Retrieves a specific task by its ID.
 */
export const getTaskById = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in.");
  }

  const { id } = request.data;
  
  if (!id) {
    throw new HttpsError("invalid-argument", "Task ID is required.");
  }

  const doc = await db.collection("tasks").doc(id).get();
  
  if (!doc.exists) {
    throw new HttpsError("not-found", "Task not found.");
  }
  
  return { id: doc.id, ...doc.data() };
});

/**
 * 6. assignTaskToUser
 * Assigns a specific task to a user (e.g., Traffic Police officer).
 */
export const assignTaskToUser = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in.");
  }

  const { taskId, userId } = request.data;
  
  if (!taskId || !userId) {
    throw new HttpsError("invalid-argument", "Task ID and User ID are required.");
  }

  await db.collection("tasks").doc(taskId).update({
    assignedTo: userId,
    status: "in-progress",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  
  return { success: true, message: "Task assigned successfully" };
});

/**
 * 7. getUserTasks
 * Retrieves tasks assigned to a specific user.
 */
export const getUserTasks = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "User must be logged in.");
  }

  // If userId is not provided, fetch tasks for the currently authenticated user
  const userId = request.data.userId || request.auth.uid;

  const snapshot = await db.collection("tasks")
    .where("assignedTo", "==", userId)
    .orderBy("createdAt", "desc")
    .get();
    
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
});

/**
 * 8. notifyTaskAssignment (Firestore Trigger)
 * Automatically triggers when a task document is updated.
 * Sends a notification if the 'assignedTo' field changes.
 */
export const notifyTaskAssignment = onDocumentUpdated("tasks/{taskId}", async (event) => {
  const newValue = event.data?.after.data();
  const previousValue = event.data?.before.data();

  if (!newValue || !previousValue) return;

  // Check if assignedTo field changed and exists
  if (newValue.assignedTo && newValue.assignedTo !== previousValue.assignedTo) {
    const notification = {
      userId: newValue.assignedTo,
      title: "New Task Assigned",
      message: `You have been assigned to incident: ${newValue.title}`,
      taskId: event.params.taskId,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await db.collection("notifications").add(notification);
    console.log(`Notification sent to user ${newValue.assignedTo} for task ${event.params.taskId}`);
  }
});

/**
 * 9. Real-time update trigger for Critical Tasks
 * Triggers when a new task is created to alert regional admins.
 */
export const onCriticalTaskCreated = onDocumentCreated("tasks/{taskId}", async (event) => {
  const newValue = event.data?.data();
  if (!newValue) return;

  if (newValue.priority === "critical") {
    await db.collection("system_alerts").add({
      type: "CRITICAL_INCIDENT",
      message: `Critical incident reported: ${newValue.title}`,
      junctionId: newValue.junctionId || "Unknown",
      taskId: event.params.taskId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log(`Critical alert generated for task ${event.params.taskId}`);
  }
});
