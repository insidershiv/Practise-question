// const promise1 = Promise.resolve(3);
// const promise2 = 42;
// const promise3 = new Promise((resolve, reject) => {
//   setTimeout(resolve, 100, "foo");
// });

// // Promise.all([promise1, promise2, promise3]).then((values) => {
// //   console.log(values);
// // });
// // Expected output: Array [3, 42, "foo"]

// function myAll(promises) {
//     let res = []
//     promises.map((promise,index) =>{
//         promise.then((data)=>{
//             res.push(data)
//         })
//     })
//     if(res.length ===promises.length)  return Promise.resolve(res)
   
// }
// myAll([promise1, promise3]).then((values) => {
//   console.log(values);
// });






// import * as React from "react";
// import { usePrevious } from "@uidotdev/usehooks";

// function getRandomColor() {
//   const colors = ["green", "blue", "purple", "red", "pink"];
//   return colors[Math.floor(Math.random() * colors.length)];
// }

// export default function App() {
//   const [color, setColor] = React.useState(getRandomColor());
//   const previousColor = usePrevious(color);

//   const handleClick = () => {
//     function getNewColor() {
//       const newColor = getRandomColor();
//       if (color === newCol
      
      
      
      
      
//       usePrevoius(color){
//           const ref = useRef('')
       
//           useEffect(()=>{
//               ref.current.value=color
//           },[color])
          
          
//       }
















const p1 =  new Promise((resolve,reject)=>setTimeout(()=>console.log(resolve(312)),4000))
const p2 =  new Promise((resolve,reject)=>setTimeout(()=>console.log(resolve(65)),5000))
const p3 = new Promise((resolve,reject)=>{
    setTimeout(()=>{
        resolve(5)
    },1000)
})

// Promise.all([p1,p2,p3]).then(values=>console.log(values)).catch(error=>console.log(error))


// (myPromiseAll([p1,p2,p3])).then(data=>console.log(data))

function myPromisedAll(promises) {
    return new Promise((resolve, reject) => {
        if (promises.length === 0) resolve([]); // Handle empty array case
        
        let res = new Array(promises.length);
        let count = 0;
        
        promises.forEach((promise, index) => {
            Promise.resolve(promise) // Ensure non-promise values are wrapped
                .then(data => {
                    res[index] = data;
                    count++;
                    if (count === promises.length) resolve(res);
                })
                .catch(error => reject(error));
        });
    });
}

// Example usage
// const p1 = Promise.resolve(1);
// const p2 = Promise.resolve(2);
// const p3 = Promise.resolve(3);
function myPromiseAll(promises){
    let res = []
    let count=0;
   return new Promise((resolve, reject) => {
    promises.forEach((promise, index) => {
       Promise.resolve(promise).then(data=>{
            res[index]=data;
            count++;
            if(count===promises.length) resolve(res)
        }).catch(error => reject(error));        
    })
   })
}

function myPromiseRace(promises){
    return new Promise((resolve, reject) => {
        for (let promise of promises){
            Promise.resolve(promise).then(data=>resolve(data)).catch(error => reject(error));
        }
    })
}

function myPromiseAny(promises){
    
   
    return new Promise((resolve,reject)=>{
        let count=0;
        for (let promise of promises){
            Promise.resolve(promise).then(data=>resolve(data))
            .catch(error => {
              count++;
                if(count===promises.length){
                    Promise.reject(error)
                }
            });
        }
    })
}
// return new Promise((resolve, reject) => {
//     let rejectedCount = 0;
//     let errors = new Array(promises.length);

//     promises.forEach((promise, index) => {
//         Promise.resolve(promise)
//             .then(resolve)
//             .catch(error => {
//                 errors[index] = error; // ✅ Use array to track errors safely
//                 rejectedCount++; // ✅ Safely update count per promise

//                 if (rejectedCount === promises.length) {
//                     reject(new AggregateError(errors, "All promises were rejected"));
//                 }
//             });
//     });
// });

// myPromiseAll([p1, p2, p3]).then(data => console.log(data))  // Output: [1, 2, 3]
// .catch(err => console.error(err));

myPromiseAny([p1,p2,p3]).then(data=>console.log(data)).catch(err=>console.log(err))