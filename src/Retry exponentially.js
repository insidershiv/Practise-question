// 🔥4. Retry Failed Promises with Exponential Backoff

// Problem:
// Write a function retry(fn, retries) that retries an async function on failure, waiting 2x longer each time before retrying.

// Example Usage:

// let attempt = 0;
// const unstableTask = async () => {
//     attempt++;
//     if (attempt < 3) throw new Error("Fail " + attempt);
//     return "Success!";
// };

// retry(unstableTask, 5).then(console.log).catch(console.error);
let attempt = 0;
const unstableTask = async () => {
    attempt++;
    console.log(`Attempt ${attempt}`);
    if (attempt < 3) throw new Error("Fail " + attempt);
    return "Success!";
};

function retry(fn, retries,delay=2000) {
    if(retries<0) throw new Error("Failed to retry")
        return new Promise((resolve,reject)=>{
    fn().then(data=>resolve(data)).catch((err)=>{
        console.error('retrying');  // Retry failed promise
        setTimeout(()=>retry(fn,retries-1).then(resolve).catch(reject), 2*delay)
    })

})
}


const test= ()=>  new Promise((res,rej)=>setTimeout(()=>{res('im resolved')},2000))
retry(unstableTask,2).then(data=>console.log(data))





// const delay = (ms, value, fail = false) => 
//     new Promise((res, rej) => setTimeout(() => (fail ? rej(value) : res(value)), ms));

// const tasks = [
//     delay(1000, "✅ Task 1 Success"),
//     delay(2500, "❌ Task 2 Failed"), // Rejects
//     delay(800, "✅ Task 3 Success"),
//     delay(1200, "❌ Task 4 Failed" ), // Rejects
// ];
