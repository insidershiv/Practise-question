// 🔥 3. Implement a Promise Pool with Dynamic Concurrency

// Problem:
// Modify the promisePool function so that the concurrency level (n) adapts dynamically based on the system load. If a task is taking too long, decrease concurrency; if tasks are resolving quickly, increase it.

function promisePool(tasks,timeLimit, initialLimit){
    let res=[]
    let count=0;
    let n = initialLimit
    let concurrency=0;
    return new Promise((resolve,reject) =>{
        function executor(n){
            if(count>tasks.length){
             return   resolve(res)
            }
            while(concurrency<=n){
             let   tasksAllowed = tasks.slice(count,n)
             
            }
        }
        executor(n)
    })
}
function solve(tasks){
    return Promise.allSettled(tasks)
}

const delay = (ms, value, fail = false) => 
    new Promise((res, rej) => setTimeout(() => (fail ? rej(value) : res(value)), ms));

const tasks = [
    delay(1000, "✅ Task 1 Success"),
    delay(2500, "❌ Task 2 Failed"), // Rejects
    delay(800, "✅ Task 3 Success"),
    delay(1200, "❌ Task 4 Failed" ), // Rejects
];

promisePool(tasks,2000,2).then(data=>console.log(data))