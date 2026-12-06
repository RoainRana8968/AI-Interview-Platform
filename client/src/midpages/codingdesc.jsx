import React from 'react'
import axios from 'axios';
import{useNavigate} from 'react-router-dom';

const codingdesc = () => {
    const navigate=useNavigate();
    const [toast,setToast]=useState(false);
    const[problems,setproblems]=useState([]);
    function fetchCodingProblems() {
        // Fetch coding problems from the backend API
        try{
            let response=axios.get(`${import.meta.env.VITE_BACKEND_URL}/questions/fetchquestions`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            setproblems(response.data);
        } catch (error) {
            console.error('Error fetching coding problems:', error);
        }
    }

  return (
    <div className="h-screen w-screen">
        <Div className="h-full w-full flex items-center justify-center">
            <Div>
                <h1 className="text-4xl font-bold text-white mb-4">Coding Interview Preparation</h1>
                <p className="text-lg text-slate-400 mb-6">
                    Prepare for coding interviews with our comprehensive platform.</p>
                
            </Div>
            <Div>
                <table className="w-full max-w-2xl mx-auto bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
                    <tr>

                        <td className="px-4 py-2 text-slate-400">Number of Questions:</td>
                        <td className="px-4 py-2 text-slate-400">{problems.length}</td>
                    </tr>
                    {
                        problems.map((problem,index)=>{
                            return (
                                <tr key={index}>
                                    <td className="px-4 py-2 text-slate-400">{problem.title}</td>
                                </tr>
                            )
                        })
                    }
                    
                </table>

            </Div>
        </Div>
    </div>
  )
}

export default codingdesc