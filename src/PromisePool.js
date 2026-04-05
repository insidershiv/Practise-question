// Promise pool executor

const delay = (ms, value, fail = false) => () =>
    new Promise((res, rej) => setTimeout(() => (fail ? rej(value) : res(value)), ms));

const tasks = [
    delay(1000, "✅ Task 1 Success"),
    delay(2500, "❌ Task 2 Failed", true), // Rejects
    delay(800, "✅ Task 3 Success"),
    delay(1200, "❌ Task 4 Failed", true), // Rejects
];



async function promisePool(tasks,n){
    let res=[];
    let count=0;
    return new Promise((resolve,reject)=>{
        function requests(){
            if(count<tasks.length){
                const batch = tasks.slice(count,count+n);
                count=count+n;
                solve(batch)
                .then(data=>
                    {
                        data.forEach(d=>res.push(d))
                      
                     
                        requests()
                    })
                    .catch(err=>{res.push(err);  })
               
            }else{
                resolve(res)
            }
        }
        requests()
    })
}
function solve(tasks){
    return Promise.allSettled(tasks.map(task=>task()))
    
}
//! we are using allsettled because with promise.all, if any task is rejected in the batch whole rejects, and we see the error for the first rejected promise in the batch which is pushed to result array.


promisePool(tasks,3).then(data=>console.log(data))



