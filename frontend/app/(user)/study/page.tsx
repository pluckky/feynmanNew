"use client";

import { useState, useEffect } from "react";
import { PercentageBar } from "@/components/percentage-bar";
import { useSearchParams, useRouter } from "next/navigation";

export default function StudyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const topic = searchParams.get("topic");
  const difficulty = searchParams.get("difficulty");
  const fileName = searchParams.get("fileName");

  // Get all topics from localStorage (from the current deck)
  const [topics, setTopics] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);

  useEffect(() => {
    if (fileName) {
      const decks = JSON.parse(localStorage.getItem("decks") || "[]");
      const deck = decks.find((d: any) => d.fileName === fileName);
      if (deck) {
        const topicList = deck.topics.split('\n').filter((t: string) => t.trim());
        setTopics(topicList);
        // Set current index based on topic param
        const idx = topicList.findIndex((t: string) => t.trim() === topic);
        setCurrentIndex(idx >= 0 ? idx : 0);
      }
    }
  }, [fileName, topic]);

  const [explanation, setExplanation] = useState("");
  const [feedback, setFeedback] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Microphone speech-to-text using Web Speech API
  const handleSpeak = async () => {
    if (typeof window === 'undefined' || (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window))) {
      alert('Speech recognition is not supported or allowed in this environment. Please use Chrome on localhost or HTTPS and allow microphone access.');
      return;
    }
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsLoading(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setExplanation((prev) => prev ? prev + ' ' + transcript : transcript);
        setIsLoading(false);
      };
      recognition.onerror = (event: any) => {
        alert('Speech recognition error: ' + event.error + '. Make sure you have allowed microphone access and are using a supported browser.');
        setIsLoading(false);
      };
      recognition.onend = () => {
        setIsLoading(false);
      };
      recognition.start();
    } catch (err) {
      alert('Speech recognition could not be started.');
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!explanation.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        "http://localhost:8080/api/study/feynman-check",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            concept: topic,
            explanation,
            difficulty,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get feedback");
      }

      const text = await response.text();
      // Check for Gemini API error
      if (text.includes("Error calling Gemini") || text.includes("PERMISSION_DENIED") || text.includes("API key")) {
        setFeedback("API error: Gemini LLM unavailable. Please contact support or try again later.");
        setAccuracy(null);
        return;
      }
      setFeedback(text);
      // Try to extract accuracy score from the response (expects 'Accuracy Score: 87.5%')
      const match = text.match(/Accuracy Score:\s*([\d.]+)%/);
      if (match) {
        const acc = parseFloat(match[1]);
        setAccuracy(acc);
        // Store user accuracy in localStorage by fileName and topic
        if (fileName && topic) {
          const key = `userAccuracy_${fileName}`;
          let accMap: Record<string, number> = {};
          try {
            accMap = JSON.parse(localStorage.getItem(key) || '{}');
          } catch {}
          accMap[topic] = acc;
          localStorage.setItem(key, JSON.stringify(accMap));
        }
      } else {
        setAccuracy(null);
      }

      // Advance to next question after a short delay
      if (topics.length > 0 && currentIndex >= 0 && currentIndex < topics.length - 1) {
        setTimeout(() => {
          const nextTopic = topics[currentIndex + 1];
          router.push(`/study?topic=${encodeURIComponent(nextTopic)}&difficulty=${encodeURIComponent(difficulty || "medium")}&fileName=${encodeURIComponent(fileName || "")}`);
        }, 2000); // 2 seconds to let user see feedback
      }
    } catch (error) {
      console.error("Error:", error);
      setFeedback("Error: Could not get feedback. Please try again.");
      setAccuracy(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalogy = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8080/api/study/analogy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          concept: topic,
          difficulty,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get analogy");
      }

      const text = await response.text();
      setFeedback("💡 ANALOGY: " + text);
    } catch (error) {
      console.error("Error:", error);
      setFeedback("Error: Could not generate analogy. Please try again.");
      setAccuracy(null);
    } finally {
      setIsLoading(false);
    }
  };

  // if (!topic) {
  //   return <div>Please select a topic to study.</div>;
  // }

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <button
          onClick={() => (window.location.href = "/dashboard")}
          className="text-[#C4F042] hover:text-[#b3d93c] mb-4"
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Study: {topic}</h1>
          <p className="text-[#8a8a8a]">Difficulty: {difficulty}</p>
        </div>
        <div className=" bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-8">
          <h2 className="text-xl font-semibold text-white mb-4">
            Explain this concept in simple terms
          </h2>

          <textarea
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Write your explanation here..."
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-white placeholder-[#5a5a5a] focus:border-[#C4F042] focus:outline-none transition-colors min-h-[200px] resize-none"
          />

          <div className="flex gap-4 mt-6">
            <button
              onClick={handleSpeak}
              className="bg-[#C4F042] hover:bg-[#b3d93c] text-black px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Speaking..." : "Talk to Feynmind"}
            </button>

            <button
              onClick={handleSubmit}
              disabled={isLoading || !explanation.trim()}
              className="bg-[#C4F042] hover:bg-[#b3d93c] text-black px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Analyzing..." : "Submit Explanation"}
            </button>

            <button
              onClick={handleAnalogy}
              disabled={isLoading}
              className="bg-[#2196f3] hover:bg-[#1976d2] text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Generating..." : "Get Analogy"}
            </button>
          </div>
        </div>
      </div>

      {(feedback || accuracy !== null) && (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-3">Feedback</h3>
          {accuracy !== null && (
            <div className="mb-4">
              <PercentageBar percentage={accuracy} />
              <div className="text-xs text-[#8a8a8a] mt-1">Similarity to PDF (SVM-based)</div>
            </div>
          )}
          {feedback && <p className="text-[#8a8a8a] whitespace-pre-wrap">{feedback}</p>}
        </div>
      )}
    </div>
  );
}
