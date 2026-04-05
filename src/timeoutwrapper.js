// 🔥 2. Implement a Timeout Wrapper for Any Async Function

// Problem:
// Write a utility function withTimeout(promise, ms) that ensures a promise either resolves within the given time or rejects with a timeout error.

function withTimeout(promise,ms){
    return new Promise((resolve,reject) =>{
        const timerId = setTimeout(()=>{
            reject(new Error("Timeout error"))
        },ms)
        promise.then((data)=>{resolve(data);clearTimeout(timerId)}).catch(err=>{reject(err);clearTimeout(timerId)})
    })
}

const p1 = new Promise((resolve,reject) =>{
    setTimeout(()=>{resolve("Data received")}, 1000)
})

withTimeout(p1,500).then(data=>console.log(data)).catch(err=>console.log(err))