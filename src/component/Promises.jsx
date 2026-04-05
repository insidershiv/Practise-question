import { useEffect } from "react";

const Promises = () => {
    const urls = [
        "https://jsonplaceholder.typicode.com/posts",
        "https://jsonplaceholder.typicode.com/posts/1",
        "https://jsonplaceholder.typicode.com/users",
        "https://jsonplaceholder.typicode.com/users/1",
        "https://jsonplaceholder.typicode.com/comments",
        "https://jsonplaceholder.typicode.com/posts/1/comments",
        "https://jsonplaceholder.typicode.com/albums",
        "https://jsonplaceholder.typicode.com/albums/1",
        "https://jsonplaceholder.typicode.com/photos",
        "https://jsonplaceholder.typicode.com/photos/1",
        "https://jsonplaceholder.typicode.com/todos",
        "https://jsonplaceholder.typicode.com/todos/1"
      ]
   const fetchUrl = async (list) =>{
    try{
      const response  = await Promise.all(list.map(async url=>{
        const resp = await fetch(url)
        return resp.json()
      }))
      console.log(response)
    }catch(e){

    }
   }
   const fetchInBatch = async(batch)=>{
    let len=0
    while(len<urls.length){
      let urlsList = urls.slice(len,len+batch)
      let res = await fetchUrl(urlsList);
      len+=batch
    }
   }
    useEffect(()=>{
      fetchInBatch(2)
    },[])
  return <div>Promises</div>;
};

export default Promises;
