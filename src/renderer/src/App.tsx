import { useEffect } from "react";
import { useCodeSourceStoreActions } from "./features/code-reference/store/codeSourceStore";
import { AppLayout } from "./views/Launcher/AppLayout"

function App(): React.JSX.Element {
  const {loadSources} = useCodeSourceStoreActions(); 
  useEffect(()=>{
    loadSources();
  },[loadSources])
  return (
    <>
      <AppLayout/>
    </>
  )
}

export default App
