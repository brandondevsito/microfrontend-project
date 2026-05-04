import Tablet from "./Tablet"

type IUser = {
  id: number,
  name: string,
  email: string
}


function App({
  text,
  data = [],
  onSearch
}: {
  text?: string,
  data?: IUser[],
  onSearch?: () => void
}) {
  return (
    <>
      <button
        style={{
          padding: '10px 20px',
          background: '#2563eb',
          color: 'white',
          borderRadius: '8px',
          border: 'none',
          width: '150px',
          cursor: 'pointer',
        }}
        onClick={onSearch}
      >
        {text}
      </button>
      <Tablet data={data} />
    </>
  )
}

export default App
