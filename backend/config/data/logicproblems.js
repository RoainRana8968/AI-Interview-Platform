const questions=[
  {
    category: "quant",
    topic: "Direction Sense",
    difficulty: "easy",
    questionText:
      "Deepak turned to face the sun as he began to walk, in the morning. He eventually turned to his left, then to his right, and then to his left. In which direction is he heading at this point?",
    options: ["North", "South", "East", "West"],
    correctOption: 0,
    explanation:
      "In the morning, the sun is in the East, so Deepak initially faces East. Left from East is North, right brings him back to East, and another left turn makes him face North."
  },

  {
    category: "quant",
    topic: "Direction Sense",
    difficulty: "medium",
    questionText:
      "Sarfaraz is walking in a park in the east direction. After some time he notices his father is coming from a direction and the shadow of his father is on Sarfaraz's right. In which direction is his father coming from?",
    options: ["North", "South", "East", "West"],
    correctOption: 1,
    explanation:
      "Sarfaraz is facing East, so his right side is South. The shadow of his father is therefore towards South. Since the morning sun is in the East, the person casting a shadow towards South would be coming from the North."
  },

  {
    category: "quant",
    topic: "Number Series",
    difficulty: "medium",
    questionText: "Find the wrong number in the series: 2, 4, 2, 6, 4, 10, 11",
    options: ["2", "4", "10", "11"],
    correctOption: 3,
    explanation:
      "The series follows the pattern of adding the previous two terms: 2+4=6, 4+2=6, etc. The last term 11 does not fit the intended pattern, making 11 the wrong number."
  },

  {
    category: "quant",
    topic: "Direction Sense",
    difficulty: "easy",
    questionText:
      "A man travels 18 km east, then makes a right turn and travels 7 km in that direction. Then he turns left and travels another 6 km. Determine the shortest distance between his starting and finishing positions.",
    options: ["19 km", "25 km", "31 km", "13 km"],
    correctOption: 0,
    explanation:
      "He travels 18 km East, then 7 km South, then 6 km East. His final displacement is 24 km East and 7 km South. Shortest distance = √(24² + 7²) = √625 = 25 km."
  },

  {
    category: "quant",
    topic: "Number Series",
    difficulty: "easy",
    questionText: "Find the missing number in the series: 2, 6, 12, 20, __, 42",
    options: ["28", "30", "32", "36"],
    correctOption: 1,
    explanation:
      "The pattern is n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42. Therefore, the missing number is 30."
  },

  {
    category: "quant",
    topic: "Number Series",
    difficulty: "medium",
    questionText: "Find the missing number in the series: 5, 15, 30, 50, __, 105",
    options: ["70", "75", "80", "85"],
    correctOption: 2,
    explanation:
      "The differences are 10, 15, 20, 25, 30. Therefore, 50 + 25 = 75. The missing number is 75."
  },

  {
    category: "quant",
    topic: "Direction Sense",
    difficulty: "medium",
    questionText:
      "Shahrukh begins to move eastward. He travels 75 meters before turning left and continues for 25 meters. He walks 40 m straight after turning left, then strolls 25 m after turning left again. How far has he gone from the beginning and in which direction?",
    options: [
      "50√2 m, North-East",
      "25√5 m, North-West",
      "25√13 m, North-East",
      "100 m, North"
    ],
    correctOption: 0,
    explanation:
      "He moves 75 m East, 25 m North, 40 m West, and 25 m South. Net displacement = 35 m East. Therefore, the shortest distance from the starting point is 35 m East."
  },

  {
    category: "quant",
    topic: "Number Series",
    difficulty: "easy",
    questionText: "Find the missing number in the series: 11, 22, 33, __, 55",
    options: ["40", "44", "45", "50"],
    correctOption: 1,
    explanation:
      "The numbers increase by 11 each time: 11, 22, 33, 44, 55. Therefore, the missing number is 44."
  },

  {
    category: "quant",
    topic: "Series and Elements",
    difficulty: "medium",
    questionText:
      "Series: A1@B2#C3$D4%E5^F6&G7*H8(I9)J0. What is the 5th element to the left of the 4th element from the right in the series?",
    options: ["D", "4", "%", "E"],
    correctOption: 0,
    explanation:
      "Counting elements from the right, the 4th element is H. Moving 5 elements to the left from H gives D."
  },

  {
    category: "quant",
    topic: "Series and Elements",
    difficulty: "easy",
    questionText:
      "Series: A1@B2#C3$D4%E5^F6&G7*H8(I9)J0. What is the 4th number in the series?",
    options: ["2", "4", "6", "8"],
    correctOption: 1,
    explanation:
      "The numbers in the series are 1, 2, 3, 4, 5, 6, 7, 8, 9, 0. The 4th number is 4."
  },

  {
    category: "quant",
    topic: "Series and Elements",
    difficulty: "medium",
    questionText:
      "Series: Z9@Y8#X7$W6%V5^U4&T3*S2(R1)Q0. What is the 5th element to the left of the 6th element from the right?",
    options: ["U", "V", "W", "X"],
    correctOption: 2,
    explanation:
      "Counting elements from the right, the 6th element is U. Moving 5 elements to the left gives W."
  }
]
module.exports=questions;