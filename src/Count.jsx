import React, { useEffect, useState } from 'react';
const ShowLowerCase = () =>{
const [lowerCaseCount,setLowerCaseCount]=useState(0)
const [textValue,setTextValue]=useState('')

const countLowerCase = (str) => {

return str.split("").filter((char)=> char >="a" && char <="z").length
}



useEffect(()=>{
    const count = countLowerCase(textValue);
    setLowerCaseCount(count);
},[textValue])

return (
<div>
<textarea
onChange={e=>setTextValue(e.target.value)}
value={textValue}
/> 
<div>Lower case count: {lowerCaseCount} </div>
 </div>
)

}
export default ShowLowerCase