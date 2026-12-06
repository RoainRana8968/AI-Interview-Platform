import React, { useState } from 'react';
import { ArrowRight, Brain, Zap, Target, CheckCircle } from 'lucide-react';

const Root = () => {
  const [isHovered, setIsHovered] = useState(false);

  const handleGetStarted = () => {
    window.location.href = '/home';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Logo Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110">
              <Brain className="w-12 h-12 text-white" strokeWidth={1.5} />
            </div>
          </div>

          {/* Main Heading */}
          <div className="space-y-6">
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 leading-tight">
              Root AI
            </h1>
            <p className="text-2xl sm:text-3xl text-gray-300 font-light">
              Master Your Interviews with AI-Powered Preparation
            </p>
          </div>

          {/* Introduction Paragraph */}
          <div className="space-y-8 py-8">
            <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
              Root AI is your intelligent interview companion designed to help you ace every interview. 
              Our advanced AI technology simulates real interview scenarios, provides instant feedback, 
              and guides you toward success with personalized insights and expert coaching.
            </p>

            {/* Feature Cards Grid */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              {/* Feature 1 */}
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:border-blue-400/50 transition-all duration-300 hover:bg-white/15 hover:shadow-lg">
                <div className="flex justify-center mb-4">
                  <Zap className="w-10 h-10 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Real-Time Feedback</h3>
                <p className="text-gray-400">Get instant insights on your performance and areas for improvement</p>
              </div>

              {/* Feature 2 */}
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:border-purple-400/50 transition-all duration-300 hover:bg-white/15 hover:shadow-lg">
                <div className="flex justify-center mb-4">
                  <Brain className="w-10 h-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI-Powered Coaching</h3>
                <p className="text-gray-400">Learn from an intelligent system trained on thousands of interviews</p>
              </div>

              {/* Feature 3 */}
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:border-pink-400/50 transition-all duration-300 hover:bg-white/15 hover:shadow-lg">
                <div className="flex justify-center mb-4">
                  <Target className="w-10 h-10 text-pink-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Personalized Paths</h3>
                <p className="text-gray-400">Tailored preparation plans based on your role and experience level</p>
              </div>
            </div>

            {/* Benefits List */}
            <div className="mt-12 space-y-4 max-w-2xl mx-auto">
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Practice with realistic interview scenarios</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Receive detailed performance analytics</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span>Improve your confidence and communication skills</span>
              </div>
            </div>
          </div>

          {/* Call-to-Action Button */}
          <div className="pt-8">
            <button
              onClick={handleGetStarted}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="group relative px-10 py-4 text-lg font-semibold rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center gap-3 mx-auto"
            >
              <span>Get Started</span>
              <ArrowRight 
                className={`w-5 h-5 transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`}
              />
            </button>
            <p className="text-gray-500 text-sm mt-4">
              Start your journey to interview mastery today
            </p>
          </div>
        </div>
      </div>

      {/* Inline Styles */}
      <style>{`
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradientShift 3s ease infinite;
        }
      `}</style>
    </div>
  );
};

export default Root;
