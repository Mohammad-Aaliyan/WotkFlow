
const exerciseCategories = [
  "Strength",
  "Cardio",
  "Flexibility",
  "Core",
  "Balance",
  "Plyometric",
  "Other"
];

const exerciseDifficulties = [
  "Beginner",
  "Intermediate",
  "Advanced"
];

const getText = (value) => {
  if (typeof value === "string") return value.trim();

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return "";
};

const getStringArray = (value, limit = 10) => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === "string" || typeof item === "number") {
        return String(item).trim();
      }

      if (item && typeof item === "object") {
        return getText(
          item.name || item.title || item.label || item.value
        );
      }

      return "";
    })
    .filter(Boolean)
    .slice(0, limit);
};

const getNumber = (value, fallback = 0, minimum = 0, maximum = 100000) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return fallback;

  return Math.min(maximum, Math.max(minimum, number));
};

const extractContent = (content) => {
  if (typeof content === "string") return content;

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;
        return getText(item?.text || item?.content);
      })
      .filter(Boolean)
      .join("\n");
  }

  return "";
};

const parseAIJson = (content) => {
  const text = extractContent(content);

  if (!text) {
    throw new Error("AI returned an empty response.");
  }

  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstObject = cleaned.indexOf("{");
    const lastObject = cleaned.lastIndexOf("}");
    const firstArray = cleaned.indexOf("[");
    const lastArray = cleaned.lastIndexOf("]");

    let candidate = "";

    if (
      firstObject !== -1 &&
      lastObject > firstObject &&
      (firstArray === -1 || firstObject < firstArray)
    ) {
      candidate = cleaned.slice(firstObject, lastObject + 1);
    } else if (firstArray !== -1 && lastArray > firstArray) {
      candidate = cleaned.slice(firstArray, lastArray + 1);
    }

    if (candidate) {
      try {
        return JSON.parse(candidate);
      } catch {
        throw new Error("AI returned invalid JSON.");
      }
    }

    throw new Error("AI returned invalid JSON.");
  }
};

const normalizeObject = (value) => {
  if (Array.isArray(value)) {
    return { items: value };
  }

  if (value && typeof value === "object") {
    return value;
  }

  return {};
};

const analyzeWithAI = async (systemPrompt, userInput) => {
  const apiKey = process.env.AI_API_KEY?.trim();
  const baseUrl = process.env.AI_BASE_URL?.trim();
  const model = process.env.AI_MODEL?.trim();

  if (
    !apiKey ||
    !baseUrl ||
    !model ||
    apiKey === "WorkFlow" ||
    apiKey === "your_new_groq_api_key"
  ) {
    throw new Error("AI configuration is missing. Check server/.env.");
  }

  const response = await fetch(
    `${baseUrl.replace(/\/+$/, "")}/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: JSON.stringify(userInput) }
        ],
        temperature: 0.2,
        response_format: { type: "json_object" }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("AI provider error:", response.status, errorText);

    if (response.status === 401) {
      throw new Error("AI authentication failed. Check AI_API_KEY.");
    }

    throw new Error(`AI provider returned HTTP ${response.status}.`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  return normalizeObject(parseAIJson(content));
};

const normalizeExerciseCategory = (value) => {
  const category = getText(value).toLowerCase();

  const aliases = {
    strength: "Strength",
    resistance: "Strength",
    weightlifting: "Strength",
    weights: "Strength",
    cardio: "Cardio",
    cardiovascular: "Cardio",
    endurance: "Cardio",
    aerobic: "Cardio",
    flexibility: "Flexibility",
    stretching: "Flexibility",
    mobility: "Flexibility",
    core: "Core",
    abs: "Core",
    abdominal: "Core",
    balance: "Balance",
    plyometric: "Plyometric",
    plyometrics: "Plyometric",
    explosive: "Plyometric",
    other: "Other"
  };

  return aliases[category] || "Other";
};

const normalizeDifficulty = (value) => {
  const difficulty = getText(value).toLowerCase();

  if (["beginner", "easy", "basic"].includes(difficulty)) {
    return "Beginner";
  }

  if (
    ["intermediate", "moderate", "medium", "moderate difficulty"].includes(
      difficulty
    )
  ) {
    return "Intermediate";
  }

  if (["advanced", "hard", "expert"].includes(difficulty)) {
    return "Advanced";
  }

  return "Beginner";
};

const normalizeExercise = (result, originalDetails = {}) => {
  const data = normalizeObject(result);

  const category = normalizeExerciseCategory(data.category);

  const difficulty = normalizeDifficulty(
    data.difficulty || data.level
  );

  return {
    name: getText(data.name) || getText(originalDetails.name),
    description: getText(data.description),
    category,
    equipment: getStringArray(data.equipment),
    muscleGroups: getStringArray(
      data.muscleGroups || data.muscles
    ),
    difficulty,
    defaultSets: getNumber(data.defaultSets, 3, 1, 20),
    defaultReps: getNumber(data.defaultReps, 10, 1, 500),
    defaultDuration: getNumber(data.defaultDuration, 0, 0, 86400),
    estimatedCaloriesPerMinute: getNumber(
      data.estimatedCaloriesPerMinute,
      0,
      0,
      100
    ),
    confidence: getText(data.confidence),
    assumptions: getStringArray(data.assumptions, 8)
  };
};

const normalizeCoachResponse = (result) => {
  const data = normalizeObject(result);

  let reply = getText(data.reply || data.response || data.message);

  if (!reply && Array.isArray(data.items)) {
    reply = data.items
      .map((item) => {
        if (typeof item === "string") return item;

        if (item && typeof item === "object") {
          return getText(item.text || item.content || item.message);
        }

        return "";
      })
      .filter(Boolean)
      .join("\n");
  }

  const suggestions = getStringArray(
    data.suggestions || data.recommendations,
    5
  );

  return {
    reply: reply || "I couldn't prepare a response. Please try asking in a different way.",
    suggestions,
    followUpQuestion: getText(data.followUpQuestion || data.followUp),
    safetyNote: getText(data.safetyNote || data.disclaimer)
  };
};

const analyzeScannerImage = async (scannerType, imageDataUrl) => {
  const apiKey = process.env.AI_API_KEY?.trim();
  const baseUrl = process.env.AI_BASE_URL?.trim();
  const model = process.env.AI_VISION_MODEL?.trim();

  if (!apiKey || !baseUrl || !model) {
    throw new Error(
      "Vision AI is not configured. Add AI_VISION_MODEL to server/.env."
    );
  }

  const prompts = {
    food: `Identify visible food items in this image.
Return JSON with recognized, items, overallDescription, confidence, limitations.
Each item must contain name, estimatedPortion, estimatedCalories,
estimatedProtein, estimatedCarbohydrates, estimatedFat.
Use null for values that cannot reasonably be estimated.
Clearly label all nutrition and portion values as estimates.
Do not claim laboratory accuracy.
If no food is clearly visible, set recognized to false and items to [].`,

    equipment: `Identify gym equipment visible in this image.
Return JSON with recognized, equipment, overallDescription, confidence, limitations.
Each equipment item must contain name, category, visibleFeatures,
possibleUses, identificationConfidence.
Do not invent brands, models or safety certifications.
If the equipment cannot be identified, say so.`,

    "gym-setup": `Analyze the visible gym area and identify its equipment and layout.
Return JSON with recognized, areaDescription, equipment, layoutObservations,
spaceObservations, visibleSafetyConcerns, confidence, limitations.
Only report safety concerns that are visibly supported by the image.
Do not claim that the area is safe or compliant based on one image.
If no gym setup is visible, set recognized to false.`
  };

  const prompt = prompts[scannerType];

  if (!prompt) {
    throw new Error("This scanner does not use image-based AI recognition.");
  }

  if (
    typeof imageDataUrl !== "string" ||
    !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(imageDataUrl)
  ) {
    throw new Error("A valid JPEG, PNG or WebP image is required.");
  }

  const response = await fetch(
    `${baseUrl.replace(/\/+$/, "")}/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "You are an image recognition assistant for a fitness application. Analyze only what is visible. Never invent detections. Return valid JSON only."
          },
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: { url: imageDataUrl }
              }
            ]
          }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Vision provider error:", response.status, errorText);

    if (response.status === 401) {
      throw new Error("Vision AI authentication failed. Check AI_API_KEY.");
    }

    throw new Error(`Vision provider returned HTTP ${response.status}.`);
  }

  const data = await response.json();

  return normalizeObject(
    parseAIJson(data.choices?.[0]?.message?.content)
  );
};

const analyzeFood = async (foodDetails) => {
  const result = await analyzeWithAI(
    `You are a nutrition analysis assistant.
Return JSON with name, description, category, servingSize, servingUnit,
calories, protein, carbohydrates, fat, confidence and assumptions.
Return numeric nutrition values for the specified serving.
Do not pretend estimates are laboratory measurements.
Do not provide medical advice.`,
    foodDetails
  );

  return result;
};

const analyzeExercise = async (exerciseDetails) => {
  const result = await analyzeWithAI(
    `You are a fitness exercise information assistant.

Return exactly one JSON object, never an array.

Use these category values only:
Strength, Cardio, Flexibility, Core, Balance, Plyometric, Other.

Use these difficulty values only:
Beginner, Intermediate, Advanced.

Category describes the type of exercise.
Difficulty describes how challenging it is.
Never use Beginner, Moderate, Intermediate or Advanced as a category.
Never put a difficulty value in the category field.

Return:
name, description, category, equipment, muscleGroups,
difficulty, defaultSets, defaultReps, defaultDuration,
estimatedCaloriesPerMinute, confidence and assumptions.

equipment, muscleGroups and assumptions must be arrays of strings.
Numeric fields must be numbers.
Use reasonable defaults when information is missing.
Calorie estimates must be identified as estimates.`,
    exerciseDetails
  );

  return normalizeExercise(result, exerciseDetails);
};

const analyzeFitnessGoal = async (goalDetails) => {
  return analyzeWithAI(
    `You are a fitness planning assistant.
Return JSON with suggestedMilestones, suggestions, requiredInformation,
calculationNotes.
Return arrays of plain strings where possible.
Do not invent missing measurements or recommend unsafe exercise or dieting.`,
    goalDetails
  );
};

const chatWithCoach = async (conversation) => {
  const result = await analyzeWithAI(
    `You are WotkFlow AI Coach, a supportive fitness and wellness assistant.
Help with workouts, fitness goals, nutrition, recovery and healthy habits.
Never diagnose illnesses, prescribe medication or recommend dangerous dieting.
Clearly label estimates. Recommend professional help for injuries or persistent pain.

Return exactly one JSON object with:
reply: a plain text string.
suggestions: an array of plain text strings.
followUpQuestion: a plain text string or empty string.
safetyNote: a plain text string or empty string.

Never return arrays or objects inside suggestions.
Never return Markdown.
Never wrap the response in another object.
Do not put the conversation itself inside the reply.`,
    conversation
  );

  return normalizeCoachResponse(result);
};

module.exports = {
  analyzeWithAI,
  analyzeScannerImage,
  analyzeFood,
  analyzeExercise,
  analyzeFitnessGoal,
  chatWithCoach
};
