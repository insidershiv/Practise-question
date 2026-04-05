function curry(fn) {
    // Get how many arguments the function needs
    const numArgs = fn.length;
    
    // Return a function that can take arguments
    return function curried(...args) {
        // If we have all the arguments, call the function
        if (args.length >= numArgs) {
            return fn.apply(this, args);
        }
        
        // If we don't have all arguments, return a new function
        // that will take more arguments
        const boundCurried = curried.bind(this);
        return function(...moreArgs) {
            return boundCurried(...args, ...moreArgs);
        };
    };
}

// Test case from the original test
const curried = curry(function(foo, bar) {
    return this.base * foo + bar;
});

const obj = { base: 5, mul: curried };
console.log(obj.mul(2)(3)); // Should output: 13 (5 * 2 + 3)

// Simple test without 'this' context
function add(a, b) {
    return a + b;
}

const curriedAdd = curry(add);
console.log(curriedAdd(3)(4)); // 7 