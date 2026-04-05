import { Suspense } from 'react';
import './App.css';
import Fallback from './Fallback';
import Promises from './component/Promises';

function App() {
  return (
   <Suspense fallback={<Fallback/>}>

  
    <div className="App">
      <header className="App-header">
      {/* <ShowLowerCase/> */}
      <Promises/>
      </header>
    </div>
    </Suspense>
  );
}

export default App;
