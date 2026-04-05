//🔥 Polyfill promise.all

// promise.myall as polyfill for promise.all
// should return a promise, should be chainable
// Promise.all waits for all promises to complete, if any of the promise rejects then simply reject the whole and stop.

function myPromiseAll(promises) {
    const result = [];
    let count = 0;
  
    return new Promise((resolve, reject) => {
      if (promises.length === 0) return resolve([]);
  
      promises.forEach((promise, index) => {
        Promise.resolve(promise)
          .then((data) => {
            result[index] = data;
            count++;
            if (count === promises.length) {
              resolve(result);
            }
          })
          .catch((err) => reject(err));
      });
    });
  }




const delay = (ms,value,fail=false)=>{
  return  new Promise ((res,rej)=>setTimeout(()=>(fail?rej(value):res(value)),ms))
}
const tasks = [
    delay(1000,"✅ Task 1 Success",true),
    delay(3000,"✅ Task 1 Success",true),
    delay(2000,"❌ Task 4 Failed",true)
]
// myPromiseAll(tasks).then(data=>console.log(data)).catch(err=>console.log(err))
Promise.any(tasks).then(data=>console.log(data)).catch(err=>console.log(err))