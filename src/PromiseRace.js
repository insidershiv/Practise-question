//! Implement promise.race polyfill
function delay(ms,value,rej=false){
    return new Promise((resolve,reject)=>{setTimeout(()=>(rej?reject(value):resolve(value)),ms)})
}
const promises = [
    delay(2000,'✅ task passed1'),
    delay(1000,"❌ rejected",true),
    delay(1500,'✅ task passed2',true)
]

function promiseRace(tasks){
    return new Promise((resolve,reject)=>{
        tasks.forEach(promise=>{
            Promise.resolve(promise).then(data=>resolve(data)).catch(err=>reject(err))
        })
    })
}

promiseRace(promises).then(data=>console.log(data)).catch(err=>console.log(err))