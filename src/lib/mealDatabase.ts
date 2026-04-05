import type { FoodAnalysis } from "@/components/NutritionResult";

export interface Meal extends FoodAnalysis {
  id: string;
  created_at: string;
}

const MEALS_STORAGE_KEY = "nutri-scan-meals";

export async function saveMealToDatabase(meal: FoodAnalysis): Promise<Meal> {
  try {
    const mealData: Meal = {
      ...meal,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };

    // Get existing meals from localStorage
    const existing = JSON.parse(localStorage.getItem(MEALS_STORAGE_KEY) || "[]") as Meal[];

    // Add new meal
    const updated = [mealData, ...existing];

    // Save back to localStorage
    localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(updated));

    return mealData;
  } catch (error) {
    console.error("Error saving meal:", error);
    throw new Error("Failed to save meal");
  }
}

export async function getTodaysMeals(): Promise<Meal[]> {
  try {
    const meals = JSON.parse(localStorage.getItem(MEALS_STORAGE_KEY) || "[]") as Meal[];

    // Filter meals from today
    const today = new Date().toDateString();
    return meals.filter((meal) => {
      const mealDate = new Date(meal.created_at).toDateString();
      return mealDate === today;
    });
  } catch (error) {
    console.error("Error fetching meals:", error);
    return [];
  }
}

export async function deleteMeal(mealId: string): Promise<void> {
  try {
    const meals = JSON.parse(localStorage.getItem(MEALS_STORAGE_KEY) || "[]") as Meal[];
    const updated = meals.filter((meal) => meal.id !== mealId);
    localStorage.setItem(MEALS_STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error("Error deleting meal:", error);
    throw new Error("Failed to delete meal");
  }
}

export async function calculateTotalCalories(meals: Meal[]): Promise<number> {
  return meals.reduce((total, meal) => total + meal.calories, 0);
}

export async function calculateTotalMacros(meals: Meal[]): Promise<{
  protein: number;
  fat: number;
  carbs: number;
}> {
  return meals.reduce(
    (totals, meal) => ({
      protein: totals.protein + meal.protein,
      fat: totals.fat + meal.fat,
      carbs: totals.carbs + meal.carbs,
    }),
    { protein: 0, fat: 0, carbs: 0 }
  );
}
