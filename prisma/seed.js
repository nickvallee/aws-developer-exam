const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

async function main() {
  await prisma.examQuestion.deleteMany();
  await prisma.examAttempt.deleteMany();
  await prisma.question.deleteMany();

  const questionsDir = path.join(__dirname, "..", "questions");
  const files = fs.readdirSync(questionsDir).filter((f) => f.endsWith(".json"));

  let totalLoaded = 0;

  for (const file of files) {
    const filePath = path.join(questionsDir, file);
    const raw = fs.readFileSync(filePath, "utf-8");
    const questions = JSON.parse(raw);

    for (const q of questions) {
      await prisma.question.create({
        data: {
          stem: q.stem,
          options: JSON.stringify(q.options),
          correctAnswers: JSON.stringify(q.correctAnswers),
          domain: q.domain,
          task: q.task,
          type: q.type,
          explanation: q.explanation,
          difficulty: q.difficulty || "medium",
        },
      });
      totalLoaded++;
    }

    console.log(`Loaded ${questions.length} questions from ${file}`);
  }

  console.log(`\nTotal questions loaded: ${totalLoaded}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
