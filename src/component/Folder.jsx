import React, { useState } from 'react';

 const Folder = ({explorer,handleInsert}) => {
  
    const [expanded,setExpanded]=useState(false)
    const [showInput,setShowInput]=useState(false)
    const addFolder = (e, isFolder) => {
        e.stopPropagation()
        setShowInput(true)
    }
     

    if (explorer?.isFolder) {
        return (
          <div>
            <div onClick={()=>setExpanded(!expanded)}  className='folder'>
                

              <span>🗂️  {explorer?.title}</span>
             
            
              <div style={{display:'flex',gap:4}}>
                <button onClick={(e)=>addFolder(e,true)}>+ Add folder</button>
                <button>+ add file</button>
              </div>
               
            </div>
            <div style={{display:expanded ?'block':'none'}}>
           {
            showInput ? 
            <input  />
            :null
           }
            {explorer.sub && explorer.sub.map((item, index) => (
                <Folder explorer={item} key={index} />
            ))}
            </div>
          </div>
        );
      }else {

      return <div className='file' style={{marginLeft:20}}>
        <span>📂</span>
        <div>{explorer?.title }</div>
      </div>
      }
}
export default Folder