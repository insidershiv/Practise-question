// **********!Polyfills*********

// !-Foreach polyfill

// Array.proto.myForEach = function(callback){
// console.log(callback);
// }

// const arr=[1,2,3,4]
// arr.myForEach((item)=>console.log(item))

function curry(func){
    return function curried(...args){
        if(args.length>=func.length) return func(...args)
        else return function(...innerArgs){
            return curried(...args.concat(innerArgs))
        }
    }
}

const sum = (a,b)=>{
    return a+b
}
const curriedSum = curry(sum)


console.log(curriedSum(1)(2)(5))