import React,{useState,useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios';
// import { navigate } from 'wouter/use-browser-location'

const Home = () => {
  const[name,setname]=useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login'); // Redirect to login page if token is not found
    }
    try{
   let response=axios.get(`${import.meta.env.VITE_BACKEND_URL}/user/fetchuser`,{
      headers:{
        authorization:`Bearer ${token}`
      }});
      if(response.data.success){
        setname(response.data.name);
      }
    }
    catch(err)
{

} 
    
  }, []);
  const goTo = (path) => {
    return navigate(path);
  };
  function handleLogout() {
    // Clear user session or authentication token here
    // For example, you can remove the token from localStorage or cookies
    localStorage.removeItem('token');
    navigate('/login'); // Redirect to the login page after logout
     // Replace 'token' with your actual token key 
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-blue-950 text-slate-100 font-sans antialiased">
     

      {/* NAV */}
      <div className="max-w-6xl mx-auto px-8">
        <nav className="flex items-center justify-between py-6 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M4 13l5 5L20 6" stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-lg font-bold text-white">{name}</span>
          </div>
          {/* <div className="hidden md:flex items-center gap-9">
            <a href="#product" className="text-sm font-medium text-slate-400 hover:text-white transition">Product</a>
            <a href="#how" className="text-sm font-medium text-slate-400 hover:text-white transition">How it works</a>
            <a href="#pricing" className="text-sm font-medium text-slate-400 hover:text-white transition">Pricing</a>
            <a href="#login" className="text-sm font-medium text-slate-400 hover:text-white transition">Log in</a>
          </div> */}
          <button onClick={handleLogout} className="rounded-full bg-blue-500 hover:bg-blue-400 transition text-white text-sm font-semibold px-5 py-2.5 whitespace-nowrap">
            Logout
          </button>
        </nav>
      </div>

      {/* HERO */}
      <div className="max-w-6xl mx-auto px-8">
        <div className="grid md:grid-cols-2 gap-14 items-center py-20 md:py-14">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-tag tracking-widest uppercase text-blue-400 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              AI interview intelligence
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-medium leading-[1.1] text-white mb-6">
              AI<br className="hidden md:block" /> Interview <span className="italic text-blue-400">Platform</span>.
            </h1>
            <p className="text-slate-400 text-lg max-w-md mb-9">
            Real time collaboration with an AI interviewer which anaylises 
            freshers patterns and logics and give responses acording to their performance
            </p>
         
            
          </div>

          <div className="relative">
            {/* Image placeholder — drop the product screenshot here */}
            <div className="aspect-[4/3.1] w-full rounded-2xl border border-dashed border-white/20 bg-white/[0.03] flex flex-col items-center justify-center gap-3">
            <img src="https://cdn.pixabay.com/photo/2023/09/23/09/02/interview-8270514_1280.png" alt="Interview" className="w-full h-full object-cover" />
              {/* <div className="w-11 h-11 rounded-xl border border-white/20 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="15" rx="2" stroke="#64748B" strokeWidth="1.6" />
                  <circle cx="9" cy="10" r="2" stroke="#64748B" strokeWidth="1.6" />
                  <path d="M3 16l5-4 4 3 4-5 5 6" stroke="#64748B" strokeWidth="1.6" />
                </svg>
              </div> */}
            
            </div>

            <div className="absolute -bottom-7 -left-4 md:-left-8 w-52 rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur p-4 shadow-2xl shadow-black/50">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-700" />
                <div>
                  <div className="text-xs font-bold text-white">Priya Menon</div>
                  <div className="text-[11px] text-slate-500">Senior Backend Engineer</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                <span>Communication</span>
                <div className="w-[74px] h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full" style={{ width: '86%' }} />
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                <span>Problem solving</span>
                <div className="w-[74px] h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-dashed border-white/10 flex items-center justify-between">
                <span className="font-mono-tag text-lg font-medium text-white">9.1</span>
                <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded-full">Strong hire</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* INTERVIEW ROUNDS */}
      <div className="max-w-6xl mx-auto px-8">
        <section id="rounds" className="py-20 border-t border-white/10">
          <div className="max-w-xl mb-12">
            <div className="text-xs font-mono-tag tracking-widest uppercase text-blue-400 mb-3">Interview rounds</div>
            <h2 className="font-display text-3xl font-medium text-white mb-4">Every round, one scoring system</h2>
            <p className="text-slate-400 text-base">
              Pick the rounds your process needs. Each one ships with its own rubric,
              ready for interviewers to score against.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-blue-400/40 hover:bg-white/[0.05] transition"
                onClick={() => goTo('/coding')}>
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-blue-400/10 border border-blue-400/20 flex items-center justify-center">
                    <i className={`fa-solid fa-code text-blue-300 text-lg`}></i>
                  </div>
                  <span className="font-mono-tag text-[10px] text-slate-500 border border-white/10 rounded-full px-2.5 py-1">45–60 min</span>
                </div>
                <div className="text-white font-semibold text-base mb-2">Coding round</div>
                <div className="text-slate-400 text-sm">Live or async problem-solving with auto-scored test cases and code-quality notes</div>
              </div>



                <div
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-blue-400/40 hover:bg-white/[0.05] transition"
              onClick={() => goTo('/behavioraldesc')}>
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-blue-400/10 border border-blue-400/20 flex items-center justify-center">
                    <i className={`fa-solid fa-people-arrows text-blue-300 text-lg`}></i>
                  </div>
                  <span className="font-mono-tag text-[10px] text-slate-500 border border-white/10 rounded-full px-2.5 py-1">30-45 min</span>
                </div>
                <div className="text-white font-semibold text-base mb-2">Behavioural Round</div>
                <div className="text-slate-400 text-sm">Situational prompts mapped to your company values, scored on evidence not vibes.</div>
              </div>



                <div
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-blue-400/40 hover:bg-white/[0.05] transition"
              onClick={() => goTo('/aptidesc')}>
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-blue-400/10 border border-blue-400/20 flex items-center justify-center">
                    <i className={`fa-solid fa-brain text-blue-300 text-lg`}></i>
                  </div>
                  <span className="font-mono-tag text-[10px] text-slate-500 border border-white/10 rounded-full px-2.5 py-1">20-30 min</span>
                </div>
                <div className="text-white font-semibold text-base mb-2">Aptituude round</div>
                <div className="text-slate-400 text-sm">Timed logical, quantitative and verbal reasoning sets, auto-graded on submission</div>
              </div>



                <div
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-blue-400/40 hover:bg-white/[0.05] transition"
              onClick={() => goTo('/hrdesc')}>
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-blue-400/10 border border-blue-400/20 flex items-center justify-center">
                    <i className={`fa-solid fa-user-tie text-blue-300 text-lg`}></i>
                  </div>
                  <span className="font-mono-tag text-[10px] text-slate-500 border border-white/10 rounded-full px-2.5 py-1">15-20 min</span>
                </div>
                <div className="text-white font-semibold text-base mb-2">HR round</div>
                <div className="text-slate-400 text-sm">Culture fit, compensation expectations and offer readiness, in one guided script.</div>
              </div>
                
            
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <div className="max-w-6xl mx-auto px-8">
        <footer className="border-t border-white/10 py-9 flex items-center justify-between flex-wrap gap-4">
          <div className="text-slate-500 text-sm">© 2026 ClearHire. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#privacy" className="text-slate-500 text-sm hover:text-white transition">Privacy</a>
            <a href="#terms" className="text-slate-500 text-sm hover:text-white transition">Terms</a>
            <a href="#contact" className="text-slate-500 text-sm hover:text-white transition">Contact</a>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default Home