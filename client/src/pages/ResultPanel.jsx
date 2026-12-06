// Install first: npm install chart.js react-chartjs-2

import React, { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

// Maps the raw schema keys to the human-readable labels shown on the chart.
const DIMENSION_LABELS = {
  cognitiveAbility: 'Cognitive Ability',
  problemSolving: 'Problem Solving',
  projectDepth: 'Project Depth',
  thinkingAbility: 'Thinking Ability',
  communication: 'Communication',
}

export default function ResultPanel({ userId, roundType, transcript, resumeData }) {
  const [evaluating, setEvaluating] = useState(true)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    evaluateInterview()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function evaluateInterview() {
    setEvaluating(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/interview/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, roundType, transcript, resumeData }),
      })
      if (!response.ok) throw new Error('Server responded with an error')
      const data = await response.json()
      setResult(data)
    } catch (err) {
      console.error(err)
      setError('Could not generate your results. Please try again.')
    } finally {
      setEvaluating(false)
    }
  }

  if (evaluating) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mb-3" />
        Scoring your interview…
      </div>
    )
  }

  if (error) {
    return <p className="text-red-400 text-sm text-center py-8">{error}</p>
  }

  const scores = result.dimensionScores
  const dimensionKeys = Object.keys(scores)
  const labels = dimensionKeys.map((key) => DIMENSION_LABELS[key] || key)
  const values = dimensionKeys.map((key) => scores[key])

  // Horizontal bar chart, styled after LeetCode's post-submission
  // runtime/memory distribution bars — one flat bar per metric, value
  // printed at the end, no grid clutter, no legend.
  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: values.map((v) =>
          v >= 7 ? 'rgba(74, 222, 128, 0.85)' // green-400 — strong
            : v >= 4 ? 'rgba(96, 165, 250, 0.85)' // blue-400 — solid
            : 'rgba(248, 113, 113, 0.85)' // red-400 — weak
        ),
        borderRadius: 4,
        barThickness: 22,
      },
    ],
  }

  const chartOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        min: 0,
        max: 10,
        grid: { color: 'rgba(255,255,255,0.06)' },
        ticks: { color: '#64748B', stepSize: 2, font: { size: 10 } }, // slate-500
      },
      y: {
        grid: { display: false },
        ticks: { color: '#CBD5E1', font: { size: 12 } }, // slate-300
      },
    },
    plugins: {
      tooltip: {
        backgroundColor: '#1E293B', // slate-800
        titleColor: '#E2E8F0',
        bodyColor: '#E2E8F0',
        callbacks: { label: (ctx) => `${ctx.raw}/10` },
      },
    },
  }

  const RECOMMENDATION_LABEL = {
    strong_hire: 'Strong Hire',
    hire: 'Hire',
    borderline: 'Borderline',
    no_hire: 'No Hire',
  }

  const RECOMMENDATION_COLOR = {
    strong_hire: 'bg-green-500/10 text-green-300',
    hire: 'bg-blue-500/10 text-blue-300',
    borderline: 'bg-yellow-500/10 text-yellow-300',
    no_hire: 'bg-red-500/10 text-red-300',
  }

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-5">
        <div className="text-3xl font-bold text-white">{result.overallScore}/10</div>
        <div className="text-sm text-slate-400">Overall score</div>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 p-4" style={{ height: dimensionKeys.length * 44 + 20 }}>
        <Bar data={chartData} options={chartOptions} />
      </div>

      {/* Value labels next to each bar's dimension name, LeetCode-style "X/10" tags */}
      <div className="mt-3 space-y-1">
        {dimensionKeys.map((key, i) => (
          <div key={key} className="flex items-center justify-between text-xs text-slate-500">
            <span>{DIMENSION_LABELS[key] || key}</span>
            <span className="font-mono text-slate-300">{values[i]}/10</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${RECOMMENDATION_COLOR[result.recommendation] || 'bg-slate-500/10 text-slate-300'}`}>
          {RECOMMENDATION_LABEL[result.recommendation] || result.recommendation}
        </span>
      </div>

      <p className="text-sm text-slate-400 mt-4 leading-relaxed">{result.summary}</p>
    </div>
  )
}