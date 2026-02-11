import { prisma } from "./db";
import { DOMAIN_WEIGHTS } from "./types";

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export async function selectExamQuestions() {
  const selected: { id: string; domain: number }[] = [];

  for (const [domain, count] of Object.entries(DOMAIN_WEIGHTS)) {
    const domainNum = parseInt(domain);
    const questions = await prisma.question.findMany({
      where: { domain: domainNum },
      select: { id: true, domain: true },
    });

    const shuffled = shuffle(questions);
    selected.push(...shuffled.slice(0, count));
  }

  return shuffle(selected);
}

export async function createExamAttempt() {
  const questions = await selectExamQuestions();

  const attempt = await prisma.examAttempt.create({
    data: {
      questions: {
        create: questions.map((q, index) => ({
          questionId: q.id,
          position: index,
        })),
      },
    },
  });

  return attempt.id;
}
