import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
const recipeSchema = z.object({
  title: z.string().max(150),
  minutes: z.number().min(1).max(90),
  ingredients: z.array(z.string()).min(1),
  pantry: z.array(z.string()),
  steps: z.array(z.string()).min(1),
});
export const geminiRecipes = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      key: z.string().min(10).max(200),
      ingredients: z.array(z.string().max(100)).min(1).max(100),
    }),
  )
  .handler(async ({ data }) => {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": data.key },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Generate exactly 3 practical Indian household recipes, each under 30 minutes. Use these fridge ingredients across the recipes, preserving their exact names: ${JSON.stringify(data.ingredients)}. Do not invent additional fridge ingredients. Separate basic shelf-stable pantry staples in pantry. Do not combine milk into savory leftover dal. Heat leftovers thoroughly. Return a JSON array only with fields title, minutes (number), ingredients (string array of exact fridge names), pantry (string array), steps (string array).`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json", temperature: 0.6 },
        }),
      },
    );
    if (!response.ok) throw new Error("Gemini could not connect. Check your key and quota.");
    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini returned no recipes.");
    const recipes = z.array(recipeSchema).length(3).parse(JSON.parse(text));
    if (
      recipes.some((r) => r.ingredients.some((i) => !data.ingredients.includes(i))) ||
      data.ingredients.some((i) => !recipes.some((r) => r.ingredients.includes(i)))
    )
      throw new Error("Recipes did not match your fridge ingredients.");
    return recipes;
  });
