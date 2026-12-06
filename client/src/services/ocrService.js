
import { createWorker } from "tesseract.js";

let workerPromise = null;

const getWorker = async () => {
  if (!workerPromise) {
    workerPromise = createWorker("eng").catch((error) => {
      workerPromise = null;
      throw error;
    });
  }

  return workerPromise;
};

export const recognizeImageText = async (image, onProgress) => {
  const worker = await getWorker();

  if (onProgress) onProgress(5);

  const result = await worker.recognize(image, {}, {
    blocks: true
  });

  if (onProgress) onProgress(100);

  return {
    text: result.data.text?.trim() || "",
    confidence: Math.round(result.data.confidence || 0)
  };
};

export const terminateOcrWorker = async () => {
  if (!workerPromise) return;

  try {
    const worker = await workerPromise;
    await worker.terminate();
  } finally {
    workerPromise = null;
  }
};

const parseNumber = (value) => {
  if (!value) return null;

  let normalized = String(value)
    .trim()
    .replace(/[Oo]/g, "0")
    .replace(/[Il]/g, "1")
    .replace(/\s/g, "");

  if (!/\d/.test(normalized)) return null;

  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(normalized)) {
    normalized = normalized.replace(/,/g, "");
  } else if (/^\d+,\d+$/.test(normalized)) {
    normalized = normalized.replace(",", ".");
  } else {
    normalized = normalized.replace(/,/g, "");
  }

  const number = Number(normalized);

  return Number.isFinite(number) && number >= 0 ? number : null;
};

const normalizeLines = (text) => {
  return String(text || "")
    .replace(/\r/g, "\n")
    .replace(/[|]/g, " ")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
};

const findLabelValue = (lines, patterns, options = {}) => {
  const { unitPattern = "", maxDistance = 2 } = options;

  for (let i = 0; i < lines.length; i++) {
    for (const pattern of patterns) {
      const match = lines[i].match(pattern);

      if (!match) continue;

      const afterLabel = lines[i].slice(match.index + match[0].length);

      const valueMatch = afterLabel.match(
        /^\s*[:\-]?\s*(?:~\s*)?(\d+(?:[.,]\d+)?)/i
      );

      if (valueMatch) {
        const value = parseNumber(valueMatch[1]);

        if (value !== null) {
          const remaining = afterLabel.slice(valueMatch[0].length);

          if (
            unitPattern &&
            remaining &&
            !new RegExp(unitPattern, "i").test(remaining) &&
            /\d/.test(remaining)
          ) {
            continue;
          }

          return value;
        }
      }

      for (let distance = 1; distance <= maxDistance; distance++) {
        const nextLine = lines[i + distance];

        if (!nextLine) break;

        const nextValue = nextLine.match(
          /^\s*(?:~\s*)?(\d+(?:[.,]\d+)?)(?:\s*(?:g|mg|mcg|µg|kcal|kj))?\s*$/i
        );

        if (nextValue) {
          return parseNumber(nextValue[1]);
        }

        if (patterns.some((otherPattern) => otherPattern.test(nextLine))) {
          break;
        }
      }
    }
  }

  return null;
};

const findCalories = (lines) => {
  const allText = lines.join(" ");

  const explicitKcal = [
    /(?:energy|calories|calorie)[^\d]{0,25}(\d+(?:[.,]\d+)?)\s*kcal\b/i,
    /(\d+(?:[.,]\d+)?)\s*kcal\b/i
  ];

  for (const pattern of explicitKcal) {
    const match = allText.match(pattern);

    if (match) {
      const value = parseNumber(match[1]);
      if (value !== null) return value;
    }
  }

  const calories = findLabelValue(
    lines,
    [
      /\bcalories?\b/i,
      /\benergy\b(?=[^0-9]{0,15}(?:kcal|cal))/i
    ],
    { maxDistance: 1 }
  );

  if (calories !== null) return calories;

  const energyLine = lines.find((line) => /\benergy\b/i.test(line));

  if (energyLine) {
    const kcalMatch = energyLine.match(
      /(\d+(?:[.,]\d+)?)\s*kcal\b/i
    );

    if (kcalMatch) return parseNumber(kcalMatch[1]);
  }

  return null;
};

export const extractNutrition = (text) => {
  const lines = normalizeLines(text);

  const protein = findLabelValue(lines, [
    /\bprotein\b/i
  ]);

  const carbohydrates = findLabelValue(lines, [
    /\btotal\s+carbohydrates?\b/i,
    /\bcarbohydrates?\b/i,
    /\bcarbs\b/i
  ]);

  const fat = findLabelValue(lines, [
    /\btotal\s+fat\b/i,
    /\bfat\b/i
  ]);

  const sugar = findLabelValue(lines, [
    /\btotal\s+sugars?\b/i,
    /\bsugars?\b/i
  ]);

  const fiber = findLabelValue(lines, [
    /\bdietary\s+fib(?:er|re)\b/i,
    /\bfib(?:er|re)\b/i
  ]);

  const sodium = findLabelValue(lines, [
    /\bsodium\b/i
  ]);

  const salt = findLabelValue(lines, [
    /\bsalt\b/i
  ]);

  const servingMatch = lines.join(" ").match(
    /(?:serving size|per serving|serving)\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*(g|mg|ml|oz|cups?|pieces?)?/i
  );

  return {
    calories: findCalories(lines),
    protein,
    carbohydrates,
    fat,
    sugar,
    fiber,
    sodium,
    salt,
    servingSize: servingMatch
      ? parseNumber(servingMatch[1])
      : null,
    servingUnit: servingMatch?.[2]?.toLowerCase() || null
  };
};

export const extractSupplementDetails = (text) => {
  const normalized = String(text || "").replace(/\r/g, "\n");

  const ingredientsMatch = normalized.match(
    /(?:ingredients|active ingredients|composition)\s*[:\-]?\s*([\s\S]{0,1000}?)(?=\n\s*(?:directions|suggested use|serving size|warnings|allergen|storage)\b|$)/i
  );

  const servingMatch = normalized.match(
    /(?:serving size|servings per container)\s*[:\-]?\s*([^\n]{1,150})/i
  );

  const dosageMatch = normalized.match(
    /(?:suggested use|directions|recommended use|how to use)\s*[:\-]?\s*([^\n]{1,300})/i
  );

  return {
    ingredients: ingredientsMatch?.[1]?.trim() || "",
    servingSize: servingMatch?.[1]?.trim() || "",
    suggestedUse: dosageMatch?.[1]?.trim() || ""
  };
};

export const extractWorkoutDetails = (text) => {
  const lines = normalizeLines(text);

  const exercises = lines
    .filter((line) =>
      /\d+\s*(?:x|×)\s*\d+|\d+\s*sets?\b|\d+\s*reps?\b|\d+\s*(?:seconds?|secs?|minutes?|mins?)\b/i.test(line)
    )
    .map((line) => {
      const setsMatch = line.match(/(\d+)\s*sets?\b/i);
      const repsMatch = line.match(/(\d+)\s*reps?\b/i);
      const setsRepsMatch = line.match(/(\d+)\s*[x×]\s*(\d+)/i);

      return {
        originalText: line,
        sets: setsMatch
          ? Number(setsMatch[1])
          : setsRepsMatch
            ? Number(setsRepsMatch[1])
            : null,
        reps: repsMatch
          ? Number(repsMatch[1])
          : setsRepsMatch
            ? Number(setsRepsMatch[2])
            : null
      };
    });

  return {
    lines,
    exercises
  };
};
