import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Standalone HR Round preparation page.
 * Tailwind CSS utilities only. No packages or extra files required.
 */

const Mark = () => (
  <span className="relative grid h-7 w-7 rotate-45 place-items-center border border-[#6ea8ff]/80 shadow-[0_0_22px_rgba(110,168,255,.15)]">
    <span className="absolute inset-1 border border-[#8de5cc]/60" />
    <span className="relative h-1.5 w-1.5 rounded-full bg-[#6ea8ff] shadow-[0_0_14px_#6ea8ff]" />
  </span>
);

const Signal = ({ label, value, color = "blue" }) => {
  const bar = color === "mint" ? "bg-[#8de5cc] shadow-[0_0_12px_rgba(141,229,204,.38)]" : color === "gold" ? "bg-[#f1b779] shadow-[0_0_12px_rgba(241,183,121,.4)]" : "bg-[#6ea8ff] shadow-[0_0_12px_rgba(110,168,255,.52)]";
  return <div><div className="mb-1.5 flex justify-between text-xs text-[#aebbd0]"><span>{label}</span><strong className="font-medium text-[#e8f0ff]">{value}%</strong></div><div className="h-1.5 rounded-full bg-white/[.07]"><div className={`h-full rounded-full ${bar}`} style={{ width: `${value}%` }} /></div></div>;
};

export default function HrRound() {
  let navigate=useNavigate();
  const notify = () => { navigate("/hrround") };

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <main className="min-h-screen overflow-hidden bg-[#090d15] text-[#edf3ff] selection:bg-[#6ea8ff]/30 [background-image:radial-gradient(circle_at_75%_5%,rgba(73,120,204,.16),transparent_27rem),radial-gradient(circle_at_10%_53%,rgba(85,154,187,.08),transparent_24rem)]">
        <div className="mx-auto w-[min(1180px,calc(100%-30px))] sm:w-[min(1180px,calc(100%-44px))]">
          <header className="flex h-[84px] items-center justify-between border-b border-[#adc4e8]/[.14]"><a href="#home" className="flex items-center gap-3 text-[15px] font-bold tracking-tight"><Mark /><span>behavoru<span className="text-[#9bc3ff]">al</span></span></a><nav className="hidden items-center gap-7 text-[13px] text-[#8f9aae] md:flex"><a className="hover:text-[#edf3ff]" href="#round">The HR round</a><a className="hover:text-[#edf3ff]" href="#signals">What you practice</a>
          </nav>
         </header>

          <section id="home" className="grid items-center gap-9 py-[70px] md:min-h-[660px] md:grid-cols-[1.04fr_.96fr] md:gap-[68px] md:py-[100px]">
            <div className="animate-[rise_.7s_cubic-bezier(.23,1,.32,1)_both]">
              <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[.16em] text-[#9bc3ff]">
                <span className="h-px w-[30px] bg-[#6ea8ff] shadow-[0_0_12px_#6ea8ff]" />HR round / preparation room</div>
                <h1 className="mt-5 max-w-[660px] text-[50px] font-semibold leading-[.98] tracking-[-.075em] sm:text-6xl md:text-[clamp(48px,6.2vw,79px)]">Bring your <em className="not-italic text-[#9bc3ff]">whole story</em> to the HR round.</h1><p className="mt-6 max-w-[520px] text-[17px] leading-[1.65] text-[#8f9aae]">Practice the human questions behind the role: why this company, how you work, what you value, and where you want to go next.</p><div className="mt-8 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-[18px]">
                  <button onClick={notify} className="rounded-md bg-[#6ea8ff] px-5 py-3.5 font-bold text-[#07101d] shadow-[0_14px_34px_rgba(110,168,255,.19)] transition hover:-translate-y-0.5 hover:bg-[#9bc3ff] active:scale-[.97]">Practice the HR round →</button><button onClick={() => go("flow")} className="px-1 py-3 text-[#c1ccdc] transition hover:text-[#9bc3ff]">Explore the flow ↓</button></div><div className="mt-7 font-mono text-[10px] uppercase tracking-[.08em] text-[#626d80]">
                    15 minutes&nbsp;&nbsp; / &nbsp;&nbsp;role-aware&nbsp;&nbsp; / &nbsp;&nbsp;private practice</div></div>

            <div className="relative p-5 animate-[rise_.7s_.08s_cubic-bezier(.23,1,.32,1)_both]">
              <div className="absolute inset-[28px_2px_-14px_34px] -z-10 rotate-2 border border-[#6ea8ff]/20" /><div className="rounded-[13px] border border-[#b8cff6]/[.17] bg-gradient-to-br from-[#1a2437]/95 to-[#0b111c]/95 p-[23px] shadow-[0_26px_80px_rgba(0,0,0,.33)]"><div className="flex items-center justify-between border-b border-[#adc4e8]/[.14] pb-[17px]"><span className="font-mono text-[11px] uppercase tracking-[.05em] text-[#c0cad9]">HR round telemetry / 02</span>
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[.08em] text-[#8de5cc]">
                <i className="h-1.5 w-1.5 rounded-full bg-[#8de5cc] shadow-[0_0_11px_#8de5cc]" />Rehearsal ready</span></div>
            <div className="flex flex-col gap-6 py-7 sm:flex-row sm:items-center">
              <div className="grid h-[120px] w-[120px] shrink-0 place-items-center rounded-full bg-[conic-gradient(#6ea8ff_0_86%,rgba(110,168,255,.11)_86%_100%)] sm:h-[139px] sm:w-[139px]"><div className="grid h-[102px] w-[102px] place-items-center rounded-full border border-white/[.07] bg-[#111a2a] text-center sm:h-[121px] sm:w-[121px]"><div><span className="block text-4xl font-bold tracking-[-.08em]">86</span><span className="font-mono text-[9px] uppercase tracking-[.08em] text-[#8997ab]">HR signal</span></div></div></div>
              <div><h2 className="mb-2 text-[23px] font-semibold tracking-[-.045em]">Authentic, with structure.</h2>
              <p className="text-[13px] leading-[1.55] text-[#8f9aae]">Your motivation is clear. Add one lived example to make your answer feel more specific.</p></div></div><div className="grid gap-3.5 border-t border-[#adc4e8]/[.14] pt-[19px]">
              <Signal label="Culture fit" value={88} />
              <Signal label="Communication" value={91} color="mint" />
              <Signal label="Career clarity" value={76} color="gold" /></div>
              <div className="mt-[17px] border-l-2 border-[#8de5cc] bg-[#8de5cc]/[.045] px-[15px] py-[13px] text-xs leading-[1.55] text-[#a9b8c8]">Next signal: link your next step to the impact you want to make.</div></div></div>
          </section>

          <section id="round" className="border-t border-[#adc4e8]/[.14] py-[75px] md:py-[91px]">
          <div className="mb-10 block items-end justify-between gap-6 md:flex"><div><div className="font-mono text-[10px] uppercase tracking-[.16em] text-[#9bc3ff]">01 / The HR round</div><h2 className="mt-3 max-w-[560px] text-[35px] font-semibold leading-[1.04] tracking-[-.07em] sm:text-[52px]">Less “perfect candidate.” More real person.</h2></div>
          <p className="mt-5 max-w-[305px] text-[13px] leading-[1.65] text-[#8f9aae] md:mt-0">HR conversations are where your experience, energy, and direction meet. Prepare the signal beneath the script.</p></div><div className="grid gap-3.5 md:grid-cols-3"><article className="min-h-[225px] rounded-[13px] border border-[#b8cff6]/[.17] bg-gradient-to-br from-[#1f304c]/75 to-[#0e1420]/85 p-[25px] transition hover:-translate-y-1 hover:border-[#6ea8ff]/40">
          <div className="font-mono text-[11px] text-[#6ea8ff]">A / 01
            </div><h3 className="mt-11 mb-2.5 text-[21px] font-semibold tracking-[-.045em]">Why this role?</h3><p className="text-[13px] leading-[1.6] text-[#8f9aae]">Shape a focused answer that connects your skills, motivation, and the work you want to do next.</p></article><article className="min-h-[225px] rounded-[13px] border border-[#b8cff6]/[.17] bg-[#111825]/80 p-[25px] transition hover:-translate-y-1 hover:border-[#6ea8ff]/40">
            <div className="font-mono text-[11px] text-[#6ea8ff]">B / 02</div>
            <h3 className="mt-11 mb-2.5 text-[21px] font-semibold tracking-[-.045em]">How do you work?</h3>
            <p className="text-[13px] leading-[1.6] text-[#8f9aae]">Talk clearly about collaboration, conflict, feedback, strengths, and the environment where you thrive.</p></article><article className="min-h-[225px] rounded-[13px] border border-[#b8cff6]/[.17] bg-[#111825]/80 p-[25px] transition hover:-translate-y-1 hover:border-[#6ea8ff]/40"><div className="font-mono text-[11px] text-[#6ea8ff]">C / 03</div>
            <h3 className="mt-11 mb-2.5 text-[21px] font-semibold tracking-[-.045em]">Where are you going?</h3>
            <p className="text-[13px] leading-[1.6] text-[#8f9aae]">Make your career goals feel grounded, ambitious, and connected to the opportunity in front of you.</p></article></div></section>

          <section id="flow" className="grid gap-10 border-t border-[#adc4e8]/[.14] py-[75px] md:grid-cols-[.8fr_1.2fr] md:gap-[85px] md:py-[91px]"><div>
            <div className="font-mono text-[10px] uppercase tracking-[.16em] text-[#9bc3ff]">02 / The flow</div><h2 className="mt-3 max-w-[520px] text-[35px] font-semibold leading-[1.04] tracking-[-.07em] sm:text-[52px]">A conversation, not an interrogation.</h2>
          <p className="mt-5 max-w-[350px] text-sm leading-[1.7] text-[#8f9aae]">Rehearse the thinking behind your answers so you can stay present, thoughtful, and specific in the room.</p></div><div className="border-t border-[#adc4e8]/[.14]"><div className="grid min-h-[83px] grid-cols-[62px_1fr_24px] items-center gap-3.5 border-b border-[#adc4e8]/[.14] transition hover:bg-[#6ea8ff]/[.035] md:hover:pl-2">
          <span className="font-mono text-xs text-[#65738a]">00:01</span>
          <div><h3 className="mb-1 text-base font-medium tracking-tight">Set your direction</h3>
          <p className="text-xs text-[#737f92]">Choose a target role and the career story you want to sharpen.</p></div>
          <span className="text-xl text-[#6ea8ff]">↗</span></div><div className="grid min-h-[83px] grid-cols-[62px_1fr_24px] items-center gap-3.5 border-b border-[#adc4e8]/[.14] transition hover:bg-[#6ea8ff]/[.035] md:hover:pl-2"><span className="font-mono text-xs text-[#65738a]">00:02</span><div>
            <h3 className="mb-1 text-base font-medium tracking-tight">Meet the human questions</h3>
            <p className="text-xs text-[#737f92]">Practice motivation, strengths, weakness, relocation, and goals.</p></div>
            <span className="text-xl text-[#6ea8ff]">↗</span>
            </div>
            <div className="grid min-h-[83px] grid-cols-[62px_1fr_24px] items-center gap-3.5 border-b border-[#adc4e8]/[.14] transition hover:bg-[#6ea8ff]/[.035] md:hover:pl-2"><span className="font-mono text-xs text-[#65738a]">00:03</span><div><h3 className="mb-1 text-base font-medium tracking-tight">Follow the thread</h3><p className="text-xs text-[#737f92]">Get natural follow-ups that reveal where your answer needs more detail.</p></div>
            <span className="text-xl text-[#6ea8ff]">↗</span></div>
            <div className="grid min-h-[83px] grid-cols-[62px_1fr_24px] items-center gap-3.5 border-b border-[#adc4e8]/[.14] transition hover:bg-[#6ea8ff]/[.035] md:hover:pl-2">
            <span className="font-mono text-xs text-[#65738a]">00:04</span><div><h3 className="mb-1 text-base font-medium tracking-tight">Leave with a signal</h3><p className="text-xs text-[#737f92]">Review your clarity, confidence, and the answer worth improving next.</p></div><span className="text-xl text-[#6ea8ff]">↗</span></div></div></section>

          <section className="border-t border-[#adc4e8]/[.14] py-[75px] md:py-[91px]">
          <div className="flex flex-col justify-between gap-6 border border-[#6ea8ff]/[.24] bg-gradient-to-r from-[#6ea8ff]/10 to-[#6ea8ff]/[.025] p-7 md:flex-row md:items-center"><div>
            <div className="font-mono text-[10px] uppercase tracking-[.16em] text-[#9bc3ff]">Ready when you are</div>
          <h2 className="mt-2 text-[27px] font-semibold tracking-[-.06em] sm:text-[39px]">Make the HR round feel like your own story.</h2>
          <p className="mt-2 text-[13px] text-[#8f9aae]">Your first rehearsal is free, focused, and built to move you forward.</p>
          </div>
          <button onClick={notify} className="shrink-0 rounded-md bg-[#6ea8ff] px-5 py-3.5 font-bold text-[#07101d] shadow-[0_14px_34px_rgba(110,168,255,.19)] transition hover:-translate-y-0.5 hover:bg-[#9bc3ff] active:scale-[.97]">Start HR practice →</button></div></section>
          <footer className="flex flex-col justify-between gap-2 py-[30px] pb-[42px] font-mono text-[10px] uppercase tracking-[.07em] text-[#637085] sm:flex-row"><span>© 2025 Behavorual / private practice for public moments</span><span>Built for better conversations</span></footer>
        </div>
      </main>

    </>
  );
}
