import { lessonLanguages } from "../config/lessonLanguages";
import type { SessionState } from "../utils/memoryStore.util";

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "to",
  "of",
  "for",
  "with",
  "about",
  "your",
  "my",
  "our",
  "their",
  "his",
  "her",
  "this",
  "that",
  "these",
  "those",
]);

const hashText = (value: string): number =>
  value.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);

const pick = (items: string[], seed: string): string =>
  items[hashText(seed) % items.length];

const normalizeText = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

const getTopicLabel = (topic: string): string =>
  topic.replace(/[.!?]+$/g, "").trim();

const getTopicParts = (topic: string): string[] =>
  topic
    .split(/\band\b|,|\/|&/i)
    .map((part) => part.trim())
    .filter(Boolean);

const getTopicKeyword = (topic: string): string => {
  const word = topic
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .split(/\s+/)
    .find((item) => item.length > 3 && !STOP_WORDS.has(item));

  return word ?? "idea";
};

const wasAskedBefore = (session: SessionState, question: string): boolean =>
  session.context.some(
    (turn) =>
      turn.sender === "ai" &&
      normalizeText(turn.text).includes(normalizeText(question)),
  );

const pickFreshQuestion = (
  session: SessionState,
  candidates: string[],
  seed: string,
): string => {
  const fresh = candidates.filter((candidate) => !wasAskedBefore(session, candidate));
  const pool = fresh.length > 0 ? fresh : candidates;
  return pick(pool, seed);
};

const getBaseQuestion = (session: SessionState, seed: string): string => {
  const topic = getTopicLabel(session.topic);

  switch (session.level) {
    case "A1":
      return pick(
        [
          `What do you like about ${topic}?`,
          `Can you tell me one thing about ${topic}?`,
          `How do you feel about ${topic}?`,
        ],
        seed,
      );
    case "A2":
      return pick(
        [
          `What is one simple thing about ${topic}?`,
          `What do you like about ${topic}?`,
          `What is ${topic} like for you?`,
        ],
        seed,
      );
    case "B1":
      return pick(
        [
          `What part of ${topic} matters most in your life?`,
          `How does ${topic} affect your daily life?`,
          `What example from your own life fits ${topic}?`,
        ],
        seed,
      );
    case "B2":
      return pick(
        [
          `What makes ${topic} interesting in real life for you?`,
          `Which side of ${topic} do you find most meaningful?`,
          `What personal experience shaped your view of ${topic}?`,
        ],
        seed,
      );
    case "C1":
      return pick(
        [
          `What deeper point about ${topic} stands out to you?`,
          `How has your view of ${topic} changed over time?`,
          `Why do you think people approach ${topic} so differently?`,
        ],
        seed,
      );
    case "C2":
      return pick(
        [
          `What subtle tension do you notice in the way people discuss ${topic}?`,
          `How has your perspective on ${topic} evolved over time?`,
          `What do people usually miss when they talk about ${topic}?`,
        ],
        seed,
      );
    default:
      return `What do you think about ${topic}?`;
  }
};

const getLevelReaction = (
  level: SessionState["level"],
  seed: string,
): string => {
  switch (level) {
    case "A1":
      return pick(["Nice!", "I see!", "That sounds good."], seed);
    case "A2":
      return pick(
        ["Nice!", "That sounds nice.", "I see!"],
        seed,
      );
    case "B1":
      return pick(
        [
          "Nice!",
          "That makes sense.",
          "I can picture that.",
        ],
        seed,
      );
    case "B2":
      return pick(
        [
          "That's interesting.",
          "Great point.",
          "I can see why you'd say that.",
          "That gives a clear picture.",
        ],
        seed,
      );
    case "C1":
      return pick(
        [
          "That's a thoughtful point.",
          "That adds a nice layer to the topic.",
          "I like how you put that.",
        ],
        seed,
      );
    case "C2":
      return pick(
        [
          "That's a nuanced way to look at it.",
          "There's a lot in that point.",
          "That's more layered than it sounds at first.",
        ],
        seed,
      );
    default:
      return "I see.";
  }
};

const getLevelBridge = (
  level: SessionState["level"],
  seed: string,
): string => {
  switch (level) {
    case "B2":
      return pick(
        [
          "It sounds very real and easy to imagine.",
          "That gives the topic a personal angle.",
          "That already says quite a lot.",
        ],
        seed,
      );
    case "C1":
      return pick(
        [
          "There is a nice amount of detail in that.",
          "That makes the topic feel more concrete.",
          "That adds a more personal layer to the discussion.",
        ],
        seed,
      );
    case "C2":
      return pick(
        [
          "It gives the topic a bit more texture.",
          "That turns the topic into something more lived-in.",
          "It makes the idea feel less abstract and more real.",
        ],
        seed,
      );
    default:
      return "";
  }
};

const getUserTurnCount = (session: SessionState): number =>
  session.context.filter((turn) => turn.sender === "user").length;

const shouldAskFollowUp = (
  session: SessionState,
  userText: string,
): boolean => {
  const normalized = normalizeText(userText);
  const wordCount = normalized.split(" ").filter(Boolean).length;
  const userTurnCount = getUserTurnCount(session) + 1;

  if (wordCount <= 5) return true;
  if (/\bdon t know\b|\bnot sure\b|\bmaybe\b|\ba little\b/.test(normalized)) {
    return true;
  }

  if (session.level === "A1" || session.level === "A2") {
    return userTurnCount % 3 !== 0;
  }

  return userTurnCount % 2 === 1;
};

const buildContinuationComment = (
  session: SessionState,
  userText: string,
  seed: string,
): string => {
  const normalized = normalizeText(userText);

  if (/\bcomfortable|cozy|quiet|warm|clean\b/.test(normalized)) {
    return pick(
      [
        "A quiet home can feel really peaceful.",
        "That kind of home feels very relaxing.",
        "That sounds like a nice place to spend time.",
      ],
      seed,
    );
  }

  if (/\bcomputer|books|desk\b/.test(normalized)) {
    return pick(
      [
        "That sounds useful for study and free time.",
        "Those things can make a room feel very personal.",
        "That sounds like a good space to relax and work.",
      ],
      seed,
    );
  }

  if (/\broom\b/.test(normalized)) {
    return pick(
      [
        "Your room sounds like an important place for you.",
        "It sounds like you feel comfortable there.",
        "That gives a nice picture of your home.",
      ],
      seed,
    );
  }

  if (/\bwork|job|study|school\b/.test(normalized)) {
    return pick(
      [
        "That sounds like a big part of your daily life.",
        "It sounds important in your routine.",
        "That can say a lot about your day.",
      ],
      seed,
    );
  }

  switch (session.level) {
    case "A1":
    case "A2":
      return pick(
        [
          "That sounds nice.",
          "I like that.",
          "That is interesting.",
        ],
        seed,
      );
    case "B1":
      return pick(
        [
          "That gives a clear picture.",
          "I can imagine that quite well.",
          "That makes the topic feel more real.",
        ],
        seed,
      );
    default:
      return pick(
        [
          "That adds a nice personal touch to the topic.",
          "That makes the topic feel more real.",
          "That gives the conversation a more personal angle.",
        ],
        seed,
      );
  }
};

const buildSoftCorrection = (
  session: SessionState,
  userText: string,
): string | null => {
  if (session.role !== "teacher") return null;

  const trimmed = userText.trim();

  if (/^my name [a-z]/i.test(trimmed) && !/^my name is /i.test(trimmed)) {
    return trimmed.replace(/^my name /i, "My name is ");
  }

  if (/^i am live in /i.test(trimmed)) {
    return trimmed.replace(/^i am live in /i, "I live in ");
  }

  if (/^i live at [A-Za-z]/i.test(trimmed)) {
    return trimmed.replace(/^i live at /i, "I live in ");
  }

  if (/^my home comfortable\b/i.test(trimmed)) {
    return trimmed.replace(/^my home comfortable/i, "My home is comfortable");
  }

  if (/^there is many\b/i.test(trimmed)) {
    return trimmed.replace(/^there is many/i, "There are many");
  }

  if (/^i go yesterday\b/i.test(trimmed)) {
    return trimmed.replace(/^i go yesterday/i, "I went yesterday");
  }

  return null;
};

const buildReaction = (
  session: SessionState,
  userText: string,
  seed: string,
): string => {
  const normalized = normalizeText(userText);
  const nameMatch = /my name is ([a-z]+)/i.exec(userText);
  const cityMatch = /i live in ([a-z\s]+)/i.exec(userText);

  if (nameMatch?.[1]) {
    return `Nice to meet you, ${capitalize(nameMatch[1])}.`;
  }

  if (cityMatch?.[1]) {
    return `${capitalize(cityMatch[1].trim())} sounds nice.`;
  }

  if (
    /\bcomfortable|cozy|clean|small|big|quiet|warm\b/.test(normalized) &&
    /\bhome|house|room|apartment\b/.test(normalized)
  ) {
    return pick(
      [
        "That sounds comfortable.",
        "Your home sounds nice.",
        "That sounds cozy.",
      ],
      seed,
    );
  }

  if (/\bdesk|computer|books|bed|kitchen|window|chair\b/.test(normalized)) {
    return pick(
      [
        "Your room sounds nice.",
        "That sounds like a useful space.",
        "You have a lot there.",
      ],
      seed,
    );
  }

  if (/\bwork|job|office|study|school|company|teacher|student\b/.test(normalized)) {
    return pick(
      [
        "That sounds interesting.",
        "I see.",
        "That sounds busy.",
      ],
      seed,
    );
  }

  return getLevelReaction(session.level, seed);
};

const buildContextAwareQuestion = (
  session: SessionState,
  userText: string,
  seed: string,
): string => {
  const topic = getTopicLabel(session.topic);
  const topicParts = getTopicParts(topic);
  const normalized = normalizeText(userText);
  const candidates: string[] = [];

  const mentionsHome = /\bhome|house|room|apartment|desk|computer|books|kitchen|bedroom\b/.test(
    normalized,
  );
  const mentionsWork = /\bwork|job|office|company|boss|meeting|study|school\b/.test(
    normalized,
  );
  const isIntro =
    /\bmy name is\b|\bi live in\b|\bi am from\b|\bhello\b|\bhi\b/.test(normalized);

  if (normalizeText(session.topic).includes("home")) {
    if (isIntro) {
      candidates.push("What is your home like?");
      candidates.push("Is your home big or small?");
      candidates.push("Do you live with your family?");
    } else if (mentionsHome) {
      candidates.push("What do you like most in your room?");
      candidates.push("Which room do you like best at home?");
      candidates.push("What do you usually do at home?");
      candidates.push("Is your room quiet or busy?");
    }
  }

  if (normalizeText(session.topic).includes("work")) {
    if (mentionsWork) {
      candidates.push("What do you usually do at work?");
      candidates.push("What is your workplace like?");
      candidates.push("Who do you work or study with?");
      candidates.push("What part of work feels easiest for you?");
    } else if (mentionsHome) {
      candidates.push("What about work? What is it like for you?");
      candidates.push("Do you work or study now?");
    }
  }

  for (const part of topicParts) {
    const normalizedPart = normalizeText(part);
    if (!normalizedPart) continue;

    if (normalized.includes(normalizedPart)) {
      candidates.push(`What do you like most about ${part}?`);
      candidates.push(`Can you tell me one more detail about ${part}?`);
    } else {
      candidates.push(`Can you tell me about ${part}?`);
      candidates.push(`What is ${part} like for you?`);
    }
  }

  candidates.push(getBaseQuestion(session, seed));
  return pickFreshQuestion(session, candidates, seed);
};

const joinReply = (
  reaction: string,
  tail: string,
  bridge?: string | null,
  correction?: string | null,
): string =>
  [reaction, correction, bridge, tail]
    .filter(Boolean)
    .map((part) => String(part).trim())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

export const buildFallbackReply = (
  session: SessionState,
  userText: string,
): string => {
  if (session.language !== "en") {
    const { questions } = lessonLanguages[session.language];
    const last = [...session.context].reverse().find(turn => turn.sender === "ai");
    const index = questions.findIndex(question => last?.text.endsWith(question));
    return questions[(index + 1) % questions.length];
  }
  const seed = `${session.sessionId}:${userText}:${session.topic}`;
  const normalized = userText.trim();
  const isGreeting =
    normalized.length < 6 ||
    /^(hi|hello|hey|good (morning|afternoon|evening)|how are you)\b/i.test(
      normalized,
    );

  const reaction = buildReaction(session, userText, `${seed}:reaction`);
  const bridge = getLevelBridge(session.level, `${seed}:bridge`);
  const wantsQuestion = shouldAskFollowUp(session, userText);
  const question = wantsQuestion
    ? buildContextAwareQuestion(session, userText, `${seed}:question`)
    : null;
  const continuation = wantsQuestion
    ? null
    : buildContinuationComment(session, userText, `${seed}:continuation`);
  const corrected = buildSoftCorrection(session, userText);
  const correction =
    corrected && normalizeText(corrected) !== normalizeText(userText)
      ? session.level === "A1" || session.level === "A2"
        ? `You can say: "${corrected}."`
        : `A more natural way to say it is: "${corrected}."`
      : null;
  const effectiveBridge = correction ? null : bridge;

  if (isGreeting) {
    return joinReply(
      reaction,
      question ?? buildContextAwareQuestion(session, userText, `${seed}:greeting`),
      bridge,
      null,
    );
  }

  return joinReply(
    reaction,
    question ?? continuation ?? "",
    effectiveBridge,
    correction,
  );
};

export const buildOpeningReply = (session: SessionState): string => {
  const topic = getTopicLabel(session.topic);
  if (session.language !== "en") {
    const pack = lessonLanguages[session.language];
    return pack.opening(topic) + " " + pack.questions[0];
  }
  const firstTopic = getTopicParts(topic)[0] ?? topic;
  const seed = `${session.sessionId}:${topic}:opening`;

  switch (session.level) {
    case "A1":
      return `Hi! Let's talk about ${firstTopic}. ${pickFreshQuestion(
        session,
        [`Do you like ${firstTopic}?`, `Can you tell me about ${firstTopic}?`],
        seed,
      )}`;
    case "A2":
      return `Hi! Let's talk about ${topic}. ${pickFreshQuestion(
        session,
        [
          `What is ${firstTopic} like for you?`,
          `Can you tell me a little about ${firstTopic}?`,
        ],
        seed,
      )}`;
    case "B1":
      return `Hi! Let's talk about ${topic}. ${pickFreshQuestion(
        session,
        [
          `What do you enjoy most about ${firstTopic}?`,
          `How does ${firstTopic} show up in your daily life?`,
        ],
        seed,
      )}`;
    case "B2":
      return `Hi! Let's talk about ${topic}. ${pickFreshQuestion(
        session,
        [
          `What makes ${firstTopic} meaningful for you?`,
          `What part of ${firstTopic} feels most real in your life?`,
        ],
        seed,
      )}`;
    case "C1":
      return `Hi! Let's talk about ${topic}. ${pickFreshQuestion(
        session,
        [
          `What part of ${firstTopic} stands out most to you?`,
          `Why does ${firstTopic} matter to you personally?`,
        ],
        seed,
      )}`;
    case "C2":
      return `Hi! Let's talk about ${topic}. ${pickFreshQuestion(
        session,
        [
          `What deeper point about ${firstTopic} interests you most?`,
          `What makes ${firstTopic} worth discussing for you?`,
        ],
        seed,
      )}`;
    default:
      return `Hi! Let's talk about ${topic}. ${getBaseQuestion(session, seed)}`;
  }
};

export const buildFallbackHelp = (
  session: SessionState,
  stuckOn?: string,
): string => {
  const topic = getTopicLabel(session.topic);
  if (session.language !== "en" || session.helpLanguage !== "uz") {
    const practice = lessonLanguages[session.language];
    const help = lessonLanguages[session.helpLanguage];
    const latest = [...session.context].reverse().find(turn => turn.sender === "ai");
    return [practice.example, help.hint, stuckOn?.trim() || latest?.text || practice.questions[0]].join("\n\n");
  }
  const keyword = getTopicKeyword(session.topic);
  const seed = `${session.sessionId}:${topic}:${stuckOn ?? ""}`;
  const question = stuckOn?.trim() || getBaseQuestion(session, `${seed}:help`);

  let example = `I think ${topic} is interesting because it is useful for me.`;
  let explanation =
    "Qisqa va sodda gap bilan fikringizni ayting, keyin bitta sabab qoshing.";

  switch (session.level) {
    case "A1":
      example = `I like ${topic}. It is nice.`;
      explanation =
        "Avval juda oddiy gap ayting. Keyin 'I like...' yoki 'It is...' bilan davom eting.";
      break;
    case "A2":
      example = `I like ${topic} because it is useful in my life.`;
      explanation =
        "Bir fikr va bitta sabab ayting. 'because' ishlatsangiz javob tabiiyroq boladi.";
      break;
    case "B1":
      example = `One reason I enjoy ${topic} is that it helps me learn and express my ideas.`;
      explanation =
        "Avval asosiy fikrni ayting, keyin bitta sabab yoki qisqa misol qoshing.";
      break;
    case "B2":
      example = `What I find most valuable about ${topic} is that it connects practical experience with personal growth.`;
      explanation =
        "Javobni aniq nuqta bilan boshlang, keyin nega muhimligini qisqa tushuntiring.";
      break;
    case "C1":
      example = `What makes ${topic} engaging for me is the way it combines personal meaning with broader social value.`;
      explanation =
        "Nuqtai nazaringizni aniq ayting, keyin chuqurroq sabab yoki kontrast qoshing.";
      break;
    case "C2":
      example = `What fascinates me about ${topic} is its ability to reveal both personal habits and wider cultural assumptions.`;
      explanation =
        "Asosiy nuqtani ayting, keyin uni kengroq ma'no yoki kuzatuv bilan boyiting.";
      break;
  }

  return [
    "Example sentence:",
    example,
    "",
    "Vocabulary:",
    `"${keyword}" = "${keyword}ga oid asosiy soz"`,
    "",
    "Izoh:",
    explanation,
    "",
    question,
  ].join("\n");
};
