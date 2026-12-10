import { useEffect, useState } from "react";

const courseContent = {
  1: {
    title: "C Programming",
    lessons: [
      {
        title: "Introduction to C",
        duration: "20 min",
        notes: [
          "C is a general-purpose programming language.",
          "Dennis Ritchie developed C at Bell Labs.",
          "C is a procedural programming language.",
          "The main() function is the starting point of a C program."
        ],
        questions: [
          { q: "Who developed C?", options: ["James Gosling", "Dennis Ritchie", "Guido van Rossum", "Bjarne Stroustrup"], answer: 1 },
          { q: "C is mainly a ____ language.", options: ["Procedural", "Markup", "Query", "Styling"], answer: 0 },
          { q: "Which function starts a C program?", options: ["start()", "run()", "main()", "printf()"], answer: 2 }
        ]
      },
      {
        title: "Variables and Data Types",
        duration: "30 min",
        notes: [
          "Variables store data in memory.",
          "int stores integer values.",
          "float stores decimal values.",
          "char stores a single character.",
          "Example: int age = 20;"
        ],
        questions: [
          { q: "Which type stores whole numbers?", options: ["float", "int", "char", "void"], answer: 1 },
          { q: "Which type stores a single character?", options: ["int", "double", "char", "float"], answer: 2 },
          { q: "Which is a valid variable declaration?", options: ["int age;", "age int;", "integer age;", "var age;"], answer: 0 }
        ]
      },
      {
        title: "Operators in C",
        duration: "30 min",
        notes: [
          "Operators perform operations on values.",
          "Arithmetic operators include +, -, *, / and %.",
          "Relational operators compare values.",
          "Logical operators include &&, || and !."
        ],
        questions: [
          { q: "What is 10 % 3?", options: ["0", "1", "2", "3"], answer: 1 },
          { q: "Which is a logical AND operator?", options: ["||", "!", "&&", "&"], answer: 2 },
          { q: "Which operator assigns a value?", options: ["=", "==", "!=", ">"], answer: 0 }
        ]
      },
      {
        title: "If-Else and Switch",
        duration: "35 min",
        notes: [
          "if checks a condition.",
          "else executes when the if condition is false.",
          "else if checks multiple conditions.",
          "switch handles multiple choices.",
          "break prevents fall-through in switch."
        ],
        questions: [
          { q: "Which statement is used for decision making?", options: ["printf", "if", "scanf", "include"], answer: 1 },
          { q: "Which statement handles multiple cases?", options: ["switch", "return", "break", "continue"], answer: 0 },
          { q: "Which keyword exits a switch case?", options: ["stop", "exit", "break", "skip"], answer: 2 }
        ]
      },
      {
        title: "Loops in C",
        duration: "35 min",
        notes: [
          "Loops execute code repeatedly.",
          "for loop is useful when iterations are known.",
          "while checks the condition before execution.",
          "do-while executes at least once.",
          "break exits a loop; continue skips an iteration."
        ],
        questions: [
          { q: "Which loop executes at least once?", options: ["for", "while", "do-while", "None"], answer: 2 },
          { q: "Which keyword exits a loop?", options: ["break", "continue", "skip", "next"], answer: 0 },
          { q: "Which loop is useful for a known number of iterations?", options: ["while", "for", "do-while", "switch"], answer: 1 }
        ]
      },
      {
        title: "Functions and Recursion",
        duration: "40 min",
        notes: [
          "A function performs a specific task.",
          "Functions make code reusable.",
          "Functions can accept parameters and return values.",
          "Recursion occurs when a function calls itself.",
          "A base condition stops recursion."
        ],
        questions: [
          { q: "What is recursion?", options: ["Loop inside loop", "Function calling itself", "Variable declaration", "Header file"], answer: 1 },
          { q: "Which keyword returns a value?", options: ["break", "continue", "return", "void"], answer: 2 },
          { q: "What stops recursion?", options: ["Base condition", "Header file", "Variable", "Loop"], answer: 0 }
        ]
      }
    ]
  },
  2: {
    title: "Python Programming",
    lessons: [
      {
        title: "Introduction to Python",
        duration: "20 min",
        notes: [
          "Python is a high-level programming language.",
          "Python was created by Guido van Rossum.",
          "Python is known for readable syntax.",
          "Python files commonly use the .py extension."
        ],
        questions: [
          { q: "Who created Python?", options: ["Dennis Ritchie", "Guido van Rossum", "James Gosling", "Brendan Eich"], answer: 1 },
          { q: "Python is a ____ language.", options: ["High-level", "Machine-only", "Markup", "Styling"], answer: 0 },
          { q: "What is the Python file extension?", options: [".html", ".css", ".py", ".java"], answer: 2 }
        ]
      },
      {
        title: "Variables and Data Types",
        duration: "30 min",
        notes: [
          "Variables store values.",
          "Python does not require explicit type declarations.",
          "Common types include int, float, str and bool.",
          "Example: age = 20"
        ],
        questions: [
          { q: "Which type stores text?", options: ["int", "str", "float", "bool"], answer: 1 },
          { q: "Which type stores True or False?", options: ["bool", "str", "int", "list"], answer: 0 },
          { q: "Which is a valid variable assignment?", options: ["int age = 20", "age = 20", "var age", "age := int"], answer: 1 }
        ]
      },
      {
        title: "Conditions and Loops",
        duration: "35 min",
        notes: [
          "if checks a condition.",
          "elif checks another condition.",
          "else handles the remaining case.",
          "for and while loops repeat code.",
          "break exits a loop."
        ],
        questions: [
          { q: "Which keyword checks a condition?", options: ["if", "print", "def", "import"], answer: 0 },
          { q: "Which keyword checks another condition?", options: ["else", "elif", "break", "pass"], answer: 1 },
          { q: "Which keyword exits a loop?", options: ["skip", "next", "break", "continue"], answer: 2 }
        ]
      },
      {
        title: "Functions in Python",
        duration: "40 min",
        notes: [
          "Functions organize reusable code.",
          "The def keyword defines a function.",
          "Parameters receive input values.",
          "return sends a value back."
        ],
        questions: [
          { q: "Which keyword defines a function?", options: ["function", "def", "fun", "return"], answer: 1 },
          { q: "Which keyword sends a value back?", options: ["return", "print", "input", "break"], answer: 0 },
          { q: "What is a parameter?", options: ["A function input variable", "A loop", "A file", "An operator"], answer: 0 }
        ]
      }
    ]
  },
  3: {
    title: "Java Programming",
    lessons: [
      {
        title: "Introduction to Java",
        duration: "20 min",
        notes: [
          "Java is a high-level programming language.",
          "Java was developed by James Gosling and his team.",
          "Java programs run on the Java Virtual Machine (JVM).",
          "Java source files use the .java extension."
        ],
        questions: [
          { q: "Who is known as the creator of Java?", options: ["Dennis Ritchie", "James Gosling", "Guido van Rossum", "Linus Torvalds"], answer: 1 },
          { q: "What executes Java bytecode?", options: ["JVM", "HTML", "CSS", "SQL"], answer: 0 },
          { q: "What is the Java file extension?", options: [".py", ".c", ".java", ".js"], answer: 2 }
        ]
      },
      {
        title: "Variables and Data Types",
        duration: "30 min",
        notes: [
          "Variables store values.",
          "int stores integers.",
          "double stores decimal numbers.",
          "char stores a character.",
          "String stores text."
        ],
        questions: [
          { q: "Which type stores integers?", options: ["int", "char", "String", "boolean"], answer: 0 },
          { q: "Which type stores true or false?", options: ["double", "boolean", "int", "char"], answer: 1 },
          { q: "Which type stores text?", options: ["int", "float", "String", "byte"], answer: 2 }
        ]
      },
      {
        title: "Conditions and Loops",
        duration: "35 min",
        notes: [
          "if and else control decisions.",
          "switch handles multiple cases.",
          "for loops repeat code.",
          "while checks a condition before each iteration."
        ],
        questions: [
          { q: "Which statement checks a condition?", options: ["if", "class", "import", "package"], answer: 0 },
          { q: "Which loop checks before execution?", options: ["do-while", "while", "None", "switch"], answer: 1 },
          { q: "Which keyword exits a loop?", options: ["return", "continue", "break", "case"], answer: 2 }
        ]
      },
      {
        title: "Classes and Objects",
        duration: "40 min",
        notes: [
          "Java supports Object-Oriented Programming.",
          "A class is a blueprint for objects.",
          "An object is an instance of a class.",
          "A constructor initializes an object."
        ],
        questions: [
          { q: "A class is a ____.", options: ["Blueprint", "Loop", "Package", "Variable"], answer: 0 },
          { q: "An object is an instance of a ____.", options: ["Loop", "Class", "Method", "Operator"], answer: 1 },
          { q: "What initializes an object?", options: ["Variable", "Loop", "Constructor", "Package"], answer: 2 }
        ]
      }
    ]
  },
  4: {
    title: "Web Development",
    lessons: [
      {
        title: "Introduction to HTML",
        duration: "25 min",
        notes: [
          "HTML structures web pages.",
          "HTML stands for HyperText Markup Language.",
          "Elements are written using tags.",
          "The title element defines the page title."
        ],
        questions: [
          { q: "What does HTML stand for?", options: ["HyperText Markup Language", "HighText Machine Language", "Home Tool Markup Language", "Hyperlinks Text Machine"], answer: 0 },
          { q: "Which tag creates a paragraph?", options: ["<h1>", "<p>", "<img>", "<br>"], answer: 1 },
          { q: "Which tag defines a page title?", options: ["<body>", "<head>", "<title>", "<footer>"], answer: 2 }
        ]
      },
      {
        title: "CSS Fundamentals",
        duration: "30 min",
        notes: [
          "CSS styles HTML elements.",
          "CSS stands for Cascading Style Sheets.",
          "color changes text color.",
          "background-color changes background color.",
          "CSS can be external, internal or inline."
        ],
        questions: [
          { q: "What does CSS stand for?", options: ["Cascading Style Sheets", "Computer Style System", "Creative Simple Syntax", "Colorful Style Sheets"], answer: 0 },
          { q: "Which property changes text color?", options: ["font", "color", "background", "margin"], answer: 1 },
          { q: "Which tag links an external CSS file?", options: ["<script>", "<style>", "<link>", "<css>"], answer: 2 }
        ]
      },
      {
        title: "JavaScript Basics",
        duration: "35 min",
        notes: [
          "JavaScript adds interactivity to web pages.",
          "let and const declare variables.",
          "Functions contain reusable code.",
          "Events respond to user actions."
        ],
        questions: [
          { q: "JavaScript is commonly used to add ____.", options: ["Interactivity", "Only structure", "Only styling", "Database tables"], answer: 0 },
          { q: "Which keyword declares a block-scoped variable?", options: ["varname", "let", "define", "int"], answer: 1 },
          { q: "Which method displays a message in the console?", options: ["alertText()", "show()", "console.log()", "printLine()"], answer: 2 }
        ]
      },
      {
        title: "Introduction to React",
        duration: "40 min",
        notes: [
          "React is a JavaScript library for user interfaces.",
          "React applications are built using components.",
          "JSX lets you write HTML-like syntax in JavaScript.",
          "Props pass information to components."
        ],
        questions: [
          { q: "React is a ____.", options: ["JavaScript library", "Database", "Operating system", "Programming language"], answer: 0 },
          { q: "React UIs are built using ____.", options: ["Tables", "Components", "Folders", "Queries"], answer: 1 },
          { q: "What passes data to a component?", options: ["CSS", "HTML", "Props", "SQL"], answer: 2 }
        ]
      }
    ]
  },
  5: {
    title: "AI & Machine Learning",
    lessons: [
      {
        title: "Introduction to AI",
        duration: "25 min",
        notes: [
          "AI stands for Artificial Intelligence.",
          "AI aims to perform tasks that normally require human intelligence.",
          "AI applications include language and image recognition.",
          "AI systems can use data to support decisions."
        ],
        questions: [
          { q: "What does AI stand for?", options: ["Artificial Intelligence", "Automated Internet", "Advanced Input", "Applied Information"], answer: 0 },
          { q: "Which is an AI application?", options: ["Image recognition", "A paper notebook", "A pencil", "A chair"], answer: 0 },
          { q: "AI systems can work with ____.", options: ["Only paper", "Data", "Only paint", "No information"], answer: 1 }
        ]
      },
      {
        title: "Introduction to Machine Learning",
        duration: "30 min",
        notes: [
          "Machine Learning is a field within AI.",
          "ML systems learn patterns from data.",
          "Training data helps build a model.",
          "Models can make predictions."
        ],
        questions: [
          { q: "Machine Learning is a field of ____.", options: ["AI", "HTML", "CSS", "Networking"], answer: 0 },
          { q: "What helps train an ML model?", options: ["Paint", "Data", "Keyboard only", "Monitor"], answer: 1 },
          { q: "An ML model can make ____.", options: ["Predictions", "Furniture", "Cables", "Screens"], answer: 0 }
        ]
      },
      {
        title: "Types of Machine Learning",
        duration: "35 min",
        notes: [
          "Supervised learning uses labelled data.",
          "Unsupervised learning finds patterns in unlabelled data.",
          "Reinforcement learning uses rewards and penalties.",
          "Each type is suited to different tasks."
        ],
        questions: [
          { q: "Which learning uses labelled data?", options: ["Unsupervised", "Supervised", "Reinforcement", "Random"], answer: 1 },
          { q: "Which learning uses rewards?", options: ["Reinforcement", "Supervised", "Unsupervised", "Manual"], answer: 0 },
          { q: "Which learning finds patterns in unlabelled data?", options: ["Supervised", "Reinforcement", "Unsupervised", "None"], answer: 2 }
        ]
      },
      {
        title: "Introduction to Neural Networks",
        duration: "40 min",
        notes: [
          "Neural networks are inspired by connected neurons.",
          "They contain layers of artificial neurons.",
          "Common layers include input, hidden and output layers.",
          "They are used in tasks such as image and speech recognition."
        ],
        questions: [
          { q: "Neural networks contain ____.", options: ["Layers", "Only files", "Only tables", "Folders"], answer: 0 },
          { q: "Which layer receives input?", options: ["Output", "Input", "Hidden", "Final"], answer: 1 },
          { q: "Neural networks can help with ____.", options: ["Speech recognition", "Only typing", "Only printing", "None"], answer: 0 }
        ]
      }
    ]
  }
};

function CourseLearning({ onBack, course }) {
  const currentCourse = courseContent[course?.id] || courseContent[1];
  const lessons = currentCourse.lessons;
  const courseId = course?.id || 1;

  const [selectedLesson, setSelectedLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const API_URL = "http://localhost:5000/api/auth/progress";
  const token = localStorage.getItem("smartedu_token");
  const lesson = lessons[selectedLesson];
  const question = lesson.questions[questionIndex];

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      if (!token) {
        setError("Please login to save your learning progress.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(API_URL, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load progress");

        const saved = data.progress?.[String(courseId)]?.completedLessons || [];
        if (active) setCompletedLessons(saved);
      } catch (err) {
        if (active) setError(err.message || "Unable to load progress.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProgress();
    return () => { active = false; };
  }, [token, courseId]);

  async function saveProgress(updatedLessons) {
    if (!token) {
      setError("Please login again to save progress.");
      return false;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId,
          completedLessons: updatedLessons
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Progress save failed");

      setCompletedLessons(updatedLessons);
      return true;
    } catch (err) {
      setError(err.message || "Unable to save progress.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function markComplete() {
    if (completedLessons.includes(selectedLesson)) return;
    await saveProgress([...completedLessons, selectedLesson]);
  }

  function startQuiz() {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizFinished(false);
    setResult("");
    setShowQuiz(true);
  }

  function submitAnswer() {
    if (selectedAnswer === null) {
      setResult("Please select an answer first.");
      return;
    }

    const correct = selectedAnswer === question.answer;
    const newScore = score + (correct ? 1 : 0);
    setScore(newScore);
    setResult(correct ? "Correct answer! Well done." : "Incorrect answer.");

    if (questionIndex === lesson.questions.length - 1) {
      setQuizFinished(true);
    } else {
      setQuestionIndex(questionIndex + 1);
      setSelectedAnswer(null);
    }
  }

  const progress = Math.round((completedLessons.length / lessons.length) * 100);

  const styles = {
    page: { maxWidth: "1150px", margin: "30px auto", padding: "20px", color: "#1f2937" },
    card: { background: "#fff", padding: "22px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
    button: { padding: "11px 18px", border: "none", borderRadius: "7px", background: "#2563eb", color: "white", cursor: "pointer", margin: "5px" },
    secondary: { padding: "11px 18px", border: "none", borderRadius: "7px", background: "#e5e7eb", color: "#111827", cursor: "pointer", margin: "5px" },
    option: { display: "block", padding: "13px", margin: "10px 0", background: "#f3f4f6", borderRadius: "8px", cursor: "pointer" }
  };

  if (loading) return <div style={styles.page}>Loading your learning progress...</div>;

  return (
    <div style={styles.page}>
      <div style={{ textAlign: "center", marginBottom: "25px" }}>
        <h1>📚 {currentCourse.title}</h1>
        <p>Learn step by step with notes and quizzes</p>
      </div>

      <div style={{ ...styles.card, marginBottom: "25px" }}>
        <h3 style={{ textAlign: "center" }}>Your Learning Progress</h3>
        <h2 style={{ textAlign: "center" }}>{progress}% Completed</h2>
        <div style={{ height: "12px", background: "#e5e7eb", borderRadius: "20px", overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: "#2563eb" }} />
        </div>
        <p style={{ textAlign: "center" }}>
          {completedLessons.length} of {lessons.length} lessons completed
        </p>
        {saving && <p>Saving progress...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 0.8fr) minmax(300px, 1.5fr)", gap: "20px" }}>
        <div style={styles.card}>
          <h2>Course Lessons</h2>
          {lessons.map((item, index) => (
            <button
              key={index}
              style={{
                display: "block", width: "100%", textAlign: "left",
                padding: "14px", marginBottom: "10px", borderRadius: "8px",
                border: selectedLesson === index ? "2px solid #2563eb" : "1px solid #ddd",
                background: selectedLesson === index ? "#eff6ff" : "#fff",
                cursor: "pointer", color: "#1f2937"
              }}
              onClick={() => {
                setSelectedLesson(index);
                setShowQuiz(false);
                setResult("");
              }}
            >
              {completedLessons.includes(index) ? "✅" : "📘"} {item.title}
              <br /><small>{item.duration}</small>
            </button>
          ))}
        </div>

        <div style={styles.card}>
          <h2>{lesson.title}</h2>
          <p>Lesson {selectedLesson + 1} of {lessons.length} · {lesson.duration}</p>

          {!showQuiz ? (
            <>
              <h3>📝 Study Notes</h3>
              <ul>
                {lesson.notes.map((note, index) => <li key={index} style={{ marginBottom: "12px" }}>{note}</li>)}
              </ul>

              <button style={styles.button} onClick={startQuiz}>Start Quiz</button>
              <button
                style={styles.secondary}
                onClick={markComplete}
                disabled={saving || completedLessons.includes(selectedLesson)}
              >
                {completedLessons.includes(selectedLesson) ? "Completed ✓" : "Mark as Complete"}
              </button>
            </>
          ) : (
            <div>
              {!quizFinished ? (
                <>
                  <h3>🧠 Quiz – Question {questionIndex + 1} of {lesson.questions.length}</h3>
                  <h3>{question.q}</h3>

                  {question.options.map((option, index) => (
                    <label key={index} style={styles.option}>
                      <input
                        type="radio"
                        name="course-quiz"
                        checked={selectedAnswer === index}
                        onChange={() => {
                          setSelectedAnswer(index);
                          setResult("");
                        }}
                      /> {option}
                    </label>
                  ))}

                  <button style={styles.button} onClick={submitAnswer}>Submit Answer</button>
                  {result && <p>{result}</p>}
                </>
              ) : (
                <>
                  <h2>Quiz Completed!</h2>
                  <h3>Your Score: {score} / {lesson.questions.length}</h3>
                  <p>Review your notes and try again to improve your score.</p>
                  <button style={styles.button} onClick={startQuiz}>Try Again</button>
                  <button style={styles.secondary} onClick={() => setShowQuiz(false)}>Back to Notes</button>
                </>
              )}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", marginTop: "30px" }}>
            <button
              style={styles.secondary}
              disabled={selectedLesson === 0}
              onClick={() => {
                setSelectedLesson(selectedLesson - 1);
                setShowQuiz(false);
                setResult("");
              }}
            >← Previous</button>

            <button
              style={styles.button}
              disabled={selectedLesson === lessons.length - 1}
              onClick={() => {
                setSelectedLesson(selectedLesson + 1);
                setShowQuiz(false);
                setResult("");
              }}
            >Next Lesson →</button>
          </div>
        </div>
      </div>

      <div style={{ textAlign: "center", marginTop: "25px" }}>
        <button style={styles.secondary} onClick={onBack}>← Back to Courses</button>
      </div>
    </div>
  );
}

export default CourseLearning;