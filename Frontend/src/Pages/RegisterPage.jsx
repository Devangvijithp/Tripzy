import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function RegisterPage(){

  const navigate = useNavigate();

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const handleRegister = async (e)=>{

    e.preventDefault();

    try{

      await axios.post("http://localhost:5000/api/auth/register",{
        name,
        email,
        password
      });

      alert("Account created!");

      navigate("/login");

    }
    catch(err){

      alert("User already exists");

    }

  }

  return(

    <div style={{padding:"60px"}}>

      <h2>Create Account</h2>

      <form onSubmit={handleRegister}>

        <input
          placeholder="Name"
          value={name}
          onChange={(e)=>setName(e.target.value)}
        />

        <br/><br/>

        <input
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />

        <br/><br/>

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
        />

        <br/><br/>

        <button>Create Account</button>

      </form>

    </div>

  );

}