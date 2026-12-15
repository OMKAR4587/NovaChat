import {createContext, useContext, useState, useEffect} from "react"
import { supabase } from "../service/supabase"

const AuthContext = createContext();

export function AuthProvider({children}){
    const [user, setUser] = useState(null);
    const [isAuthLoading, setisAuthLoading] = useState(true);

    useEffect(() => {
     const getSession = async ()=>{
        const {data, error} = await supabase.auth.getSession();

        if(!error) setUser(data.session?.user ?? null);
        setisAuthLoading(false)
     };

     getSession();

     const {data:{subscription}} = supabase.auth.onAuthStateChange(
        (_event, session)=>{
            setUser(session.session?.user ?? null);
            setisAuthLoading(false)
        }
     )

     return ()=> subscription.unsubscribe();
    }, [])

    return(
        <AuthContext.Provider value={{user,isAuthLoading}}>
            {children}
        </AuthContext.Provider>
    )
    
}

export function useAuth(){
    return useContext(AuthContext)
}