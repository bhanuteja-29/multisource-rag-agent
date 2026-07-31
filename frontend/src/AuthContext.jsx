import { createContext,useState } from 'react'

export const AuthContext = createContext(null)

export function AuthContextProvider({children}) {

    const [user,setUser] = useState({name:'',username:'',email:''})
    const sharedState = {user,setUser}

    return (
        <AuthContext.Provider value={sharedState}>
            {children}
        </AuthContext.Provider>
    );

}

