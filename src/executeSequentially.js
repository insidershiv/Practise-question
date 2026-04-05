// 
// !Q.  You have an array of async tasks (functions returning promises) and you need to execute them one by one, ensuring that each task starts only after the previous one completes.
// ?  Output ["Task 1", "Task 2", "Task 3"]
const delay = (ms, value, fail = false) => () =>
    new Promise((res, rej) => setTimeout(() => (fail ? rej(value) : res(value)), ms));
const tasks = [
   delay(1000, "Task 1"),
   delay(500, "Task 2"),
   delay(1200, "Task 3"),
];

async function executeSequentially(tasks){
    let result =[]
    // let count=0;
   
        for(let task of tasks){
           try {
            result.push(await task())
           }catch(err){
         result.push (err)  
           }
        }
    return result;
}

executeSequentially(tasks).then(res=>console.log(res))