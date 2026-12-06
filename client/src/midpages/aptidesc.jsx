import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  BookOpen, 
  Puzzle, 
  ArrowRight, 
  Zap, 
  BarChart, 
  Clock 
} from 'lucide-react';

const AptitudeDesc = () => {
  const navigate = useNavigate();

  const aptitudeCategories = [
    {
      title: "Aptitude Test",
      icon: <Brain className="w-8 h-8 text-blue-400" />,
      description: "Assess your logical reasoning, problem-solving abilities, and numerical skills. Master mathematics, data interpretation, and analytical reasoning to think critically and solve complex problems efficiently.",
      stats: "45 Questions • 60 Mins",
      link:"/apquiz"
    },
    {
      title: "Verbal Reasoning",
      icon: <BookOpen className="w-8 h-8 text-purple-400" />,
      description: "Evaluate your ability to understand and analyze complex written information. Focus on reading comprehension, critical reasoning, and vocabulary to demonstrate superior communication skills.",
      stats: "30 Questions • 40 Mins",
      link:"/verbalquiz"
    },
    {
      title: "Logical Reasoning",
      icon: <Puzzle className="w-8 h-8 text-emerald-400" />,
      description: "Measure your ability to think logically using deductive and inductive reasoning. Tackle patterns, sequences, and logical deductions to showcase your analytical thinking capabilities.",
      stats: "40 Questions • 50 Mins",
      link:"/logicquiz"
    }
  ];

  return (
    <div className="min-h-screen w-full bg-[#0a0f1d] text-slate-200 selection:bg-blue-500/30">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] right-[-5%] w-[35%] h-[35%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-[-5%] left-[5%] w-[35%] h-[35%] rounded-full bg-emerald-600/10 blur-[120px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-24">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            <span>Sharpen Your Cognitive Skills</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white mb-6">
            Master the <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Aptitude Assessments</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Choose a module to begin your practice. Our structured tests are designed to simulate real-world recruitment assessments from top-tier companies.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-20">
          {aptitudeCategories.map((item, index) => (
            <div 
              key={index} 
              className="group relative flex flex-col bg-slate-900/40 backdrop-blur-sm rounded-3xl p-8 border border-slate-800 hover:border-blue-500/40 transition-all duration-500 hover:shadow-[0_20px_50px_-20px_rgba(59,130,246,0.3)]"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-500/10 transition-all duration-300">
                {item.icon}
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors">
                {item.title}
              </h3>
              
              <p className="text-slate-400 leading-relaxed mb-8 flex-grow">
                {item.description}
              </p>

              <div className="flex items-center gap-4 py-4 border-t border-slate-800 mb-6">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock className="w-4 h-4" />
                  {item.stats.split(' • ')[1]}
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <BarChart className="w-4 h-4" />
                  {item.stats.split(' • ')[0]}
                </div>
              </div>

              <button 
                onClick={() => navigate(item.link)}
                className="w-full flex items-center justify-center gap-2 py-4 bg-slate-800 hover:bg-blue-600 text-white font-semibold rounded-xl transition-all duration-300 group/btn"
              >
                Start Module
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>

        {/* Quick Stats/Info Bar */}
        <div className="bg-gradient-to-r from-blue-600/10 via-slate-900/50 to-emerald-600/10 border border-slate-800 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-3xl font-bold text-white mb-1">500+</div>
              <div className="text-slate-500 text-sm">Practice Questions</div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-3xl font-bold text-white mb-1">Real-time</div>
              <div className="text-slate-500 text-sm">Performance Tracking</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-1">Expert</div>
              <div className="text-slate-500 text-sm">Detailed Solutions</div>
            </div>
          </div>
        </div>

        {/* Global Footer CTA */}
        <div className="mt-20 text-center">
          <p className="text-slate-500 text-sm mb-4 italic">
            "Preparation is the key to confidence. Start your journey today."
          </p>
        </div>
      </div>
    </div>
  );
};

export default AptitudeDesc;
