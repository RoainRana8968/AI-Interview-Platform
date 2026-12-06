import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  MessageSquare, 
  Zap, 
  CheckCircle, 
  ArrowRight,
  Target,
  BarChart3
} from 'lucide-react';

const BehavioralDesc = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FileText className="w-6 h-6 text-blue-400" />,
      title: "Resume-Based Mock Interviews",
      description: "Upload your resume and our AI generates tailored behavioral questions specific to your experience and target role."
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-purple-400" />,
      title: "Real-time AI Interaction",
      description: "Experience a natural flow of conversation with our AI interviewer that reacts to your answers and asks follow-up questions."
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-emerald-400" />,
      title: "Detailed Performance Analytics",
      description: "Receive instant, constructive feedback on your STAR method application, tone, and key competency demonstration."
    }
  ];

  const steps = [
    "Upload your resume (PDF/Docx)",
    "Select your target job category",
    "Engage in a 15-minute mock session",
    "Review your AI-generated feedback report"
  ];

  return (
    <div className="min-h-screen w-full bg-[#0a0f1d] text-slate-200 selection:bg-blue-500/30">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-24">
        {/* Header Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            <span>AI-Powered Career Success</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
            Master the <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Behavioral Interview</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
            Stop guessing and start practicing. Our AI platform simulates real-world interview scenarios 
            tailored to your unique career history, helping you articulate your value with confidence.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-24">
          {features.map((feature) => (
            <div 
             
              className="group p-8 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 transition-all duration-300 hover:shadow-[0_0_30px_-10px_rgba(59,130,246,0.3)]"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Content Section: How it Works */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
          <div className="space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Why Prepare with <span className="text-blue-500">AI</span>?
            </h2>
            <div className="space-y-6">
              {steps.map((step, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center mt-1">
                    <CheckCircle className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-lg text-slate-300">{step}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-purple-600/20 rounded-3xl blur-2xl" />
            <div className="relative bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
                <Target className="w-6 h-6 text-blue-500" />
                <span className="font-semibold text-white">Interview Readiness Score</span>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Communication", value: 85, color: "bg-blue-500" },
                  { label: "Problem Solving", value: 92, color: "bg-purple-500" },
                  { label: "Leadership", value: 78, color: "bg-emerald-500" }
                  //for explicit return use {}
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="text-white">{item.value}%</span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${item.color} rounded-full transition-all duration-1000`} 
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <p className="text-sm text-slate-400 italic text-center">
                  "Your ability to structure answers using the STAR method has improved by 24% this week."
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <button 
            onClick={() => navigate("/behaviourround")}
            className="group relative inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xl rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transform hover:-translate-y-1 transition-all duration-300"
          >
            Get Started Now
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
          <p className="mt-6 text-slate-500 text-sm">
            Free to start • No credit card required • AI-Powered feedback
          </p>
        </div>
      </div>
    </div>
  );
};

export default BehavioralDesc;
