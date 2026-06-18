import "dotenv/config";
import { connectDB } from "./config/db.js";
import Question from "./models/Question.js";

const questions = [
  // HR
  { mode: "HR", category: "Introduction", question: "Tell me about yourself and your journey so far.", difficulty: "Easy" },
  { mode: "HR", category: "Strengths", question: "What are your greatest strengths and how have you applied them?", difficulty: "Easy" },
  { mode: "HR", category: "Weaknesses", question: "What is one weakness you're actively working to improve?", difficulty: "Medium" },
  { mode: "HR", category: "Motivation", question: "Why do you want to work for this company?", difficulty: "Medium" },
  { mode: "HR", category: "Teamwork", question: "Describe a time you worked effectively in a team to solve a problem.", difficulty: "Medium" },
  { mode: "HR", category: "Conflict", question: "Tell me about a conflict you had with a colleague and how you resolved it.", difficulty: "Hard" },
  { mode: "HR", category: "Failure", question: "Describe a time you failed at something. What did you learn?", difficulty: "Hard" },
  { mode: "HR", category: "Leadership", question: "Give an example of a time you took initiative or led a project.", difficulty: "Medium" },
  { mode: "HR", category: "Career Goals", question: "Where do you see yourself in five years?", difficulty: "Easy" },
  { mode: "HR", category: "Pressure", question: "How do you handle working under tight deadlines or pressure?", difficulty: "Medium" },

  // Technical
  { mode: "Technical", category: "OOP", question: "Explain the four pillars of Object-Oriented Programming with examples.", difficulty: "Easy" },
  { mode: "Technical", category: "DBMS", question: "What is the difference between SQL and NoSQL databases? When would you choose one over the other?", difficulty: "Medium" },
  { mode: "Technical", category: "OS", question: "Explain the difference between a process and a thread.", difficulty: "Medium" },
  { mode: "Technical", category: "Networks", question: "Walk me through what happens when you type a URL into a browser and hit enter.", difficulty: "Hard" },
  { mode: "Technical", category: "Web Dev", question: "Explain how React's virtual DOM improves rendering performance.", difficulty: "Medium" },
  { mode: "Technical", category: "System Design", question: "How would you design a URL shortening service like bit.ly?", difficulty: "Hard" },
  { mode: "Technical", category: "DBMS", question: "What are database indexes and how do they improve query performance?", difficulty: "Medium" },
  { mode: "Technical", category: "Security", question: "Explain the difference between authentication and authorization, and how JWT works.", difficulty: "Medium" },
  { mode: "Technical", category: "API Design", question: "What are the key principles of RESTful API design?", difficulty: "Easy" },
  { mode: "Technical", category: "Cloud", question: "Explain the difference between horizontal and vertical scaling.", difficulty: "Medium" },

  // DSA
  { mode: "DSA", category: "Arrays", question: "Given an array of integers, find two numbers that add up to a target value. Explain your approach and its time complexity.", difficulty: "Easy" },
  { mode: "DSA", category: "Strings", question: "How would you check if a string is a palindrome? Discuss an optimized approach.", difficulty: "Easy" },
  { mode: "DSA", category: "Linked Lists", question: "Explain how you would reverse a singly linked list, iteratively and recursively.", difficulty: "Medium" },
  { mode: "DSA", category: "Trees", question: "Describe how you would perform a level-order traversal of a binary tree.", difficulty: "Medium" },
  { mode: "DSA", category: "Dynamic Programming", question: "Explain the approach to solve the 'climbing stairs' problem using dynamic programming.", difficulty: "Medium" },
  { mode: "DSA", category: "Graphs", question: "Explain the difference between BFS and DFS, and when you'd use each.", difficulty: "Medium" },
  { mode: "DSA", category: "Sorting", question: "Compare quicksort and mergesort in terms of time complexity, space complexity, and use cases.", difficulty: "Medium" },
  { mode: "DSA", category: "Recursion", question: "Explain how recursion works using the factorial function, and discuss stack overflow risks.", difficulty: "Easy" },
  { mode: "DSA", category: "Hashing", question: "How does a hash map achieve O(1) average lookup time? Discuss collision handling.", difficulty: "Hard" },
  { mode: "DSA", category: "Greedy", question: "Explain the greedy algorithm approach using the activity selection problem.", difficulty: "Hard" },
];

const seed = async () => {
  await connectDB();
  await Question.deleteMany({});
  await Question.insertMany(questions);
  console.log(`✅ Seeded ${questions.length} questions`);
  process.exit(0);
};

seed();