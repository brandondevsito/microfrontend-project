import React, { lazy, Suspense } from 'react'
import './App.css'

const RemoteButton = lazy(() => import('button_app/App'))

type IUser = {
    id:number,
    name:string,
    email:string
}

function App() {
  const [user,setUser] = React.useState<IUser[]>([])

  const handleButtonClick = async () => {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/users')
      const data = await response.json()
      setUser(data)
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  return (
    <>
      <h1>Microfrontend Host</h1>
      <Suspense fallback={<div>Cargando microfrontend...</div>}>
        <RemoteButton text="Buscar data" data={user} onSearch={handleButtonClick}/>
      </Suspense>
    </>
  )
}

export default App
