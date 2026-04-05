function fetchWithAutoRetry(req,retry=1){
    return new Promise((resolve,reject)=>{
        req()
       .then(res=>resolve(res))
       .catch(()=>{
            if(retry<=0) reject(new Error('Network request failed.'))
            else{
        console.log('retrying request, attempt left', retry)
        fetchWithAutoRetry(req,retry-1)
        }
        })
    })
} 


const p1 = ()=>new Promise((resolve, reject) => {
    const random = Math.random();
    console.log("Random Value:", random);
    setTimeout(() => {
        if (random < 0.3) resolve("✅ Success!");
        else reject("❌ Failure");
    }, 500);
});

// Test it
fetchWithAutoRetry(p1, 3)
    .then(res => console.log("Final Result:", res))
    .catch(err => console.log("Final Error:", err));
// p1.then(res=>console.log(res)).catch(err=>console.log(err))
// fetchWithAutoRetry(p1,4).then(res=>console.log(res)).catch(err=>console.log(err))