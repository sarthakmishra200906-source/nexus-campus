export const syllabusCourses = [
  {
    id: 'engineering-mathematics-i',
    subject: 'Engineering Mathematics I',
    modules: [
      { id: 'limits', title: 'Module 1 · Limits and continuity', topics: ['Functions and limits', 'Limit laws', 'Continuity', 'Applications of continuity'] },
      { id: 'derivatives', title: 'Module 2 · Differentiation', topics: ['Derivative rules', 'Chain rule', 'Implicit differentiation', 'Applications of derivatives'] },
      { id: 'integrals', title: 'Module 3 · Integration', topics: ['Antiderivatives', 'Definite integrals', 'Integration techniques', 'Applications of integration'] },
      { id: 'differential-equations', title: 'Module 4 · Differential equations', topics: ['First-order equations', 'Separable equations', 'Linear equations', 'Engineering applications'] },
    ],
  },
  {
    id: 'differential-calculus',
    subject: 'Differential Calculus',
    modules: [
      { id: 'functions-and-limits', title: 'Module 1 · Functions and limits', topics: ['Real-valued functions', 'Domain and range', 'Limits', 'Continuity'] },
      { id: 'differentiation', title: 'Module 2 · Differentiation', topics: ['Derivative from first principles', 'Product and quotient rules', 'Chain rule', 'Implicit functions'] },
      { id: 'mean-value', title: 'Module 3 · Mean value theorems', topics: ['Rolle’s theorem', 'Mean value theorem', 'Taylor’s theorem', 'Maclaurin series'] },
      { id: 'applications', title: 'Module 4 · Applications', topics: ['Increasing and decreasing functions', 'Maxima and minima', 'Curve sketching', 'Optimization problems'] },
    ],
  },
  {
    id: 'linear-algebra',
    subject: 'Linear Algebra',
    modules: [
      { id: 'matrices', title: 'Module 1 · Matrices and systems', topics: ['Matrix operations', 'Row reduction', 'Linear systems', 'Rank of a matrix'] },
      { id: 'vector-spaces', title: 'Module 2 · Vector spaces', topics: ['Vector spaces', 'Subspaces', 'Linear independence', 'Basis and dimension'] },
      { id: 'transformations', title: 'Module 3 · Linear transformations', topics: ['Transformation basics', 'Kernel and image', 'Matrix representations', 'Change of basis'] },
      { id: 'eigenvalues', title: 'Module 4 · Eigenvalues', topics: ['Characteristic polynomials', 'Eigenvalues', 'Eigenvectors', 'Diagonalization'] },
    ],
  },
  {
    id: 'programming-fundamentals',
    subject: 'Programming Fundamentals',
    modules: [
      { id: 'programming-basics', title: 'Module 1 · Programming basics', topics: ['Algorithms and flowcharts', 'Variables and data types', 'Operators', 'Input and output'] },
      { id: 'control-flow', title: 'Module 2 · Control flow', topics: ['Conditional statements', 'Loops', 'Nested control flow', 'Debugging'] },
      { id: 'functions', title: 'Module 3 · Functions and arrays', topics: ['Functions', 'Parameters and returns', 'Arrays', 'Searching and sorting'] },
      { id: 'structured-data', title: 'Module 4 · Structured data', topics: ['Strings', 'Structures', 'File handling', 'Problem-solving practice'] },
    ],
  },
  {
    id: 'introductory-statistics',
    subject: 'Introduction to Statistics',
    modules: [
      { id: 'data-and-summaries', title: 'Module 1 · Data and summaries', topics: ['Types of data', 'Frequency distributions', 'Measures of central tendency', 'Measures of dispersion'] },
      { id: 'probability', title: 'Module 2 · Probability', topics: ['Sample spaces', 'Probability rules', 'Conditional probability', 'Bayes’ theorem'] },
      { id: 'distributions', title: 'Module 3 · Distributions', topics: ['Random variables', 'Expectation and variance', 'Binomial distribution', 'Normal distribution'] },
      { id: 'inference', title: 'Module 4 · Statistical inference', topics: ['Sampling', 'Estimation', 'Hypothesis testing', 'Correlation and regression'] },
    ],
  },
]

export const syllabusAssignments = [
  makeAssignment('btech-cse-a-math', 'btech-cse', 'BTech CSE', 'A', 'Engineering Mathematics I', 'current-teacher'),
  makeAssignment('btech-cse-b-math', 'btech-cse', 'BTech CSE', 'B', 'Engineering Mathematics I', 'current-teacher'),
  makeAssignment('btech-cse-a-programming', 'btech-cse', 'BTech CSE', 'A', 'Programming Fundamentals', 'Prof. Dev Patel'),
  makeAssignment('btech-cse-b-programming', 'btech-cse', 'BTech CSE', 'B', 'Programming Fundamentals', 'Prof. Dev Patel'),
  makeAssignment('bsc-math-a-calculus', 'bsc-mathematics', 'BSc Mathematics', 'A', 'Differential Calculus', 'current-teacher'),
  makeAssignment('bsc-math-b-calculus', 'bsc-mathematics', 'BSc Mathematics', 'B', 'Differential Calculus', 'current-teacher'),
  makeAssignment('bsc-math-a-linear-algebra', 'bsc-mathematics', 'BSc Mathematics', 'A', 'Linear Algebra', 'current-teacher'),
  makeAssignment('bsc-math-b-linear-algebra', 'bsc-mathematics', 'BSc Mathematics', 'B', 'Linear Algebra', 'current-teacher'),
  makeAssignment('bsc-math-a-statistics', 'bsc-mathematics', 'BSc Mathematics', 'A', 'Introduction to Statistics', 'Dr. Meera Iyer'),
  makeAssignment('bsc-math-b-statistics', 'bsc-mathematics', 'BSc Mathematics', 'B', 'Introduction to Statistics', 'Dr. Meera Iyer'),
]

export const progressReasons = [
  'Need more time',
  'Topic needs extra explanation',
  'Class was missed',
  'Other',
]

function makeAssignment(id, programId, program, section, subject, teacherId) {
  return {
    id,
    programId,
    program,
    section,
    year: '1st year',
    subject,
    courseId: syllabusCourses.find((course) => course.subject === subject).id,
    teacherId,
  }
}
