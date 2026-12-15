// import axios from 'axios'

// const api = axios.create({
//     baseURL: "http://localhost:3000",
//     withCredentials: true
// })

// export async function register(username, email, password) {
//     try{
//         const response = await api.post('/api/auth/register', {
//         username, email, password
//     }, {
//         withCredentials: true             // to force the browser to send and receive credentials (like cookies, authorization headers, or TLS certificates) during cross-origin requests
//     })
//     return response.data

//     } catch(err){
//         console.log(err);
//     }
// }


// export async function login(email, password) {
//     try{
//         const response = await api.post('/api/auth/login', {
//          email, password
//     }, {
//         withCredentials: true             // to force the browser to send and receive credentials (like cookies, authorization headers, or TLS certificates) during cross-origin requests
//     })
//     return response.data

//     } catch(err){
//         console.log(err);
//     }
// }


// export async function logout() {
//     try{
//        const response = await api.post('/api/auth/logout', {
//         withCredentials: true
//        })
//        return response.data

//     } catch(err){
//         console.log(err);
//     }
// }


// export async function getMe() {
//     try{
//        const response = await api.get('http://localhost:3000/api/auth/get-me',{}, {
//         withCredentials: true
//        })
//        return response.data

//     } catch(err){
//         console.log(err)
//         throw err
//     }
// }































import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
    withCredentials: true
})

export async function register(username, email, password) {
    try {
        const response = await api.post('/api/auth/register', {
            username, email, password
        })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function login(email, password) {
    try {
        const response = await api.post('/api/auth/login', {
            email, password
        })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function logout() {
    try {
        const response = await api.post('/api/auth/logout')
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function getMe() {
    try {
        const response = await api.get('/api/auth/get-me')
        return response.data
    } catch (err) {
        console.log(err)
        throw err
    }
}
