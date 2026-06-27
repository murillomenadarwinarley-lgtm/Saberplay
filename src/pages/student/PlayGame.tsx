import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/games", label: "Juegos", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Mi progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

interface Question {
  id: string;
  dba: string;
  competency: string;
  question: string;
  options: string[];
  correct_index: number;
}

interface Answer {
  dba: string;
  competency: string;
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  timeMs: number;
}

const PlayGame = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadingQ, setLoadingQ] = useState(true);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [questionStart, setQuestionStart] = useState<number>(Date.now());
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      let grade = "9";
      if (user?.id) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("grade")
          .eq("id", user.id)
          .maybeSingle();
        if (profile?.grade) {
          grade = profile.grade.replace("°", "");
        }
      }
      const { data, error } = await supabase
        .from("questions")
        .select("id, dba, competency, question, options, correct_index")
        .eq("active", true)
        .eq("grade", grade)
        .limit(8);
      if (error) {
        toast.error("No se pudieron cargar las preguntas");
        setLoadingQ(false);
        return;
      }
      const mapped: Question[] = (data ?? []).map((q) => ({
        id: q.id,
        dba: q.dba,
        competency: q.competency,
        question: q.question,
        options: q.options as string[],
        correct_index: q.correct_index,
      }));
      setQuestions(mapped);
      setLoadingQ(false);
      setStartedAt(Date.now());
      setQuestionStart(Date.now());
    })();
  }, [user?.id]);

  if (loadingQ) {
    return (
      <AppShell nav={nav} roleLabel="Estudiante" roleColor="primary" userName="">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  if (questions.length === 0) {
    return (
      <AppShell nav={nav} roleLabel="Estudiante" roleColor="primary" userName="">
        <p className="text-center py-20 text-muted-foreground">No hay preguntas disponibles.</p>
      </AppShell>
    );
  }

  const q = questions[idx];
  const isLast = idx === questions.length - 1;

  const check = async () => {
    if (selected === null) return;
    const correct = selected === q.correct_index;
    const newAnswer: Answer = {
      dba: q.dba,
      competency: q.competency,
      questionId: q.id,
      selectedIndex: selected,
      correct,
      timeMs: Date.now() - questionStart,
    };
    const allAnswers = [...answers, newAnswer];
    setAnswers(allAnswers);
    if (correct) toast.success("Great job! +10 ⭐");
    else toast.error("Almost! Let's review this DBA");

    if (!isLast) {
      setTimeout(() => {
        setIdx((i) => i + 1);
        setSelected(null);
        setQuestionStart(Date.now());
      }, 800);
      return;
    }

    // Última pregunta → enviar al backend
    setSubmitting(true);
    try {
      const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
      const { data, error } = await supabase.functions.invoke("analizar-resultados", {
        body: { answers: allAnswers, durationSeconds },
      });
      if (error) throw error;
      navigate("/app/student/results", { state: data });
    } catch (e) {
      toast.error("No se pudo guardar el resultado");
      setSubmitting(false);
    }
  };

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="primary" userName="">
      <div className="max-w-2xl mx-auto animate-fade-in-up">
        <div className="flex items-center gap-3 mb-2">
          <Progress value={(idx / questions.length) * 100} className="h-3 flex-1" />
          <span className="text-sm font-bold text-muted-foreground">{idx + 1}/{questions.length}</span>
        </div>
        <div className="text-xs font-bold text-primary mt-3">{q.dba} · {q.competency}</div>
        <h1 className="text-2xl md:text-3xl font-extrabold mt-2">{q.question}</h1>

        <div className="mt-6 space-y-3">
          {q.options.map((opt, i) => {
            const isSel = selected === i;
            const showResult = answers.length > idx;
            const isCorrect = i === q.correct_index;
            return (
              <button
                key={i}
                disabled={showResult || submitting}
                onClick={() => setSelected(i)}
                className={cn(
                  "w-full text-left px-5 py-4 rounded-2xl border-2 font-semibold transition-bounce flex items-center gap-3",
                  showResult && isCorrect && "border-primary bg-primary/10 text-primary",
                  showResult && isSel && !isCorrect && "border-destructive bg-destructive/10 text-destructive",
                  !showResult && isSel && "border-primary bg-primary/10 -translate-y-0.5 shadow-chunky-primary",
                  !showResult && !isSel && "border-border bg-card hover:border-primary/50",
                )}
              >
                <span className={cn(
                  "h-7 w-7 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold",
                  isSel ? "border-current" : "border-border text-muted-foreground"
                )}>
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                {showResult && isCorrect && <Check className="h-5 w-5" />}
                {showResult && isSel && !isCorrect && <X className="h-5 w-5" />}
              </button>
            );
          })}
        </div>

        <Button onClick={check} disabled={selected === null || submitting} size="xl" className="w-full mt-6">
          {submitting ? <><Loader2 className="h-5 w-5 animate-spin mr-2" />Calculando…</> : isLast ? "Ver resultados" : "Comprobar"}
        </Button>
      </div>
    </AppShell>
  );
};

export default PlayGame;
