import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CodingPage from './pages/CodingPage';
import { Routes,Route } from 'react-router-dom';
import Home from "./pages/Home";
import Behavioural from './pages/Behavioural';
import QuizPage from './pages/quizpage';
import HRRound from './pages/HRound.jsx';
import Signup from './pages/Signuppage.jsx';
import Login from './pages/Loginpage.jsx';
import Wrapper from "../wrapper/wrapper.jsx";
import Root from './pages/root.jsx';
import Behavorialdesc from './midpages/behavorialdesc.jsx';
import Aptidesc from './midpages/aptidesc.jsx';
import AptitudeRound from './pages/quizpage';
import Verbalquiz from './pages/verbalpage';
import HrRound from './midpages/hrdesc.jsx';
import LogicQuiz from './pages/logicquiz.jsx';
// import { Route } from 'wouter';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route path="/" element={<Root />}></Route>
        
        <Route path="/coding" element={<Wrapper><CodingPage /></Wrapper>}></Route>
        <Route path="/behavioraldesc" element={<Wrapper><Behavorialdesc /></Wrapper>}></Route>
        <Route path='/home' element={<Wrapper><Home /></Wrapper>}></Route>
        <Route path='/behaviourround' element={<Wrapper><Behavioural /></Wrapper>}></Route>
        <Route path="/quiz" element={<Wrapper><QuizPage /></Wrapper>}></Route>
        <Route path="/hrround" element={<Wrapper><HRRound /></Wrapper>}></Route>
        <Route path="/signup" element={<Signup />}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/aptidesc" element={<Wrapper><Aptidesc /></Wrapper>}></Route>
        <Route path='/apquiz' element={<Wrapper><AptitudeRound /></Wrapper>}></Route>
        <Route path='verbalquiz' element={<Wrapper><Verbalquiz /></Wrapper>}></Route>
        <Route path="/hrdesc" element={<Wrapper><HrRound /></Wrapper>}></Route>
        <Route path="/logicquiz" element={<Wrapper><LogicQuiz /></Wrapper>}></Route>
      </Routes>
      
    </QueryClientProvider>
  );
}

export default App;