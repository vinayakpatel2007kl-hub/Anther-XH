const { executeRagChat } = require('../src/lib/rag/chat-engine');

async function runTests() {
  console.log('================================================================');
  console.log('       STAGE 4A: REAL KEY RAG ASSISTANT VERIFICATION TEST      ');
  console.log('================================================================\n');

  const testCases = [
    {
      type: 'IN_ARCHIVE_1',
      question: 'What is the calibrated age, delta-18O excursion, and methane concentration at the 74.2 meter horizon in the Larsemann Hills IND-BH-2023-C04 ice core?',
      mode: 'TECHNICAL_RIGOR',
    },
    {
      type: 'IN_ARCHIVE_2',
      question: 'Where is India\'s IndARC observatory moored, at what depth, and what sensors record continuous oceanography there?',
      mode: 'TECHNICAL_RIGOR',
    },
    {
      type: 'IN_ARCHIVE_3',
      question: 'Can you give a simple explanation of what the annual meteorological synthesis at Bharati Station measures regarding polar winds and aerosols?',
      mode: 'SIMPLE_PUBLIC',
    },
    {
      type: 'NOT_IN_ARCHIVE',
      question: 'What was the exact population and average surface temperature of Lake Victoria in Uganda during 2024?',
      mode: 'TECHNICAL_RIGOR',
    },
    {
      type: 'HINDI_QUESTION',
      question: 'आर्कटिक में भारत की इंडआर्क (IndARC) वेधशाला किस गहराई पर स्थित है और यह क्या मापती है?',
      mode: 'TECHNICAL_RIGOR',
    },
  ];

  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    console.log(`\n------------------------------------------------------------`);
    console.log(`[TEST ${i + 1}/5] Type: ${tc.type}`);
    console.log(`Question: "${tc.question}"`);
    console.log(`Mode: ${tc.mode}`);
    console.log(`------------------------------------------------------------`);

    const start = Date.now();
    try {
      const response = await executeRagChat(tc.question, [], tc.mode);
      const duration = Date.now() - start;

      console.log(`\n>> Model Used: ${response.model}`);
      console.log(`>> Duration: ${duration}ms`);
      console.log(`>> AI-estimated Confidence: ${response.confidenceScore}`);
      console.log(`>> Is Fallback: ${response.isFallback}`);
      console.log(`>> Citations Count: ${response.citations.length}`);
      if (response.citations.length > 0) {
        console.log(`>> Citations:`);
        response.citations.forEach((c) => console.log(`   - [${c.slug}] ${c.title}`));
      }
      console.log(`\n>> Response Answer:\n${response.answer}\n`);

      results.push({
        test: tc.type,
        question: tc.question,
        model: response.model,
        duration: `${duration}ms`,
        citations: response.citations.map((c) => c.slug),
        answer: response.answer,
      });
    } catch (err) {
      console.error(`ERROR running test ${tc.type}:`, err);
      results.push({
        test: tc.type,
        question: tc.question,
        error: err.message,
      });
    }
  }

  console.log('\n================================================================');
  console.log('                      ALL 5 TESTS COMPLETED                     ');
  console.log('================================================================\n');
}

runTests();
