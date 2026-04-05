//🔥 Implement promise.any polyfill

// it resolves with the value of first fulfilled promise
// rejects with aggregateError when all promises reject

const delay = (ms,value,rej=false)=>{
return new Promise((resolve,reject)=>setTimeout(()=>rej?reject(value):resolve(value),ms))
}
const promises = [
    delay(1000,'✅ task passed1',true),
    delay(2000,"❌ rejected",true),
    delay(1500,'✅ task passed2',true)
]

function promiseAny(promises) {
    const errors=[];
    let count=0;
    return new Promise((resolve,reject)=>{
        promises.forEach((promise,index)=>{
            Promise.resolve(promise).then((data)=>resolve(data)).catch((err)=>{
                count++;
                errors[index]=err;
                if(count===promises.length){
                    // eslint-disable-next-line no-undef
                    reject(new AggregateError(errors,'All promises were rejected'))
                }
            })
        })
    })
}

promiseAny(promises).then(data=>console.log(data)).catch(err=>console.log(err))