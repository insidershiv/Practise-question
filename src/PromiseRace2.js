// Promise race
// Promise.race settles as soon as any of the promises in the iterable settles, with the value or reason from that promise.
// for empty array(promises) we do not cater that as promise.race should return a promises that is in pending state only not resolved or reject

function promiseRace(promises){
    return new Promise((res,rej)=>{
        for(let p of promises){
           Promise.resolve(p).then(data=>res(data)).catch(err=>rej(err)) 
        }
    })
}