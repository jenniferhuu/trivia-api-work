import { useEffect, useState } from "react";
import {
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  CircularProgress,
} from "@mui/material";
import he from "he";

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    setSelectedAnswers({});

    try {
      const res = await fetch(
        "https://the-trivia-api.com/v2/questions?limit=5"
      );
      const data = await res.json();

      const formatted = data.map((q) => ({
        question: he.decode(q.question.text),
        correct: he.decode(q.correctAnswer),
        answers: shuffle(
          [...q.incorrectAnswers, q.correctAnswer].map((a) =>
            he.decode(a)
          )
        ),
      }));

      setQuestions(formatted);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleSelect = (qIndex, answer) => {
    if (selectedAnswers[qIndex]) return;

    setSelectedAnswers((prev) => ({
      ...prev,
      [qIndex]: answer,
    }));
  };

  const getColor = (qIndex, answer, correct) => {
    if (!selectedAnswers[qIndex]) return "primary";

    if (answer === correct) return "success";
    if (answer === selectedAnswers[qIndex]) return "error";

    return "primary";
  };

  const score = questions.reduce((acc, q, i) => {
    return selectedAnswers[i] === q.correct ? acc + 1 : acc;
  }, 0);

  const allAnswered =
    questions.length > 0 &&
    questions.every((_, i) => selectedAnswers[i]);

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h3" gutterBottom>
        Trivia Game
      </Typography>

      <Typography variant="h5" gutterBottom>
        Score: {score} / {questions.length}
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : (
        <Stack spacing={3}>
          {questions.map((q, i) => (
            <Card key={i}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {q.question}
                </Typography>

                <Stack spacing={1}>
                  {q.answers.map((answer, idx) => (
                    <Button
                      key={idx}
                      variant="contained"
                      color={getColor(i, answer, q.correct)}
                      onClick={() => handleSelect(i, answer)}
                    >
                      {answer}
                    </Button>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Button
        variant="outlined"
        sx={{ mt: 3 }}
        onClick={fetchQuestions}
        disabled={!allAnswered}
      >
        New Questions
      </Button>
    </Container>
  );
}
