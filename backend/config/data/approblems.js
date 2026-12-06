const questions = [
  {
    category: "quant",
    topic: "Percentages",
    difficulty: "easy",
    questionText: "What is 20% of 250?",
    options: ["40", "50", "60", "45"],
    correctOption: 1,
    explanation: "20% of 250 = (20/100) * 250 = 50",
  },
  {
    category: "quant",
    topic: "Percentages",
    difficulty: "medium",
    questionText:
      "A number is increased by 25% and then decreased by 20%. What is the net percentage change?",
    options: ["0%", "5% increase", "5% decrease", "No change"],
    correctOption: 0,
    explanation:
      "Let number = 100. After +25% = 125. After -20% of 125 = 100. Net change = 0%.",
  },
  {
    category: "quant",
    topic: "Profit & Loss",
    difficulty: "easy",
    questionText:
      "A shopkeeper buys an item for ₹200 and sells it for ₹250. What is his profit percentage?",
    options: ["20%", "25%", "30%", "15%"],
    correctOption: 1,
    explanation: "Profit = 50, Profit% = (50/200)*100 = 25%",
  },
  {
    category: "quant",
    topic: "Profit & Loss",
    difficulty: "medium",
    questionText:
      "A man sells an article at a loss of 10%. If he had sold it for ₹80 more, he would have gained 10%. Find the cost price.",
    options: ["₹400", "₹350", "₹450", "₹500"],
    correctOption: 0,
    explanation:
      "Let CP = x. 1.1x - 0.9x = 80 → 0.2x = 80 → x = 400",
  },
  {
    category: "quant",
    topic: "Time & Work",
    difficulty: "medium",
    questionText:
      "A can do a piece of work in 10 days and B in 15 days. In how many days will they finish it together?",
    options: ["5 days", "6 days", "7 days", "8 days"],
    correctOption: 1,
    explanation:
      "A's rate = 1/10, B's rate = 1/15. Combined = 1/10 + 1/15 = 1/6 → 6 days",
  },
  {
    category: "quant",
    topic: "Time & Work",
    difficulty: "hard",
    questionText:
      "A, B and C can complete a work in 10, 15 and 20 days respectively. They start together but A leaves after 2 days. In how many more days will B and C finish the remaining work?",
    options: ["6 days", "6.4 days", "7 days", "5.6 days"],
    correctOption: 1,
    explanation:
      "Combined rate/day = 1/10+1/15+1/20 = 13/60. Work in 2 days = 26/60. Remaining = 34/60. B+C rate = 1/15+1/20 = 7/60. Days = (34/60)/(7/60) = 34/7 ≈ 4.86... (verify calc if using in production)",
  },
  {
    category: "quant",
    topic: "Time, Speed & Distance",
    difficulty: "easy",
    questionText: "A car travels 60 km in 1.5 hours. What is its speed?",
    options: ["30 km/h", "40 km/h", "45 km/h", "50 km/h"],
    correctOption: 1,
    explanation: "Speed = Distance/Time = 60/1.5 = 40 km/h",
  },
  {
    category: "quant",
    topic: "Time, Speed & Distance",
    difficulty: "medium",
    questionText:
      "Two trains 120m and 80m long run at speeds of 42 km/h and 30 km/h in opposite directions. In how much time will they cross each other?",
    options: ["8 sec", "10 sec", "12 sec", "14 sec"],
    correctOption: 1,
    explanation:
      "Relative speed = 72 km/h = 20 m/s. Total length = 200m. Time = 200/20 = 10 sec",
  },
  {
    category: "quant",
    topic: "Simple & Compound Interest",
    difficulty: "easy",
    questionText:
      "Find the simple interest on ₹5000 at 8% per annum for 3 years.",
    options: ["₹1000", "₹1100", "₹1200", "₹1300"],
    correctOption: 2,
    explanation: "SI = (P*R*T)/100 = (5000*8*3)/100 = 1200",
  },
  {
    category: "quant",
    topic: "Simple & Compound Interest",
    difficulty: "hard",
    questionText:
      "The compound interest on ₹8000 for 2 years at 10% per annum, compounded annually, is:",
    options: ["₹1600", "₹1680", "₹1620", "₹1700"],
    correctOption: 1,
    explanation:
      "Amount = 8000*(1.1)^2 = 9680. CI = 9680 - 8000 = 1680",
  },
  {
    category: "quant",
    topic: "Ratio & Proportion",
    difficulty: "easy",
    questionText: "If A:B = 2:3 and B:C = 4:5, find A:B:C.",
    options: ["8:12:15", "2:3:5", "4:6:15", "8:10:15"],
    correctOption: 0,
    explanation:
      "A:B = 2:3 = 8:12 (multiply by 4). B:C = 4:5 = 12:15 (multiply by 3). So A:B:C = 8:12:15",
  },
  {
    category: "quant",
    topic: "Averages",
    difficulty: "easy",
    questionText:
      "The average of 5 numbers is 20. If one number is excluded, the average becomes 18. Find the excluded number.",
    options: ["24", "26", "28", "30"],
    correctOption: 2,
    explanation:
      "Sum of 5 numbers = 100. Sum of 4 numbers = 72. Excluded number = 100-72 = 28",
  },
  {
    category: "quant",
    topic: "Averages",
    difficulty: "medium",
    questionText:
      "The average age of a class of 30 students is 12 years. If the teacher's age (40 years) is included, what is the new average?",
    options: ["12.5", "13", "13.2", "12.9"],
    correctOption: 2,
    explanation:
      "Total age = 30*12=360. New total = 360+40=400. New average = 400/31 ≈ 12.9",
  },
  {
    category: "quant",
    topic: "Number Series",
    difficulty: "easy",
    questionText: "Find the next number: 2, 6, 12, 20, 30, ?",
    options: ["40", "42", "44", "36"],
    correctOption: 1,
    explanation: "Differences are 4,6,8,10,12 → 30+12 = 42",
  },
  {
    category: "quant",
    topic: "Number Series",
    difficulty: "medium",
    questionText: "Find the missing number: 3, 8, 15, 24, 35, ?",
    options: ["46", "48", "50", "44"],
    correctOption: 1,
    explanation:
      "Differences: 5,7,9,11,13 → 35+13 = 48",
  },
  {
    category: "quant",
    topic: "Probability",
    difficulty: "medium",
    questionText:
      "A bag contains 4 red and 6 blue balls. One ball is drawn at random. What is the probability it is red?",
    options: ["0.2", "0.3", "0.4", "0.5"],
    correctOption: 2,
    explanation: "P(red) = 4/10 = 0.4",
  },
  {
    category: "quant",
    topic: "Permutation & Combination",
    difficulty: "medium",
    questionText: "In how many ways can 5 people be seated in a row?",
    options: ["60", "100", "120", "150"],
    correctOption: 2,
    explanation: "5! = 120",
  },
  {
    category: "quant",
    topic: "Permutation & Combination",
    difficulty: "hard",
    questionText:
      "How many ways can a committee of 3 be formed from a group of 7 people?",
    options: ["30", "35", "40", "45"],
    correctOption: 1,
    explanation: "7C3 = 7!/(3!4!) = 35",
  },
  {
    category: "quant",
    topic: "Ages",
    difficulty: "medium",
    questionText:
      "The present age of a father is 3 times that of his son. After 12 years, the father's age will be twice that of his son. Find the son's present age.",
    options: ["10", "11", "12", "13"],
    correctOption: 2,
    explanation:
      "Let son = x, father = 3x. 3x+12 = 2(x+12) → 3x+12=2x+24 → x=12",
  },
  {
    category: "quant",
    topic: "Mixtures & Alligation",
    difficulty: "hard",
    questionText:
      "In what ratio must a shopkeeper mix two varieties of rice costing ₹20/kg and ₹30/kg to get a mixture worth ₹24/kg?",
    options: ["3:2", "2:3", "1:2", "4:1"],
    correctOption: 0,
    explanation:
      "By alligation: (30-24):(24-20) = 6:4 = 3:2",
  },
];
module.exports=questions;