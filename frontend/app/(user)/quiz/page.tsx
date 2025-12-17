import React, { useState } from 'react';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer?: string; // correct answer (for demo)
}

const sampleQuestions: QuizQuestion[] = [
  {
    id: '1',
    question: 'What is the main pigment involved in photosynthesis?',
    options: ['Chlorophyll', 'Hemoglobin', 'Melanin', 'Keratin'],
    answer: 'Chlorophyll',
  },
  {
    id: '2',
    question: 'Which gas is produced during photosynthesis?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Methane'],
    answer: 'Oxygen',
  },
];

export default function QuizWidget() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const question = sampleQuestions[current];

  const handleSubmit = () => {
    if (selected === question.answer) setScore(score + 1);
    if (current < sampleQuestions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  if (showResult) {
    return (
      <div className="p-6 bg-white rounded shadow text-center">
        <h2 className="text-xl font-bold mb-2">Quiz Complete!</h2>
        <p>Your score: {score} / {sampleQuestions.length}</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded shadow">
      <h2 className="text-lg font-bold mb-4">Quick Quiz</h2>
      <p className="mb-4">{question.question}</p>
      <div className="mb-4">
        {question.options.map(opt => (
          <label key={opt} className="block mb-2">
            <input
              type="radio"
              name="option"
              value={opt}
              checked={selected === opt}
              onChange={() => setSelected(opt)}
              className="mr-2"
            />
            {opt}
          </label>
        ))}
      </div>
      <button
        onClick={handleSubmit}
        disabled={selected === null}
        className="bg-[#C4F042] px-4 py-2 rounded font-semibold"
      >
        {current < sampleQuestions.length - 1 ? 'Next' : 'Finish'}
      </button>
    </div>
  );
}
