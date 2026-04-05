import React, { memo, useEffect, useState } from 'react'
import Folder from './component/Folder'
import data from './data'
import useIsFirstRender from './hooks/useIsFirstRender'
import useTraverseTree from './useTraverseTree'
const Child = ({clickHandler}) => {
   
  const [explorer,setExplorer]=useState(data)
  const isFirstRender = useIsFirstRender()
  const {insertNode} = useTraverseTree()
  const handleInsert = (explorer,folderId,item,isFolder) =>{

  }
  useEffect(()=>{
    console.log(isFirstRender)
  },[])
  return (
    <div>
   
      
              <Folder handleInsert={handleInsert} explorer={explorer} />
        

    </div>
  )
}

export default memo(Child)