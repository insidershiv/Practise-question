// We are going to write a memoize function that caches the result of a function call
// and returns the cached result when the same inputs occur again.

// Requirements:

// Accept a function fn as input

// Return a new function that wraps fn

// The wrapper function should cache results based on the arguments passed to fn

// If the wrapper function is called with arguments that have been seen before,
// it should return the cached result instead of calling fn again

// The caching mechanism should handle multiple arguments and different data types

function memoize(func){
    const root = new Map();
    const result= Symbol('RESULT');
    return function(...args){
        let node=root;
        for(let arg of args){
            if(!node.has(arg)){
                node.set(arg,new Map())
            }
            node=node.get(arg)
        }
        if(node.has(result)) return node.get(result);
        const res = func.apply(this,args)
        node.set(result,res);
        return res;
    }
}