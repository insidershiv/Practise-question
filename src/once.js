// ❓ Problem: Implement once()
// Requirements

// Accept a function fn

// Return a new function

// fn should execute only once

// Subsequent calls:

// Should not execute fn

// Should return the same result as the first call

// Must preserve:

// this

// arguments


function once(fn){
    let res;
    let called=false;
    return function(...args){
        if(called) return res;
        res = Promise(fn.apply(this,args)).then(data=>data).catch(err=>err)
        called=true
        return res;
        
    }
}

function test(param){
    console.log('called')
    return param
}

const oncedFunc = once(test);
console.log(oncedFunc(1234))
console.log(oncedFunc(767))
console.log(oncedFunc(9888))
console.log(oncedFunc(677))