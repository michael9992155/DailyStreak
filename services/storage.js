// storage/storage.js
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Save any value under a specific key
 * @param {string} key
 * @param {any} value
 */
export const setItem = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (e) {
    console.error(`Failed to save item "${key}"`, e);
  }
};

/**
 * Retrieve any value by key
 * @param {string} key
 * @returns {any|null} parsed value or null if not found
 */
export const getItem = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error(`Failed to fetch item "${key}"`, e);
    return null;
  }
};

/**
 * Remove a value by key
 * @param {string} key
 */
export const removeItem = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.error(`Failed to remove item "${key}"`, e);
  }
};

/**
 * Clear all storage
 */
export const clearAll = async () => {
  try {
    await AsyncStorage.clear();
  } catch (e) {
    console.error("Failed to clear storage", e);
  }
};

/**
 * Remove a task by its id from the "Tasks" array
 * @param {string} taskId
 */
export const removeTaskById = async (taskId) => {
  try {
    const tasks = (await getItem("Tasks")) || [];
    const updatedTasks = tasks.filter((task) => task.id !== taskId);
    await setItem("Tasks", updatedTasks);
  } catch (e) {
    console.error(`Failed to remove task with id "${taskId}"`, e);
  }
};

/**
 * Add or update a field in an object stored under a specific key.
 * Creates the object if it doesn't exist.
 * @param {string} key - AsyncStorage key
 * @param {string} fieldName - field to add/update
 * @param {any} value - value to set
 */
export const upsertField = async (key, fieldName, value) => {
  try {
    const existingRaw = (await getItem(key)) || {};
    let existingObj;

    if (typeof existingRaw !== "object" || Array.isArray(existingRaw)) {
      console.warn(
        `Existing value under "${key}" is not an object. Overwriting with a new object.`,
      );
      existingObj = {};
    } else {
      existingObj = { ...existingRaw };
    }

    existingObj[fieldName] = value;

    await setItem(key, existingObj);
  } catch (e) {
    console.error(`Failed to upsert field "${fieldName}" in key "${key}"`, e);
  }
};
