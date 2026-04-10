// Sample quiz data - later this will be fetched from Tweak backend API
// Format: native language sentence → English translation

import type { QuizQuestion } from "../types.js";

const quizBank: Record<string, Record<string, QuizQuestion[]>> = {
  Beginner: {
    "일상 영어": [
      { id: 1, questionText: "일어날 시간이야.", answer: "It's time to wake up.", category: "일상 영어", difficulty: "Beginner" },
      { id: 2, questionText: "샤워 좀 해야겠어.", answer: "I need to take a shower.", category: "일상 영어", difficulty: "Beginner" },
      { id: 3, questionText: "아침 먹었어?", answer: "Did you have breakfast?", category: "일상 영어", difficulty: "Beginner" },
      { id: 4, questionText: "오늘 날씨가 좋다.", answer: "The weather is nice today.", category: "일상 영어", difficulty: "Beginner" },
      { id: 5, questionText: "나 배고파.", answer: "I'm hungry.", category: "일상 영어", difficulty: "Beginner" },
      { id: 6, questionText: "지금 몇 시야?", answer: "What time is it now?", category: "일상 영어", difficulty: "Beginner" },
      { id: 7, questionText: "물 한 잔 줄래?", answer: "Can you give me a glass of water?", category: "일상 영어", difficulty: "Beginner" },
      { id: 8, questionText: "나 집에 갈게.", answer: "I'm going home.", category: "일상 영어", difficulty: "Beginner" },
      { id: 9, questionText: "주말에 뭐 해?", answer: "What are you doing this weekend?", category: "일상 영어", difficulty: "Beginner" },
      { id: 10, questionText: "좋은 하루 보내.", answer: "Have a nice day.", category: "일상 영어", difficulty: "Beginner" },
    ],
    "문법": [
      { id: 11, questionText: "나는 학생이에요.", answer: "I am a student.", category: "문법", difficulty: "Beginner" },
      { id: 12, questionText: "그녀는 선생님이에요.", answer: "She is a teacher.", category: "문법", difficulty: "Beginner" },
      { id: 13, questionText: "우리는 친구예요.", answer: "We are friends.", category: "문법", difficulty: "Beginner" },
      { id: 14, questionText: "그는 매일 운동해요.", answer: "He exercises every day.", category: "문법", difficulty: "Beginner" },
      { id: 15, questionText: "나는 커피를 좋아해요.", answer: "I like coffee.", category: "문법", difficulty: "Beginner" },
    ],
  },
  Intermediate: {
    "일상 영어": [
      { id: 101, questionText: "요즘 운동을 시작했어.", answer: "I started exercising recently.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 102, questionText: "그 영화 정말 재미있었어.", answer: "That movie was really fun.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 103, questionText: "내일 회의가 있어서 일찍 자야 해.", answer: "I have a meeting tomorrow so I need to go to bed early.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 104, questionText: "주말에 등산을 즐겨.", answer: "I enjoy hiking on weekends.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 105, questionText: "커피 한 잔 하면서 이야기하자.", answer: "Let's talk over a cup of coffee.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 106, questionText: "요즘 새로운 취미를 찾고 있어.", answer: "I'm looking for a new hobby these days.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 107, questionText: "그 식당은 예약 없이 가면 기다려야 해.", answer: "You have to wait if you go to that restaurant without a reservation.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 108, questionText: "나는 보통 지하철로 출근해.", answer: "I usually commute by subway.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 109, questionText: "이번 주말에 친구 생일파티에 가.", answer: "I'm going to a friend's birthday party this weekend.", category: "일상 영어", difficulty: "Intermediate" },
      { id: 110, questionText: "최근에 좋은 책 읽었어?", answer: "Have you read any good books recently?", category: "일상 영어", difficulty: "Intermediate" },
    ],
    "비즈니스": [
      { id: 111, questionText: "회의 일정을 조율해야 합니다.", answer: "We need to coordinate the meeting schedule.", category: "비즈니스", difficulty: "Intermediate" },
      { id: 112, questionText: "보고서를 내일까지 제출해 주세요.", answer: "Please submit the report by tomorrow.", category: "비즈니스", difficulty: "Intermediate" },
      { id: 113, questionText: "이 프로젝트의 마감일이 언제인가요?", answer: "When is the deadline for this project?", category: "비즈니스", difficulty: "Intermediate" },
      { id: 114, questionText: "담당자에게 이메일 보내겠습니다.", answer: "I will send an email to the person in charge.", category: "비즈니스", difficulty: "Intermediate" },
      { id: 115, questionText: "다음 분기 목표를 설정합시다.", answer: "Let's set the goals for next quarter.", category: "비즈니스", difficulty: "Intermediate" },
    ],
  },
  Advanced: {
    "일상 영어": [
      { id: 201, questionText: "그 문제에 대해 깊이 생각해 볼 필요가 있어.", answer: "We need to think deeply about that issue.", category: "일상 영어", difficulty: "Advanced" },
      { id: 202, questionText: "상황이 예상보다 복잡하게 흘러가고 있어.", answer: "The situation is becoming more complicated than expected.", category: "일상 영어", difficulty: "Advanced" },
      { id: 203, questionText: "경험에 비추어 볼 때 서두르지 않는 게 좋겠어.", answer: "Based on my experience, it would be better not to rush.", category: "일상 영어", difficulty: "Advanced" },
      { id: 204, questionText: "그의 제안을 받아들일지 말지 아직 결정 못 했어.", answer: "I haven't decided yet whether to accept his proposal or not.", category: "일상 영어", difficulty: "Advanced" },
      { id: 205, questionText: "이 기회를 놓치면 다시 오지 않을 수도 있어.", answer: "If we miss this opportunity, it may not come again.", category: "일상 영어", difficulty: "Advanced" },
    ],
  },
  Expert: {
    "일상 영어": [
      { id: 301, questionText: "성공이란 자신만의 기준을 세우는 것이라 생각해.", answer: "I believe success is about setting your own standards.", category: "일상 영어", difficulty: "Expert" },
      { id: 302, questionText: "기술의 발전이 반드시 삶의 질 향상으로 이어지는 것은 아니다.", answer: "Technological advancement does not necessarily lead to an improvement in quality of life.", category: "일상 영어", difficulty: "Expert" },
      { id: 303, questionText: "다양한 관점에서 문제를 바라봐야 근본적인 해결책을 찾을 수 있다.", answer: "You can find a fundamental solution only by looking at the problem from various perspectives.", category: "일상 영어", difficulty: "Expert" },
    ],
  },
};

export function getRandomQuiz(
  difficulty: string = "Beginner",
  category?: string,
  count: number = 5
): QuizQuestion[] {
  const diffQuestions = quizBank[difficulty];
  if (!diffQuestions) return [];

  let pool: QuizQuestion[] = [];
  if (category && diffQuestions[category]) {
    pool = diffQuestions[category];
  } else {
    pool = Object.values(diffQuestions).flat();
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getCategories(): string[] {
  const categories = new Set<string>();
  for (const diff of Object.values(quizBank)) {
    for (const cat of Object.keys(diff)) {
      categories.add(cat);
    }
  }
  return Array.from(categories);
}

export function getDifficulties(): string[] {
  return Object.keys(quizBank);
}

export function checkAnswer(
  userAnswer: string,
  correctAnswer: string
): boolean {
  return userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
}
