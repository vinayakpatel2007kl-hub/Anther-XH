const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function count() {
  const lessons = await prisma.educationLesson.findMany({ select: { id: true, title: true, slug: true } });
  const quizzes = await prisma.cryosphereQuiz.findMany({ select: { id: true, title: true, slug: true } });
  const questions = await prisma.quizQuestion.findMany({ select: { id: true, questionText: true, orderIndex: true } });
  const expeditions = await prisma.expedition.findMany({ select: { id: true, code: true, title: true, region: true } });
  const stations = await prisma.polarStation.findMany({ select: { id: true, name: true, slug: true, region: true } });
  const telemetry = await prisma.telemetryReading.count();
  console.log('Lessons:', lessons);
  console.log('Quizzes:', quizzes);
  console.log('Questions count:', questions.length);
  console.log('Expeditions:', expeditions);
  console.log('Stations:', stations);
  console.log('Telemetry count:', telemetry);
}

count().finally(() => prisma.$disconnect());
